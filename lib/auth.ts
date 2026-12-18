import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "mavilla_admin";
const MAX_AGE = 60 * 60 * 12;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32 || s === "a-long-random-string") throw new Error("SESSION_SECRET manquant ou trop court (32 caractères minimum)");
  return s;
}

const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected === "change-me" || expected.length < 10) return false;
  return safeEqual(sign("pw:" + input), sign("pw:" + expected));
}

export function checkOwnerCode(input: string) {
  const expected = process.env.OWNER_CODE;
  if (!expected || expected.length < 6 || expected === process.env.ADMIN_PASSWORD) return false;
  return safeEqual(sign("owner:" + input), sign("owner:" + expected));
}

export const refToken = (ref: string) => sign("ref:" + ref).slice(0, 24);
export const checkRefToken = (ref: string, token: string) => safeEqual(token, refToken(ref));

export async function startSession() {
  const exp = Date.now() + MAX_AGE * 1000;
  const payload = `admin.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const i = raw.lastIndexOf(".");
  const payload = raw.slice(0, i);
  const sig = raw.slice(i + 1);
  if (!safeEqual(sig, sign(payload))) return false;
  const exp = Number(payload.split(".")[1]);
  return Number.isFinite(exp) && exp > Date.now();
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
