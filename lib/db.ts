import postgres from "postgres";
import { seedRooms, seedTours } from "./seed-data";

type Arg = string | number | boolean | null;
type Sql = ReturnType<typeof postgres>;
const g = globalThis as unknown as { __sql?: Sql; __dbReady?: Promise<void> };

function client(): Sql {
  if (!g.__sql) {
    const raw = process.env.DATABASE_URL;
    if (!raw) throw new Error("DATABASE_URL manquant : renseignez l’adresse de la base Postgres (Neon, Supabase ou Vercel)");
    const url = new URL(raw);
    const local = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
    // postgres.js transmet au serveur les paramètres inconnus (channel_binding, pgbouncer…), qui le font refuser la connexion
    for (const k of [...url.searchParams.keys()]) if (k !== "application_name") url.searchParams.delete(k);
    g.__sql = postgres(url.toString(), {
      ssl: local ? false : "require",
      max: process.env.VERCEL ? 1 : 5,
      idle_timeout: 20,
      // les poolers en mode transaction (Supabase, Neon) refusent les requêtes préparées
      prepare: false,
      onnotice: () => {},
      types: { bigint: { to: 20, from: [20, 1700], serialize: (x: number) => String(x), parse: (x: string) => Number(x) } },
    });
  }
  return g.__sql;
}

const toPg = (sql: string) => {
  let n = 0;
  return sql.replace(/\?/g, () => `$${++n}`);
};

async function exec(sql: string, args: Arg[] = []) {
  const r = await client().unsafe(toPg(sql), args as never[]);
  return { rows: [...r] as Record<string, unknown>[], rowsAffected: r.count };
}

const schema = [
  `CREATE TABLE IF NOT EXISTS rooms (
    id SERIAL PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    tagline TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL,
    capacity INTEGER NOT NULL DEFAULT 3,
    stock INTEGER NOT NULL DEFAULT 4,
    size TEXT NOT NULL DEFAULT '',
    image TEXT NOT NULL,
    amenities TEXT NOT NULL DEFAULT '[]',
    sort INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS tours (
    id SERIAL PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    region TEXT NOT NULL,
    summary TEXT NOT NULL DEFAULT '',
    price INTEGER NOT NULL,
    highlights TEXT NOT NULL DEFAULT '[]',
    image TEXT NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,
    ref TEXT UNIQUE NOT NULL,
    room_id INTEGER NOT NULL REFERENCES rooms(id),
    check_in TEXT NOT NULL,
    check_out TEXT NOT NULL,
    guests INTEGER NOT NULL,
    nights INTEGER NOT NULL,
    unit_price INTEGER NOT NULL,
    discount INTEGER NOT NULL DEFAULT 0,
    total INTEGER NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT '',
    arrival_time TEXT NOT NULL DEFAULT '',
    airport_pickup INTEGER NOT NULL DEFAULT 0,
    notes TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    admin_note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS')),
    updated_at TEXT NOT NULL DEFAULT (to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS'))
  )`,
  `CREATE INDEX IF NOT EXISTS bookings_dates ON bookings(room_id, check_in, check_out)`,
  `CREATE TABLE IF NOT EXISTS tour_bookings (
    id SERIAL PRIMARY KEY,
    ref TEXT UNIQUE NOT NULL,
    tour_ids TEXT NOT NULL,
    date TEXT NOT NULL,
    people INTEGER NOT NULL,
    subtotal INTEGER NOT NULL,
    discount INTEGER NOT NULL DEFAULT 0,
    total INTEGER NOT NULL,
    pickup TEXT NOT NULL DEFAULT 'hotel',
    language TEXT NOT NULL DEFAULT 'fr',
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    admin_note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS')),
    updated_at TEXT NOT NULL DEFAULT (to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS'))
  )`,
  `CREATE TABLE IF NOT EXISTS rate_hits (k TEXT NOT NULL, at BIGINT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS rate_hits_k ON rate_hits(k, at)`,
  `CREATE INDEX IF NOT EXISTS rate_hits_at ON rate_hits(at)`,
  `CREATE TABLE IF NOT EXISTS messages (
    id SERIAL PRIMARY KEY,
    kind TEXT NOT NULL DEFAULT 'contact',
    subject TEXT NOT NULL DEFAULT '',
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    event_type TEXT NOT NULL DEFAULT '',
    event_date TEXT NOT NULL DEFAULT '',
    guests INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL DEFAULT (to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS'))
  )`,
];

export async function locked<T>(key: number, fn: (q: typeof exec) => Promise<T>) {
  await ready();
  return client().begin(async (tx) => {
    await tx.unsafe("SELECT pg_advisory_xact_lock($1)", [key]);
    return fn(async (sql, args = []) => {
      const r = await tx.unsafe(toPg(sql), args as never[]);
      return { rows: [...r] as Record<string, unknown>[], rowsAffected: r.count };
    });
  }) as Promise<T>;
}

async function migrate() {
  const done = await exec("SELECT to_regclass('public.rate_hits') IS NOT NULL AS ok");
  if (!done.rows[0].ok) await createAndSeed();
  await addEnglish();
  await addBookingLang();
  await applyOnce("room-stock-2026-12", async (tx) => {
    for (const [slug, stock] of [["triple-standard", 17], ["triple-classique", 6], ["triple-confort", 2], ["triple-deluxe", 2]] as const)
      await tx.unsafe("UPDATE rooms SET stock = $1 WHERE slug = $2", [stock, slug]);
  });
}

// une donnée corrigée une seule fois : le back office peut la modifier ensuite sans être écrasé
async function applyOnce(name: string, fn: (tx: postgres.TransactionSql) => Promise<void>) {
  const table = await exec("SELECT to_regclass('public.applied') IS NOT NULL AS ok");
  if (table.rows[0].ok && (await exec("SELECT 1 FROM applied WHERE name = ?", [name])).rows.length) return;
  await client().begin(async (tx) => {
    await tx.unsafe("SELECT pg_advisory_xact_lock(424244)");
    await tx.unsafe("CREATE TABLE IF NOT EXISTS applied (name TEXT PRIMARY KEY, at TIMESTAMPTZ NOT NULL DEFAULT now())");
    const fresh = await tx.unsafe("INSERT INTO applied (name) VALUES ($1) ON CONFLICT DO NOTHING RETURNING name", [name]);
    if (fresh.length) await fn(tx);
  });
}

async function addBookingLang() {
  const has = await exec("SELECT 1 FROM information_schema.columns WHERE table_name = 'bookings' AND column_name = 'lang'");
  if (!has.rows.length) await exec("ALTER TABLE bookings ADD COLUMN IF NOT EXISTS lang TEXT NOT NULL DEFAULT 'fr'");
  const tour = await exec("SELECT 1 FROM information_schema.columns WHERE table_name = 'tour_bookings' AND column_name = 'lang'");
  if (!tour.rows.length) await exec("ALTER TABLE tour_bookings ADD COLUMN IF NOT EXISTS lang TEXT NOT NULL DEFAULT 'fr'");
}

async function addEnglish() {
  const has = await exec("SELECT 1 FROM information_schema.columns WHERE table_name = 'tours' AND column_name = 'highlights_en'");
  if (has.rows.length) return;
  await client().begin(async (tx) => {
    await tx.unsafe("SELECT pg_advisory_xact_lock(424243)");
    for (const c of ["tagline_en", "description_en", "amenities_en"]) await tx.unsafe(`ALTER TABLE rooms ADD COLUMN IF NOT EXISTS ${c} TEXT NOT NULL DEFAULT ''`);
    for (const c of ["name_en", "summary_en", "highlights_en"]) await tx.unsafe(`ALTER TABLE tours ADD COLUMN IF NOT EXISTS ${c} TEXT NOT NULL DEFAULT ''`);
    for (const r of seedRooms)
      await tx.unsafe("UPDATE rooms SET tagline_en = $1, description_en = $2, amenities_en = $3 WHERE slug = $4 AND description_en = ''", [r.taglineEn, r.descriptionEn, JSON.stringify(r.amenitiesEn), r.slug]);
    for (const r of seedTours)
      await tx.unsafe("UPDATE tours SET name_en = $1, summary_en = $2, highlights_en = $3 WHERE slug = $4 AND summary_en = ''", [r.nameEn, r.summaryEn, JSON.stringify(r.highlightsEn), r.slug]);
  });
}

async function createAndSeed() {
  await client().begin(async (tx) => {
    await tx.unsafe("SELECT pg_advisory_xact_lock(424242)");
    for (const s of schema) await tx.unsafe(s);
    // les données de départ entrent dans la même transaction, pour qu'une instance parallèle ne voie jamais des tables vides
    for (const r of seedRooms)
      await tx.unsafe(
        `INSERT INTO rooms (slug,name,tagline,description,price,capacity,stock,size,image,amenities,sort)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (slug) DO NOTHING`,
        [r.slug, r.name, r.tagline, r.description, r.price, r.capacity, r.stock, r.size, r.image, JSON.stringify(r.amenities), r.sort],
      );
    for (const r of seedTours)
      await tx.unsafe(
        `INSERT INTO tours (slug,name,region,summary,price,highlights,image,sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (slug) DO NOTHING`,
        [r.slug, r.name, r.region, r.summary, r.price, JSON.stringify(r.highlights), r.image, r.sort],
      );
  });
}

async function ready() {
  if (!g.__dbReady) g.__dbReady = migrate().catch((e) => { g.__dbReady = undefined; throw e; });
  await g.__dbReady;
}

export async function all<T>(sql: string, args: Arg[] = []): Promise<T[]> {
  await ready();
  return (await exec(sql, args)).rows as T[];
}

export async function one<T>(sql: string, args: Arg[] = []): Promise<T | undefined> {
  return (await all<T>(sql, args))[0];
}

export async function run(sql: string, args: Arg[] = []) {
  await ready();
  return exec(sql, args);
}
