"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { checkPassword, endSession, requireAdmin, startSession } from "@/lib/auth";
import { locked, one, run } from "@/lib/db";
import { MAX_PHOTO, isCustomPhoto, photoType, removePhoto, savePhoto } from "@/lib/photos";
import { seedRooms, seedTours } from "@/lib/seed-data";
import { clearHits, tooMany } from "@/lib/guard";
import { availability, roomFree, roomFreeArgs } from "@/lib/data";
import { isISODate, makeRef, nightsBetween, roomQuote } from "@/lib/pricing";


export async function login(_: { error?: string }, fd: FormData): Promise<{ error?: string }> {
  if (await tooMany("login", 6, 15 * 60_000)) return { error: "Trop d’essais. Patientez un quart d’heure." };
  if (!checkPassword(String(fd.get("password") || ""))) return { error: "Mot de passe incorrect." };
  await clearHits("login");
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

const statuses = ["pending", "confirmed", "cancelled", "completed"] as const;

export async function setBookingStatus(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const status = z.enum(statuses).parse(fd.get("status"));
  await run(`UPDATE bookings SET status = ?, updated_at = to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') WHERE id = ?`, [status, id]);
  revalidatePath("/admin", "layout");
}

export async function setBookingNote(fd: FormData) {
  await requireAdmin();
  await run(`UPDATE bookings SET admin_note = ?, updated_at = to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') WHERE id = ?`, [String(fd.get("note") || "").slice(0, 1000), Number(fd.get("id"))]);
  revalidatePath("/admin", "layout");
}

export async function setTourStatus(fd: FormData) {
  await requireAdmin();
  const status = z.enum(statuses).parse(fd.get("status"));
  await run(`UPDATE tour_bookings SET status = ?, updated_at = to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') WHERE id = ?`, [status, Number(fd.get("id"))]);
  revalidatePath("/admin", "layout");
}

export async function setMessageStatus(fd: FormData) {
  await requireAdmin();
  const status = z.enum(["new", "read", "archived"]).parse(fd.get("status"));
  await run(`UPDATE messages SET status = ? WHERE id = ?`, [status, Number(fd.get("id"))]);
  revalidatePath("/admin", "layout");
}

const manualSchema = z.object({
  room: z.coerce.number().int().positive(),
  check_in: z.string().refine(isISODate),
  check_out: z.string().refine(isISODate),
  guests: z.coerce.number().int().min(1).max(3),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(4).max(40),
  email: z.string().trim().max(160).default(""),
  notes: z.string().trim().max(1000).default(""),
  status: z.enum(["pending", "confirmed"]).default("confirmed"),
});

export async function createManualBooking(_: { error?: string; ok?: string }, fd: FormData): Promise<{ error?: string; ok?: string }> {
  await requireAdmin();
  const p = manualSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Vérifiez les champs : chambre, dates, nom et téléphone sont obligatoires." };
  const d = p.data;
  if (d.check_out <= d.check_in) return { error: "Le départ doit suivre l’arrivée." };
  const room = (await availability(d.check_in, d.check_out)).find((r) => r.id === d.room);
  if (!room) return { error: "Chambre introuvable." };
  if (room.left < 1) return { error: `Plus de ${room.name} libre à ces dates.` };
  const nights = nightsBetween(d.check_in, d.check_out);
  const q = roomQuote(room.price, nights);
  const ref = makeRef("MV");
  const saved = await locked(room.id, (exec) =>
    exec(
      `INSERT INTO bookings (ref,room_id,check_in,check_out,guests,nights,unit_price,discount,total,name,email,phone,notes,status)
       SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE ${roomFree}`,
      [ref, room.id, d.check_in, d.check_out, d.guests, nights, room.price, q.discount, q.total, d.name, d.email || "—", d.phone, d.notes, d.status, ...roomFreeArgs(room.id, d.check_in, d.check_out)],
    ),
  );
  if (!saved.rowsAffected) return { error: `Plus de ${room.name} libre à ces dates.` };
  revalidatePath("/admin", "layout");
  return { ok: `Réservation ${ref} créée.` };
}

export async function updateRoom(fd: FormData) {
  await requireAdmin();
  const d = z
    .object({
      id: z.coerce.number().int().positive(),
      price: z.coerce.number().int().min(0).max(10_000_000),
      stock: z.coerce.number().int().min(0).max(500),
      tagline: z.string().trim().max(120),
      description: z.string().trim().max(2000),
      tagline_en: z.string().trim().max(120).default(""),
      description_en: z.string().trim().max(2000).default(""),
    })
    .parse(Object.fromEntries(fd));
  await run(`UPDATE rooms SET price = ?, stock = ?, tagline = ?, description = ?, tagline_en = ?, description_en = ?, active = ? WHERE id = ?`, [
    d.price, d.stock, d.tagline, d.description, d.tagline_en, d.description_en, fd.get("active") ? 1 : 0, d.id,
  ]);
  revalidatePath("/", "layout");
}

export async function updateTour(fd: FormData) {
  await requireAdmin();
  const d = z
    .object({
      id: z.coerce.number().int().positive(),
      price: z.coerce.number().int().min(0).max(10_000_000),
      summary: z.string().trim().max(600),
      summary_en: z.string().trim().max(600).default(""),
    })
    .parse(Object.fromEntries(fd));
  await run(`UPDATE tours SET price = ?, summary = ?, summary_en = ?, active = ? WHERE id = ?`, [d.price, d.summary, d.summary_en, fd.get("active") ? 1 : 0, d.id]);
  revalidatePath("/", "layout");
}

const photoTarget = z.object({ kind: z.enum(["room", "tour"]), id: z.coerce.number().int().positive() });

async function photoRow(kind: "room" | "tour", id: number) {
  const table = kind === "room" ? "rooms" : "tours";
  return one<{ slug: string; image: string }>(`SELECT slug, image FROM ${table} WHERE id = ?`, [id]);
}

export async function setPhoto(_: { error?: string; ok?: number }, fd: FormData): Promise<{ error?: string; ok?: number }> {
  await requireAdmin();
  const t = photoTarget.safeParse({ kind: fd.get("kind"), id: fd.get("id") });
  const file = fd.get("photo");
  if (!t.success || !(file instanceof File)) return { error: "Photo manquante." };
  if (file.size > MAX_PHOTO) return { error: "Photo trop lourde (4 Mo maximum)." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = photoType(bytes);
  if (!ext) return { error: "Ce fichier n’est pas une photo JPEG, PNG ou WebP." };
  const row = await photoRow(t.data.kind, t.data.id);
  if (!row) return { error: "Élément introuvable." };
  let url: string;
  try {
    url = await savePhoto(`${t.data.kind}-${row.slug}`, bytes, ext);
  } catch (e) {
    return { error: e instanceof Error && e.message === "NO_STORAGE" ? "Le stockage des photos n’est pas encore activé sur Vercel (Storage, puis Blob)." : "La photo n’a pas pu être enregistrée. Réessayez." };
  }
  await run(`UPDATE ${t.data.kind === "room" ? "rooms" : "tours"} SET image = ? WHERE id = ?`, [url, t.data.id]);
  await removePhoto(row.image);
  revalidatePath("/", "layout");
  return { ok: Date.now() };
}

export async function resetPhoto(fd: FormData) {
  await requireAdmin();
  const t = photoTarget.parse({ kind: fd.get("kind"), id: fd.get("id") });
  const row = await photoRow(t.kind, t.id);
  if (!row || !isCustomPhoto(row.image)) return;
  const original = (t.kind === "room" ? seedRooms : seedTours).find((x) => x.slug === row.slug)?.image;
  if (!original) return;
  await run(`UPDATE ${t.kind === "room" ? "rooms" : "tours"} SET image = ? WHERE id = ?`, [original, t.id]);
  await removePhoto(row.image);
  revalidatePath("/", "layout");
}
