import { createClient, type Client, type InValue } from "@libsql/client";
import { mkdirSync } from "node:fs";
import { seedRooms, seedTours } from "./seed-data";

const g = globalThis as unknown as { __db?: Client; __dbReady?: Promise<void> };

function client(): Client {
  if (!g.__db) {
    if (!process.env.DATABASE_URL && process.env.VERCEL) throw new Error("DATABASE_URL manquant : sur Vercel, utilisez une base Turso");
    const url = process.env.DATABASE_URL || "file:data/mavilla.db";
    if (url.startsWith("file:")) mkdirSync("data", { recursive: true });
    g.__db = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN || undefined });
  }
  return g.__db;
}

const schema = [
  `CREATE TABLE IF NOT EXISTS rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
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
    id INTEGER PRIMARY KEY AUTOINCREMENT,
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
    id INTEGER PRIMARY KEY AUTOINCREMENT,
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
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE INDEX IF NOT EXISTS bookings_dates ON bookings(room_id, check_in, check_out)`,
  `CREATE TABLE IF NOT EXISTS tour_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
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
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  `CREATE TABLE IF NOT EXISTS rate_hits (k TEXT NOT NULL, at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS rate_hits_k ON rate_hits(k, at)`,
  `CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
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
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
];

async function migrate() {
  const db = client();
  for (const s of schema) await db.execute(s);
  const { rows } = await db.execute("SELECT COUNT(*) AS n FROM rooms");
  if (Number(rows[0].n) === 0) {
    for (const r of seedRooms) {
      await db.execute({
        sql: `INSERT INTO rooms (slug,name,tagline,description,price,capacity,stock,size,image,amenities,sort)
              VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
        args: [r.slug, r.name, r.tagline, r.description, r.price, r.capacity, r.stock, r.size, r.image, JSON.stringify(r.amenities), r.sort],
      });
    }
  }
  const t = await db.execute("SELECT COUNT(*) AS n FROM tours");
  if (Number(t.rows[0].n) === 0) {
    for (const r of seedTours) {
      await db.execute({
        sql: `INSERT INTO tours (slug,name,region,summary,price,highlights,image,sort) VALUES (?,?,?,?,?,?,?,?)`,
        args: [r.slug, r.name, r.region, r.summary, r.price, JSON.stringify(r.highlights), r.image, r.sort],
      });
    }
  }
}

export async function db(): Promise<Client> {
  if (!g.__dbReady) g.__dbReady = migrate().catch((e) => { g.__dbReady = undefined; throw e; });
  await g.__dbReady;
  return client();
}

export async function all<T>(sql: string, args: InValue[] = []): Promise<T[]> {
  const r = await (await db()).execute({ sql, args });
  return r.rows.map((row) => ({ ...row }) as T);
}

export async function one<T>(sql: string, args: InValue[] = []): Promise<T | undefined> {
  return (await all<T>(sql, args))[0];
}

export async function run(sql: string, args: InValue[] = []) {
  return (await db()).execute({ sql, args });
}
