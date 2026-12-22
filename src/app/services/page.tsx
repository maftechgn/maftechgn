import type { Metadata } from "next";
import Link from "next/link";
import { Done } from "@/components/Done";
import { PageHead } from "@/components/ui";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Développement web, mobile et design à Conakry",
  description: "Sites et applications web, applications Android et iOS, maintenance informatique, logo et infographie : les services de MAF TECH en Guinée.",
};

export default async function Services() {
  const { services } = await getContent();
  return (
    <>
      <PageHead
        label="Services"
        title="Du site web au dépannage"
        intro="Ce que notre équipe peut faire pour votre commerce, votre association ou votre établissement."
      />
      <div className="wrap section">
        <ul className="rows half">
          {services.map((s) => (
            <li key={s.name} data-reveal="up">
              <div className="row">
                <h2 className="headline">{s.name}</h2>
                <div style={{ gridColumn: 1 }}>
                  <p className="muted">{s.text}</p>
                  <ul style={{ marginTop: 24 }}>
                    {s.tools.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  <Done items={s.done} />
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="half" style={{ marginTop: 48 }}>
          <Link href="/contact" className="action">
            Parler de votre besoin
          </Link>
        </div>
      </div>
    </>
  );
}
