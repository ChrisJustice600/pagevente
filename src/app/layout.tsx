import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";

const headline = Bricolage_Grotesque({ variable: "--font-headline-face", subsets: ["latin"], weight: ["600", "700"] });
const text = Figtree({ variable: "--font-text-face", subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Mixeur Portable FreshBlend Pro — Paiement à la livraison",
  description: "Smoothies frais en 30 secondes. Livraison gratuite à Abidjan & Dakar, payez à la réception.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${headline.variable} ${text.variable}`}>
      <head>
        {/* shortcut: icon font (~300 KB); swap for inline SVGs if Lighthouse flags it */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
        />
      </head>
      <body className="bg-background text-foreground font-body antialiased">{children}</body>
    </html>
  );
}
