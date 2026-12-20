import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { services } from "@/content/site";

export const metadata: Metadata = {
  title: "Services",
  description: "Développement web et mobile, maintenance informatique, design et infographie à Conakry.",
};

export default function Services() {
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
