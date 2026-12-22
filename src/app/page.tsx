import Link from "next/link";
import { Done } from "@/components/Done";
import { PauseMotion } from "@/components/PauseMotion";
import { Shape } from "@/components/Shape";
import { Slogans } from "@/components/Slogans";
import { ValueIcon } from "@/components/ValueIcon";
import { Arrow, ProductRows, Words, delay } from "@/components/ui";
import { commitments, method } from "@/content/site";
import { getContent } from "@/lib/content";
import styles from "./home.module.css";

export default async function Home() {
  const { products, services, team } = await getContent();
  return (
    <>
      <section className={styles.hero}>
        <Shape variant="flow" className={styles.flow} />
        <div className={`wrap ${styles.heroText}`}>
          <Slogans />
          <p className="muted rise" style={delay(450)}>
            MAF TECH écoute la population guinéenne et construit des outils simples qui facilitent la vie.
          </p>
          <div className="actions rise" style={delay(550)}>
            <Link href="/proposer" className="action">
              Proposer un problème
            </Link>
            <Link href="/solutions" className="action">
              Voir nos solutions
            </Link>
          </div>
        </div>
        <PauseMotion className={styles.pause} />
      </section>

      <section className={`wrap section ${styles.tall}`}>
        <p className="label">Méthode</p>
        <div>
          <h2 className="display-l" data-reveal="words">
            <Words text="Un problème précis." />
            <br />
            <Words text="Une solution rapide." />
          </h2>
          <p className="muted" data-reveal="up" style={delay(200)}>
            Notre ambition : que se soigner, se déplacer, faire une démarche ou trouver un professionnel devienne plus
            simple pour chaque Guinéen. Nous voulons bâtir à Conakry une entreprise numérique qui part des besoins réels.
            Avant d'écrire une ligne de code, nous demandons aux gens ce qui les bloque vraiment.
          </p>
        </div>
        <ol className={`cols cols-3 ${styles.bottom}`}>
          {method.map((m, i) => (
            <li key={m.title} data-reveal="up" style={delay(i * 100)}>
              <h3 className="headline">{m.title}</h3>
              <p className="muted">{m.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section">
        <Shape variant="light" className={styles.backdrop} />
        <div className={`wrap ${styles.above}`}>
          <p className="label">Solutions</p>
          <h2 className="display-l" data-reveal="words">
            <Words text="Ce que nous construisons" />
          </h2>
          <p className="muted" data-reveal="up" style={{ marginTop: 24 }}>
            Nos projets, avec leur état réel.
          </p>
          <div className={`half ${styles.list}`}>
            <ProductRows items={products} />
          </div>
        </div>
      </section>

      <section className={styles.vortexSection}>
        <div className={styles.track}>
          <div className={styles.sticky}>
            <Shape variant="vortex" className={styles.fill} />
          </div>
        </div>
        <div className={`wrap section ${styles.above}`}>
          <p className="label">Services</p>
          <h2 className="display-l" data-reveal="words">
            <Words text="Ce que nous faisons pour vous" />
          </h2>
          <p className="muted" data-reveal="up" style={{ marginTop: 24 }}>
            Pour les commerces, les associations, les établissements et les particuliers.
          </p>
          <ul className={`cols cols-2 ${styles.services}`}>
            {services.map((s, i) => (
              <li key={s.name} data-reveal="up" style={delay((i % 2) * 100)}>
                <h3 className="headline">{s.name}</h3>
                <p className="muted">{s.text}</p>
                <Done items={s.done} />
              </li>
            ))}
          </ul>
          <Link href="/services" className="action" data-reveal="up" style={{ marginTop: 48 }}>
            Détail des services
          </Link>
        </div>
      </section>

      <section className={`section ${styles.dark}`} data-tone="dark">
        <Shape variant="light" className={styles.backdrop} />
        <div className={`wrap ${styles.above}`}>
          <p className="label">Votre avis</p>
          <h2 className="display-l" data-reveal="words">
            <Words text="Quel problème vous complique la vie ?" />
          </h2>
          <p className="muted" data-reveal="up" style={{ marginTop: 24 }}>
            Transport, santé, démarches, eau, courant : racontez-le. C'est le point de départ de nos solutions.
          </p>
          <Link href="/proposer" className="action" data-reveal="up" style={{ marginTop: 40 }}>
            Raconter mon problème
          </Link>
          <ul className={`cols cols-3 ${styles.values}`}>
            {commitments.map((c, i) => (
              <li key={c.title} data-reveal="up" style={delay(i * 100)}>
                <ValueIcon index={i} />
                <h3 className="headline">{c.title}</h3>
                <p className="muted">{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap section">
        <p className="label">Équipe</p>
        <h2 className="display-l" data-reveal="words">
          <Words text="Trois noms, une équipe" />
        </h2>
        <ul className={styles.team}>
          {team.map((m, i) => (
            <li key={m.slug} data-reveal="up" style={delay(i * 100)}>
              <Link href={`/equipe/${m.slug}`}>
                <span className={styles.letter} aria-hidden="true">
                  {m.letter}
                </span>
                <span className="headline">
                  {m.first} {m.last}
                </span>
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/a-propos" className={styles.more}>
          Faire connaissance <Arrow />
        </Link>
      </section>
    </>
  );
}
