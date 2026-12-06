import { availability, bookingWindow } from "@/lib/store";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const branch = u.searchParams.get("branch") ?? "";
  const date = u.searchParams.get("date") ?? "";
  const r = await availability(branch, date);
  return Response.json({ ...r, window: bookingWindow() }, { headers: { "cache-control": "no-store" } });
}
