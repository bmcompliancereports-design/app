import type { Metadata } from "next";
import QRCode from "qrcode";
import { Kiosk } from "@/components/Kiosk";
import { siteUrl } from "@/lib/site";
import { getPhotos, getWall } from "@/lib/wall";

export const revalidate = 30;
export const metadata: Metadata = { title: "KapitBati TV", robots: { index: false } };

export default async function TV() {
  const [wall, photos, qr] = await Promise.all([getWall(), getPhotos(), QRCode.toString(siteUrl(), { type: "svg", margin: 2, errorCorrectionLevel: "M", color: { dark: "#101B35", light: "#ffffff" } })]);
  return <Kiosk first={{ ...wall, photos }} qr={qr} host={siteUrl().replace(/^https?:\/\//, "")} />;
}
