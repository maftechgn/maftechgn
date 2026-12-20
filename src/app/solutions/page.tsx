import type { Metadata } from "next";
import { PageHead, ProductRows } from "@/components/ui";
import { products } from "@/content/site";

export const metadata: Metadata = {
  title: "Solutions",
  description: "Les solutions numériques construites par MAF TECH et leur état réel.",
};

export default function Solutions() {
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
