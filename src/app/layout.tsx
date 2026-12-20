import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import { Header } from "@/components/Header";
import { Intro } from "@/components/Intro";
import { Footer } from "@/components/Footer";
import { Effects } from "@/components/Effects";
import { site } from "@/content/site";
import "./globals.css";

const font = Instrument_Sans({ subsets: ["latin"], variable: "--font" });

export const metadata: Metadata = {
  title: { default: `${site.name}, solutions numériques à Conakry`, template: `%s | ${site.name}` },
  description: site.tagline,
};

export const viewport: Viewport = { themeColor: "#ffffff" };

// Avant le premier rendu : signale que JavaScript est là et décide de l'écran d'ouverture.
const boot = `(function(){var d=document.documentElement;d.setAttribute("data-js","");try{if(location.pathname==="/"&&!sessionStorage.getItem("maf-intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.setAttribute("data-intro","");sessionStorage.setItem("maf-intro","1");setTimeout(function(){d.removeAttribute("data-intro")},4000)}}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={font.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <a href="#contenu" className="skip">
          Aller au contenu
        </a>
        <Intro />
        <Header />
        <main id="contenu">{children}</main>
        <Footer />
        <Effects />
      </body>
    </html>
  );
}
