import "server-only";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "mernels_admin";
export const DEFAULT_PASSCODE = "mernels-demo";

export const passcode = () => process.env.ADMIN_PASSCODE || DEFAULT_PASSCODE;
export const usingDefaultPasscode = () => !process.env.ADMIN_PASSCODE;
const secret = () => process.env.ADMIN_SECRET || `concept:${passcode()}`;

function sign(v: string) {
  return createHmac("sha256", secret()).update(v).digest("base64url");
}

export function checkPasscode(input: string) {
  const a = Buffer.from(sign(input));
  const b = Buffer.from(sign(passcode()));
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function startSession() {
  const exp = Date.now() + 1000 * 60 * 60 * 8;
  const v = `${exp}.${sign(String(exp))}`;
  (await cookies()).set(COOKIE, v, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 8 });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const [exp, sig] = v.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const good = sign(exp);
  return sig.length === good.length && timingSafeEqual(Buffer.from(sig), Buffer.from(good));
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Not signed in to the demo dashboard.");
}
