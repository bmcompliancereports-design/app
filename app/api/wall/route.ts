import { NextResponse, type NextRequest } from "next/server";
import { getPhotos, getWall } from "@/lib/wall";

export async function GET(req: NextRequest) {
  const before = req.nextUrl.searchParams.get("before") ?? undefined;
  if (before && (before.length > 40 || Number.isNaN(Date.parse(before)))) return NextResponse.json({ error: "bad cursor" }, { status: 400 });
  try {
    const [wall, photos] = await Promise.all([getWall(before), req.nextUrl.searchParams.has("photos") ? getPhotos() : []]);
    return NextResponse.json({ ...wall, photos }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=15" } });
  } catch { return NextResponse.json({ error: "unavailable" }, { status: 503 }); }
}
