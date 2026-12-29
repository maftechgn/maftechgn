import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead, delay } from "@/components/ui";
import { getContent } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

// Une solution publiée depuis l'administration a sa page sans redéploiement.
export async function generateStaticParams() {
  return (await getContent()).products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getContent()).products.find((x) => x.slug === slug);
  return p ? { title: p.name, description: `${p.summary} ${p.status} chez MAF TECH, à Conakry.` } : {};
}

export default async function Solution({ params }: Props) {
  const { slug } = await params;
  const { products, services } = await getContent();
  const p = products.find((x) => x.slug === slug);
  if (!p) notFound();

  return (
    <>
      <PageHead label={p.status} title={p.name} intro={p.summary} />
      <section className="wrap section">
        <div className="cols cols-2">
          <div data-reveal="up">
            <h2 className="headline">Le problème</h2>
            <p className="muted">{p.problem}</p>
          </div>
          <div data-reveal="up" style={delay(100)}>
            <h2 className="headline">Où nous en sommes</h2>
            <p className="muted">{p.note}</p>
          </div>
        </div>
      </section>
      <section className="wrap section">
        <p className="label">Fonctions</p>
        <ul className="rows half">
          {p.features.map((f, i) => (
            <li key={f} data-reveal="up" style={{ ...delay(i * 50), paddingBlock: 24 }}>
              {f}
            </li>
          ))}
        </ul>
        <p className="muted half" style={{ marginTop: 48 }}>
          Services mobilisés :{" "}
          {services
            .filter((s) => s.done.some((d) => d.href === `/solutions/${p.slug}`))
            .map((s) => s.name.toLowerCase())
            .join(", ")}
          . <Link href="/services">Voir les services</Link>
        </p>
        <div className="actions half" style={{ marginTop: 32 }}>
          {p.url && (
            <a href={p.url} className="action" target="_blank" rel="noopener noreferrer">
              Voir le site de {p.name}
            </a>
          )}
          <Link href="/contact" className="action">
            Demander une présentation
          </Link>
          <Link href="/solutions" className="action">
            Toutes les solutions
          </Link>
        </div>
      </section>
    </>
  );
}
