import { quote } from "@/lib/store";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const r = await quote(body?.lines ?? []);
  return Response.json(r, { status: r.ok ? 200 : 422 });
}
