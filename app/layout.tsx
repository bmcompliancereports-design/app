import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { getSettings } from "@/lib/wall";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const fraunces = localFont({ src: "./fonts/fraunces.woff2", weight: "400 900", variable: "--font-fraunces", display: "swap", adjustFontFallback: "Times New Roman" });
const italic = localFont({ src: "./fonts/fraunces-italic.woff2", weight: "400 900", style: "italic", variable: "--font-fraunces-italic", display: "swap", adjustFontFallback: "Times New Roman" });
const jakarta = localFont({ src: "./fonts/jakarta.woff2", weight: "400 800", variable: "--font-jakarta", display: "swap", adjustFontFallback: "Arial" });

const title = "Namamasko Po! Barangay Batong Malake";
const description = "Hindi po kami namamasko ng regalo. Namamasko po kami ng inyong mga salita.";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()), title: { default: title, template: "%s | Namamasko Po!" }, description,
  openGraph: { title, description, locale: "fil_PH", type: "website", siteName: "Namamasko Po!" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#101B35" };

// Runs before first paint: marks low-end devices, and skips the door for people already inside.
const boot = `(function(){var d=document.documentElement,c=navigator.connection;if((c&&c.saveData)||navigator.deviceMemory<=2)d.dataset.lite="";try{if(location.pathname==="/"&&(location.hash||sessionStorage.nmpOpen))d.dataset.open=""}catch(e){}})()`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { season } = await getSettings();
  return (
    <html lang="fil" data-season={season} className={`${fraunces.variable} ${italic.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <noscript><style>{`.gate{display:none!important}html{overflow:auto!important}`}</style></noscript>
        {children}
      </body>
    </html>
  );
}
