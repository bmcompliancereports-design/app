import { createOrder } from "@/lib/store";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ ok: false, reason: "Invalid request." }, { status: 400 });
  try {
    const r = await createOrder(body);
    return Response.json(r, { status: r.ok ? 201 : 422 });
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, reason: "The order could not be saved. Nothing was submitted." }, { status: 500 });
  }
}
