import type { Metadata, Viewport } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { brand } from "@/config/brand";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const sans = Outfit({ subsets: ["latin"], display: "swap", variable: "--font-outfit" });
const serif = Fraunces({ subsets: ["latin"], display: "swap", variable: "--font-fraunces" });

export const viewport: Viewport = {
  themeColor: brand.colours.paper,
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: `${brand.name} — Flower delivery in Perth`,
      template: `%s · ${brand.name}`,
    },
    description: brand.description,
    applicationName: brand.name,
    authors: [{ name: brand.owner }],
    openGraph: {
      type: "website",
      locale: "en_AU",
      siteName: brand.name,
      title: `${brand.name} — Flower delivery in Perth`,
      description: brand.description,
      images: [{ url: "/images/hero.jpg", alt: `A hand-tied bouquet from ${brand.name}` }],
    },
  };
}

const colourStyle = {
  "--paper": brand.colours.paper,
  "--paper-deep": brand.colours.paperDeep,
  "--card": brand.colours.card,
  "--ink": brand.colours.ink,
  "--pine": brand.colours.pine,
  "--pine-soft": brand.colours.pineSoft,
  "--clay": brand.colours.clay,
  "--sand": brand.colours.sand,
  "--line": brand.colours.line,
  "--muted": brand.colours.muted,
  "--white": brand.colours.white,
} as React.CSSProperties;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-AU" style={colourStyle}>
      <body className={`${sans.variable} ${serif.variable} flex min-h-screen flex-col bg-paper font-sans text-ink antialiased`}>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
