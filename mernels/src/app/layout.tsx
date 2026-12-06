import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CartProvider } from "@/components/cart";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ConceptBanner } from "@/components/Disclosure";

const fraunces = localFont({
  src: [
    { path: "../fonts/fraunces-latin-opsz-normal.woff2", style: "normal", weight: "100 900" },
    { path: "../fonts/fraunces-latin-opsz-italic.woff2", style: "italic", weight: "100 900" },
  ],
  variable: "--font-fraunces",
  display: "swap",
});
const manrope = localFont({
  src: "../fonts/manrope-latin-wght-normal.woff2",
  variable: "--font-manrope",
  weight: "200 800",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Mer-Nel's · Redesign concept by G. Studio", template: "%s · Mer-Nel's concept" },
  description:
    "An independent redesign concept for Mer-Nel's Cake House of Los Baños, Laguna. Not the official website. Orders are demonstrations.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#A9202C" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-cream focus:px-4 focus:py-2">
          Skip to content
        </a>
        <CartProvider>
          <ConceptBanner />
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
