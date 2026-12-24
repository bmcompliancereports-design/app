import { photoResponse } from "@/lib/photo-file";
import { adminDb } from "@/lib/supabase";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const db = await adminDb();
  return db ? photoResponse((await params).id, db) : new Response(null, { status: 404 });
}
