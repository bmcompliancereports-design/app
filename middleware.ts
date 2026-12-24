import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Keeps the admin's session fresh. Access itself is checked in every page and action. */
export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return res;
  const db = createServerClient(url, key, { cookies: {
    getAll: () => req.cookies.getAll(),
    setAll: (list) => {
      list.forEach(({ name, value }) => req.cookies.set(name, value));
      res = NextResponse.next({ request: req });
      list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
    },
  } });
  await db.auth.getUser();
  return res;
}
export const config = { matcher: "/admin/:path*" };
