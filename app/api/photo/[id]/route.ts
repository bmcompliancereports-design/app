import { photoResponse } from "@/lib/photo-file";
import { configured } from "@/lib/supabase";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  return configured() ? photoResponse((await params).id) : new Response(null, { status: 404 });
}
