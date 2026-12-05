import type { Metadata } from "next";
import { Young_Serif, Figtree, Caveat, DM_Mono } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const youngSerif = Young_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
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
  title: "Lumen & Slate — Learn & Build with AI",
  description:
    "Nine studio-led AI courses built around deep focus, live mentorship, and unhurried engineering craft.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${youngSerif.variable} ${figtree.variable} ${caveat.variable} ${dmMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#F7FAF9] text-[#002655] selection:bg-[#F2B711] selection:text-[#002655]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
