"use client";

import { Fragment, useState, type CSSProperties } from "react";
import { slogans } from "@/content/site";
import styles from "./Slogans.module.css";

// Six transitions, utilisées l'une après l'autre à chaque changement.
const effects = ["rise", "slide", "flip", "blur", "wipe", "letters"];

const vars = (v: Record<string, number>) => v as CSSProperties;

/** Découpe un slogan en lignes, mots et lettres pour pouvoir les animer un à un. */
function Slide({ lines }: { lines: string[] }) {
  let c = 0;
  return lines.map((line, l) => (
    <span key={line} className={styles.line} style={vars({ "--l": l })}>
      {line
        // La ponctuation reste collée à son mot.
        .replace(/ ([?!:])/g, "\u00a0$1")
        .split(" ")
        .map((word, w) => (
          <Fragment key={w}>
            {w > 0 && " "}
            <span className={styles.word} style={vars({ "--w": w })}>
              <span className={styles.inner}>
                {Array.from(word, (char, i) => (
                  <span key={i} className={styles.char} style={vars({ "--c": c++ })}>
                    {char}
                  </span>
                ))}
              </span>
            </span>
          </Fragment>
        ))}
    </span>
  ));
}

export function Slogans() {
  const [{ index, previous, turn }, setSlide] = useState({ index: 0, previous: -1, turn: 0 });
  const [paused, setPaused] = useState(false);

  const show = (next: number) =>
    setSlide((s) => (next === s.index ? s : { index: next, previous: s.index, turn: s.turn + 1 }));

  return (
    <div className={styles.slogans}>
      <h1 className="display-xl">
        {/* Les lecteurs d'écran lisent les slogans une seule fois, sans rotation. */}
        <span className={styles.sr}>{slogans.map((lines) => lines.join(" • ")).join(" ")}</span>
        <span className={styles.stage} aria-hidden="true" data-fx={effects[turn % effects.length]} data-first={turn === 0 || undefined}>
          {slogans.map((lines, i) => (
            <span key={i} className={styles.slide} data-state={i === index ? "in" : i === previous ? "out" : "idle"}>
              <Slide lines={lines} />
            </span>
          ))}
        </span>
      </h1>

      <div className={styles.controls}>
        {slogans.map((_, i) => (
          <button
            key={i}
            type="button"
            className={styles.dot}
            aria-label={`Slogan ${i + 1} sur ${slogans.length}`}
            aria-current={i === index || undefined}
            onClick={() => show(i)}
          >
            <span>
              {/* La fin du remplissage déclenche le slogan suivant. */}
              {i === index && (
                <i
                  key={turn}
                  data-first={turn === 0 || undefined}
                  style={{ animationPlayState: paused ? "paused" : undefined }}
                  onAnimationEnd={() => show((index + 1) % slogans.length)}
                />
              )}
            </span>
          </button>
        ))}
        <button
          type="button"
          className={styles.toggle}
          aria-label={paused ? "Relancer les slogans" : "Mettre les slogans en pause"}
          onClick={() => setPaused(!paused)}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" fill="currentColor">
            <path d={paused ? "M2 1l9 5-9 5z" : "M2 1h3v10H2zM7 1h3v10H7z"} />
          </svg>
        </button>
      </div>
    </div>
  );
}
