import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";

export const MAX_PHOTO = 4 * 1024 * 1024;

export function photoType(b: Uint8Array): "jpg" | "webp" | "png" | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "png";
  if (String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP") return "webp";
  return null;
}

const isBlob = (url: string) => /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(url);
const isLocal = (url: string) => url.startsWith("/uploads/");

export const isCustomPhoto = (url: string) => isBlob(url) || isLocal(url);

export async function savePhoto(name: string, bytes: Uint8Array, ext: string) {
  const file = `catalogue/${name}-${randomUUID().slice(0, 8)}.${ext}`;
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) {
    const r = await put(file, Buffer.from(bytes), { access: "public", contentType: ext === "jpg" ? "image/jpeg" : `image/${ext}` });
    return r.url;
  }
  if (process.env.VERCEL) throw new Error("NO_STORAGE");
  const dir = path.join(process.cwd(), "public", "uploads", "catalogue");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(process.cwd(), "public", "uploads", file), bytes);
  return `/uploads/${file}`;
}

export async function removePhoto(url: string) {
  try {
    if (isBlob(url)) await del(url);
    else if (isLocal(url)) await unlink(path.join(process.cwd(), "public", url.replace(/^\/+/, "")));
  } catch {}
}
