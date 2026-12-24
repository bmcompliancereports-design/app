import { OG, preview } from "@/lib/og";
import { getShared } from "@/lib/share";
export const size = OG, contentType = "image/png", alt = "May pamasko para sa iyo";
export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  const g = await getShared((await params).token);
  return preview(g?.state === "open" ? `May pamasko sa iyo si ${g.name}!` : "May pamasko para sa iyo!");
}
