import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { site } from "@/content/site";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Éditeur, contact et hébergeur du site de MAF TECH, à Conakry.",
};

export default async function Legal() {
  const { team } = await getContent();
  return (
    <>
      <PageHead label="Informations" title="Mentions légales" intro="Qui édite ce site." />
      <div className="wrap section">
        <div className="half section-body">
          <p>
            Éditeur : {site.name}, {site.city}. Équipe : {team.map((m) => `${m.first} ${m.last}`).join(", ")}.
          </p>
          <p>
            Contact : {site.email}, {site.whatsapp}.
          </p>
          <p>Hébergement : Vercel Inc.</p>
        </div>
      </div>
    </>
  );
}
