import { timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "admin_session";
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

export function getAdminToken(): string | null {
  const t = process.env.ADMIN_TOKEN;
  return t && t.length > 0 ? t : null;
}

export function tokensMatch(a: string, b: string): boolean {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

export async function isAuthedAdmin(): Promise<boolean> {
  const token = getAdminToken();
  if (!token) return false;
  const session = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!session) return false;
  return tokensMatch(session, token);
}
