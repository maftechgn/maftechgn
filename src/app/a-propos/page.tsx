import type { Metadata } from "next";
import Link from "next/link";
import { Arrow, PageHead, Words, delay } from "@/components/ui";
import { experience } from "@/content/site";
import { getContent } from "@/lib/content";
import styles from "./about.module.css";

export const metadata: Metadata = {
  title: "L'équipe",
  description: "Mohamed Hafi Conté, Alhassana Camara et Aboubacar Fabou Camara : l'équipe de MAF TECH à Conakry, sa vision et son expérience.",
};

export default async function About() {
  const { team } = await getContent();
  return (
    <>
      <PageHead
        label="L'équipe"
        title="MAF TECH porte nos trois noms"
        intro="M pour Mohamed Hafi, A pour Alhassana, F pour Aboubacar Fabou, et TECH pour ce que nous savons faire."
      />

      <section className="wrap section">
        <ul className={styles.people}>
          {team.map((m, i) => (
            <li key={m.slug} data-reveal="up" style={delay(i * 100)}>
              <Link href={`/equipe/${m.slug}`}>
                <div className={styles.portrait} aria-hidden="true">
                  {m.letter}
                </div>
                <h2 className="headline">
                  {m.first}
                  <br />
                  {m.last}
                </h2>
                <p className="muted">{m.role}</p>
                <span className={styles.see}>
                  Voir le profil <Arrow />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section">
        <p className="label">Vision</p>
        <h2 className="display-l" data-reveal="words" style={{ maxWidth: "14em" }}>
          <Words text="Faciliter les tâches quotidiennes de la population guinéenne" />
        </h2>
        <p className="muted" data-reveal="up" style={{ marginTop: 24 }}>
          Nous voulons recueillir les avis des personnes sur un problème précis, puis trouver rapidement une solution
          numérique qui aide. Nous commençons à trois, avec l'ambition de bâtir une petite entreprise numérique.
        </p>
      </section>

      <section className="wrap section">
        <p className="label">Expérience d'Alhassana Camara</p>
        <div className="half" style={{ marginBottom: 32 }}>
          <p className="muted">Projets réalisés à titre personnel ou en poste, avant MAF TECH.</p>
        </div>
        <ul className="rows half">
          {experience.map((e) => (
            <li key={e.name} data-reveal="up">
              <div className="row">
                <h3 className="headline">{e.name}</h3>
                <p className="muted">
                  {e.text}
                  <span className="row-status">{e.context}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
        <div className="half" style={{ marginTop: 48 }}>
          <Link href="/contact" className="action">
            Nous contacter
          </Link>
        </div>
      </section>
    </>
  );
}
