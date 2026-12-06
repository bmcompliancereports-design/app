import { createInquiry } from "@/lib/store";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return Response.json({ ok: false, reason: "Invalid request." }, { status: 400 });
  try {
    const r = await createInquiry(body);
    return Response.json(r, { status: r.ok ? 201 : 422 });
  } catch (e) {
    console.error(e);
    return Response.json({ ok: false, reason: "The inquiry could not be saved." }, { status: 500 });
  }
}
