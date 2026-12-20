import { Mark } from "./ui";
import styles from "./Intro.module.css";

// Écran d'ouverture, en CSS seul : affiché une fois par visite, 1,9 s.
export function Intro() {
  return (
    <div className={styles.intro} aria-hidden="true">
      <span className={styles.left}>MAF</span>
      <span className={styles.mark}>
        <Mark size={64} />
      </span>
      <span className={styles.right}>TECH</span>
    </div>
  );
}
