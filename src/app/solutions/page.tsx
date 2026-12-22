import type { Metadata } from "next";
import { PageHead, ProductRows } from "@/components/ui";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Nos solutions numériques",
  description: "MySelf Connect pour réserver un professionnel à Conakry, Pulse Guinée pour gérer un établissement de santé. L'état réel de chaque projet.",
};

export default async function Solutions() {
  const { products } = await getContent();
  return (
    <>
      <PageHead
        label="Solutions"
        title="Des outils pour des besoins réels"
        intro="Chaque solution est présentée avec son état réel : démonstration, adaptation ou mise en service."
      />
      <div className="wrap section">
        <div className="half">
          <ProductRows items={products} as="h2" />
        </div>
      </div>
    </>
  );
}
