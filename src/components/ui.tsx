import Link from "next/link";
import type { CSSProperties } from "react";

/** Titre découpé en mots, pour l'apparition mot par mot. */
export function Words({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <span className="w">
        <span style={{ "--i": i } as CSSProperties}>{word}</span>
      </span>
    </span>
  ));
}

export const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

export function Arrow() {
  return (
    <svg width="14" height="12" viewBox="0 0 14 12" aria-hidden="true" fill="none">
      <path d="M0 6h12.5M8 1l5 5-5 5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

/** Marque provisoire : trois voies qui n'en font plus qu'une. */
export function Mark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" fill="none">
      <path
        d="M4 10c16 0 16 14 30 14M4 24h40M4 38c16 0 16-14 30-14"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PageHead({ label, title, intro }: { label: string; title: string; intro: string }) {
  return (
    <header className="wrap page-head">
      <p className="label">{label}</p>
      <h1 className="display-l rise-words">
        <Words text={title} />
      </h1>
      <p className="muted rise" style={delay(250)}>
        {intro}
      </p>
    </header>
  );
}

export function ProductRows({
  items,
  as: Heading = "h3",
}: {
  items: { slug: string; name: string; summary: string; status: string }[];
  as?: "h2" | "h3";
}) {
  return (
    <ul className="rows">
      {items.map((p, i) => (
        <li key={p.slug} data-reveal="up" style={delay(i * 100)}>
          <Link href={`/solutions/${p.slug}`} className="row">
            <Heading className="headline">{p.name}</Heading>
            <p className="muted">
              {p.summary}
              <span className="row-status">{p.status}</span>
            </p>
            <span className="row-more">
              En savoir plus <Arrow />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
