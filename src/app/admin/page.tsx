import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { AdminApp } from "@/components/admin/AdminApp";
import "./admin.css";

const font = Hanken_Grotesk({ subsets: ["latin"], variable: "--a-font" });

export const metadata: Metadata = {
  title: "Administration",
  description: "Proposition de page d'administration de MAF TECH, avec des données d'exemple.",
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
