import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "bw_admin";

function sessionSecret() {
  const secret = process.env.SESSION_SECRET || "";
  return secret.length >= 16 ? secret : null;
}

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD) && Boolean(sessionSecret());
}

export function passwordMatches(input: string) {
  const expected = process.env.ADMIN_PASSWORD || "";
  const left = createHash("sha256").update(input).digest();
  const right = createHash("sha256").update(expected).digest();
  return expected.length > 0 && timingSafeEqual(left, right);
}

export async function isAdmin() {
  const secret = sessionSecret();
  if (!secret) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as { role?: string; exp?: number };
    return data.role === "admin" && typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

export async function setAdminCookie() {
  const secret = sessionSecret();
  if (!secret) throw new Error("SESSION_SECRET is not set.");
  const payload = Buffer.from(JSON.stringify({ role: "admin", exp: Date.now() + 12 * 60 * 60 * 1000 })).toString(
    "base64url",
  );
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  const jar = await cookies();
  jar.set(COOKIE, `${payload}.${signature}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function clearAdminCookie() {
  const jar = await cookies();
  jar.set(COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
