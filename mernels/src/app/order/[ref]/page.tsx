import { redirect } from "next/navigation";
export default async function OrderRef({ params }: { params: Promise<{ ref: string }> }) {
  redirect(`/track?ref=${encodeURIComponent((await params).ref)}`);
}
