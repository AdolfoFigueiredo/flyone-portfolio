import type { Metadata } from "next";
import { Chakra_Petch, Inter } from "next/font/google";

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { getSettings } from "@/lib/data";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const chakra = Chakra_Petch({
  subsets: ["latin"],
  variable: "--font-chakra",
  weight: ["500", "600", "700"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://flyonefc.vercel.app";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "FLYONE — Futebol 7",
    template: "%s · FLYONE",
  },
  description:
    "FLYONE — equipa de Futebol 7. Notícias, jogos, resultados, plantel e galeria.",
  openGraph: {
    type: "website",
    locale: "pt_PT",
    siteName: "FLYONE",
    title: "FLYONE — Futebol 7",
    description: "Velocidade, união e ambição. Uma equipa feita para voar em cada jogo.",
    images: [{ url: "/logo.png", width: 1254, height: 1254, alt: "FLYONE" }],
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSettings();

  return (
    <html lang="pt-PT" className={`${inter.variable} ${chakra.variable}`}>
      <body className="min-h-screen bg-bg text-ink antialiased">
        <a href="#conteudo" className="skip-link">Saltar para o conteúdo</a>
        <Header settings={settings} />
        <main id="conteudo">{children}</main>
        <Footer settings={settings} />
      </body>
    </html>
  );
}
