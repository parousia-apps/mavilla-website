import { headers } from "next/headers";
import { run } from "./db";

async function clientIp() {
  const h = await headers();
  return h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export async function tooMany(key: string, max: number, windowMs: number) {
  const k = `${key}:${await clientIp()}`;
  const now = Date.now();
  if (Math.random() < 0.05) await run("DELETE FROM rate_hits WHERE at < ?", [now - 24 * 3_600_000]);
  const r = await run("SELECT COUNT(*) AS n FROM rate_hits WHERE k = ? AND at > ?", [k, now - windowMs]);
  if (Number(r.rows[0].n) >= max) return true;
  await run("INSERT INTO rate_hits (k, at) VALUES (?, ?)", [k, now]);
  return false;
}

export async function clearHits(key: string) {
  await run("DELETE FROM rate_hits WHERE k = ?", [`${key}:${await clientIp()}`]);
}

export async function isHuman(fd: FormData) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  const token = String(fd.get("cf-turnstile-response") || "");
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, remoteip: await clientIp() }),
    });
    return Boolean(((await res.json()) as { success?: boolean }).success);
  } catch {
    return false;
  }
}
