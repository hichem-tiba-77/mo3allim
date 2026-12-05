import type { Metadata } from "next";
import { Outfit, Figtree, Caveat, DM_Mono, IBM_Plex_Sans_Arabic } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

// Display font: rounded geometric sans, close to the Mo3allim wordmark.
const outfit = Outfit({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

// Arabic font for Darija (AI tutor, Teach-back): clean, modern, very readable on screens.
const plexArabic = IBM_Plex_Sans_Arabic({
  weight: ["400", "500", "600", "700"],
  subsets: ["arabic"],
  variable: "--font-arabic",
  display: "swap",
});

const figtree = Figtree({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const caveat = Caveat({
  weight: ["500", "600"],
  subsets: ["latin"],
  variable: "--font-handwriting",
  display: "swap",
});

const dmMono = DM_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Mo3allim — Learn · Build · Grow",
  description:
    "IT courses for Algerian students with an AI tutor that knows every lesson, notices when you're stuck, and remembers your mistakes until you master them.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${plexArabic.variable} ${figtree.variable} ${caveat.variable} ${dmMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#F7FAF9] text-[#002655] selection:bg-[#F2B711] selection:text-[#002655]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
