import Link from "next/link";
import styles from "./Done.module.css";

/** Les réalisations qui illustrent un service. */
export function Done({ items }: { items: { name: string; href: string }[] }) {
  return (
    <div className={styles.done}>
      <p>Projets liés</p>
      <ul>
        {items.map((d) => (
          <li key={d.name}>
            <Link href={d.href}>{d.name}</Link>
          </li>
        ))}
      </ul>
      {/* Les projets personnels ne sont pas présentés comme des clients de MAF TECH. */}
      {items.some((d) => d.href.startsWith("/equipe")) && (
        <small>Les projets menés en dehors de MAF TECH renvoient au parcours de leur auteur.</small>
      )}
    </div>
  );
}
