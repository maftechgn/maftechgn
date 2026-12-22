import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { AdminApp } from "@/components/admin/AdminApp";
import "./admin.css";

const font = Hanken_Grotesk({ subsets: ["latin"], variable: "--a-font" });

export const metadata: Metadata = {
  title: "Administration",
  description: "Suivi des projets et du contenu de MAF TECH, réservé à l'équipe.",
  robots: { index: false, follow: false },
};

export default function Admin() {
  return (
    <div className={font.variable}>
      <noscript>
        <p>La page d’administration a besoin de JavaScript.</p>
      </noscript>
      <AdminApp />
    </div>
  );
}
