import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], weight: ["600"] });
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["400", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Mixeur Portable FreshBlend Pro — Paiement à la livraison",
  description: "Smoothies frais en 30 secondes. Livraison gratuite à Abidjan & Dakar, payez à la réception.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${fraunces.variable} ${jakarta.variable}`}>
      <head>
        {/* shortcut: icon font (~300 KB); swap for inline SVGs if Lighthouse flags it */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
        />
      </head>
      <body className="bg-background text-on-background font-body antialiased">{children}</body>
    </html>
  );
}
