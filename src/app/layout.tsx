import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import { Header } from "@/components/Header";
import { Intro } from "@/components/Intro";
import { Footer } from "@/components/Footer";
import { Effects } from "@/components/Effects";
import { SiteShell } from "@/components/SiteShell";
import { Audience } from "@/components/Audience";
import { site } from "@/content/site";
import "./globals.css";

const font = Instrument_Sans({ subsets: ["latin"], variable: "--font" });

// Les pages ne donnent qu'un titre et une description : l'aperçu social les reprend.
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Solutions numériques à Conakry, Guinée`, template: `%s | ${site.name}` },
  description:
    "MAF TECH écoute la population guinéenne et construit des solutions numériques simples : applications, sites web, maintenance et design.",
  applicationName: site.name,
  alternates: { canonical: "./" },
  openGraph: { type: "website", locale: "fr_GN", siteName: site.name, url: "./" },
  twitter: { card: "summary_large_image" },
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
        <SiteShell
          before={
            <>
              <Intro />
              <Header />
            </>
          }
          after={
            <>
              <Footer />
              <Effects />
            </>
          }
        >
          {children}
        </SiteShell>
        {/* Le script de mesure n'existe que sur Vercel. */}
        {process.env.VERCEL && <Audience />}
      </body>
    </html>
  );
}
