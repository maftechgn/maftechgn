import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Shape } from "@/components/Shape";
import { Arrow, Words, delay } from "@/components/ui";
import { commitments } from "@/content/site";
import { getContent } from "@/lib/content";
import styles from "./profile.module.css";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getContent()).team.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const m = (await getContent()).team.find((x) => x.slug === slug);
  return m ? { title: `${m.first} ${m.last}`, description: m.intro } : {};
}

// Une forme différente derrière chaque initiale.
const shapes = ["flow", "vortex", "light"] as const;

export default async function Profile({ params }: Props) {
  const { slug } = await params;
  const { team } = await getContent();
  const index = team.findIndex((x) => x.slug === slug);
  const m = team[index];
  if (!m) notFound();
  const p = m.profile;

  return (
    <>
      <header className={`wrap ${styles.head}`}>
        <div>
          <Link href="/a-propos" className={styles.back}>
            L'équipe MAF TECH
          </Link>
          <h1 className="display-l rise-words">
            <Words text={m.first} />
            <br />
            <Words text={m.last} />
          </h1>
          <p className={`${styles.role} rise`} style={delay(200)}>
            {m.role}
          </p>
          <p className="muted rise" style={delay(300)}>
            {m.intro}
          </p>
          <div className="actions rise" style={delay(400)}>
            <Link href="/contact" className="action">
              Nous contacter
            </Link>
            {p && (
              <a href={p.portfolio} className="action" target="_blank" rel="noopener">
                Voir le portfolio
              </a>
            )}
          </div>
        </div>
        <div className={`${styles.portrait} rise`} style={delay(150)} aria-hidden="true">
          <Shape variant={shapes[index % shapes.length]} className={styles.shape} />
          <span>{m.letter}</span>
        </div>
      </header>

      {p ? (
        <>
          <section className="wrap section">
            <p className="label">À propos</p>
            <div className="half">
              {p.about.map((text) => (
                <p key={text} className={styles.about} data-reveal="up">
                  {text}
                </p>
              ))}
              <p className="muted" data-reveal="up" style={{ marginTop: 24 }}>
                Langues : {p.languages.join(", ")}.
              </p>
            </div>
          </section>

          <section className="wrap section">
            <p className="label">Compétences</p>
            <div className="cols cols-2">
              {p.skills.map((group, i) => (
                <div key={group.name} data-reveal="up" style={delay((i % 2) * 100)}>
                  <h2 className="headline">{group.name}</h2>
                  <ul className={styles.chips}>
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="wrap section" id="parcours">
            <p className="label">Parcours</p>
            <ol className={styles.timeline}>
              {p.jobs.map((j) => (
                <li key={j.title + j.place} data-reveal="up">
                  <span className={styles.period}>{j.period}</span>
                  <div>
                    <h2 className="headline">{j.title}</h2>
                    <p>{j.place}</p>
                    <p className="muted">{j.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="wrap section">
            <p className="label">Formation</p>
            <ol className={styles.timeline}>
              {p.education.map((e) => (
                <li key={e.title} data-reveal="up">
                  <span className={styles.period}>{e.period}</span>
                  <div>
                    <h2 className="headline">{e.title}</h2>
                    <p className="muted">{e.place}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </>
      ) : (
        <section className="wrap section">
          <p className="label">Ce qui nous réunit</p>
          <ul className="cols cols-3">
            {commitments.map((c, i) => (
              <li key={c.title} data-reveal="up" style={delay(i * 100)}>
                <h2 className="headline">{c.title}</h2>
                <p className="muted">{c.text}</p>
              </li>
            ))}
          </ul>
          <p className="muted" data-reveal="up" style={{ marginTop: 48 }}>
            Le parcours détaillé de ce profil sera ajouté bientôt.
          </p>
        </section>
      )}

      <nav className="wrap section" aria-label="Autres membres">
        <p className="label">L'équipe</p>
        <ul className={styles.others}>
          {team
            .filter((o) => o.slug !== m.slug)
            .map((o) => (
              <li key={o.slug} data-reveal="up">
                <Link href={`/equipe/${o.slug}`}>
                  <span className="headline">
                    {o.first} {o.last}
                  </span>
                  <Arrow />
                </Link>
              </li>
            ))}
        </ul>
      </nav>
    </>
  );
}
