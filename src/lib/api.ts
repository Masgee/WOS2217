import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export const ADMIN_COOKIE = "s2217_admin";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function verifyAdminToken(candidate: string | null | undefined): boolean {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected || !candidate) return false;
  return safeEqual(candidate, expected);
}

/** Checks either `x-admin-token` header or the `s2217_admin` HttpOnly cookie. */
export async function isAdmin(req: Request): Promise<boolean> {
  if (verifyAdminToken(req.headers.get("x-admin-token"))) return true;
  const store = await cookies();
  return verifyAdminToken(store.get(ADMIN_COOKIE)?.value);
}

/** Server Component helper to check admin session cookie. */
export async function isAdminSession(): Promise<boolean> {
  const store = await cookies();
  return verifyAdminToken(store.get(ADMIN_COOKIE)?.value);
}

export const unauthorized = () =>
  NextResponse.json({ error: "Unauthorized" }, { status: 401 });

export const badRequest = (err: ZodError) =>
  NextResponse.json({ error: "Validation failed", issues: err.flatten().fieldErrors }, { status: 400 });
