"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { member } from "./data";

/** Rang d'apparition d'un élément dans la cascade d'entrée. */
export const at = (i: number) => ({ "--i": i }) as CSSProperties;

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

const PATHS = {
  home: "M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-5H9v5H5a1 1 0 0 1-1-1z",
  tasks: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  activity: "M3 17l6-6 4 4 8-8M15 7h6v6",
  board: "M4 4h4v16H4zM10 4h4v11h-4zM16 4h4v7h-4z",
  team: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-6 6.500-6s6.500 2.500 6.500 6M16 5a3 3 0 0 1 0 6M18 14c2.200.8 3.500 3 3.500 6",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  project: "M13 3 5 14h6l-1 7 8-11h-6z",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  plus: "M12 5v14M5 12h14",
  sort: "M4 7h10M4 12h7M4 17h4M17 6v12M14 15l3 3 3-3",
  filter: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c0-4 3.500-6 8-6s8 2 8 6",
  moon: "M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19",
  menu: "M4 7h16M4 12h11M4 17h16",
  close: "M6 6l12 12M18 6 6 18",
  more: "M12 5.500v.01M12 12v.01M12 18.500v.01",
  arrow: "M4 12h15M13 6l6 6-6 6",
  swap: "M8 5v14M5 8l3-3 3 3M16 19V5M13 16l3 3 3-3",
  calendar: "M5 6h14v14H5zM5 10h14M9 3v4M15 3v4",
  flag: "M6 21V4h11l-2 4 2 4H6",
  note: "M4 5h16v11H10l-4 4v-4H4z",
  place: "M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  exit: "M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10",
  check: "M5 13l4 4L19 7",
  download: "M12 4v11M7 11l5 5 5-5M5 20h14",
  phone: "M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  video: "M3 7h12v10H3zM15 11l6-4v10l-6-4z",
  idea: "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.700.700 1 1.500 1 2.500h6c0-1 .300-1.800 1-2.500A6 6 0 0 0 12 3z",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.500 2.500 3.500 5.500 3.500 9s-1 6.500-3.500 9c-2.500-2.500-3.500-5.500-3.500-9s1-6.500 3.500-9z",
};
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      className="a-ico"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === "more" ? 2.8 : 1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export function Avatar({ id, size = "md" }: { id: string; size?: "sm" | "md" | "lg" }) {
  const m = member(id);
  return (
    <span className={`a-av a-av--${size} a-av--${m.id}`} title={m.name} aria-hidden="true">
      {m.initials}
    </span>
  );
}

/** Vrai le temps de la cascade d'entrée d'une vue ; évite de la rejouer quand une carte change de colonne. */
export function useEntering(ms = 1600) {
  const [entering, setEntering] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setEntering(false), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return entering;
}

export function Meter({ value, tone = "accent", i = 0 }: { value: number; tone?: string; i?: number }) {
  return (
    <span className={`a-meter a-tone-${tone}`} style={at(i)}>
      <i style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%` }} />
    </span>
  );
}

export function Ring({ value, size = 48 }: { value: number; size?: number }) {
  return (
    <span className="a-ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 36 36" width={size} height={size} aria-hidden="true">
        <circle cx="18" cy="18" r="15.5" />
        <circle cx="18" cy="18" r="15.5" pathLength={100} strokeDasharray={`${Math.round(value * 100)} 100`} />
      </svg>
      <span>{Math.round(value * 100)}%</span>
    </span>
  );
}

/** Nombre qui monte jusqu'à sa valeur. */
export function Count({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [shown, setShown] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (reducedMotion()) return setShown(value);
    const start = from.current;
    let frame = 0;
    let t0 = 0;
    const step = (t: number) => {
      t0 ||= t;
      const k = Math.min(1, (t - t0) / 1100);
      from.current = start + (value - start) * (1 - (1 - k) ** 3);
      setShown(Math.round(from.current));
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    // Onglet en arrière-plan : la valeur finale s'affiche quand même.
    const fallback = setTimeout(() => setShown(value), 1600);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(fallback);
    };
  }, [value]);

  return (
    <>
      {shown.toLocaleString("fr-FR")}
      {suffix}
    </>
  );
}

/** Les éléments `data-flip` glissent vers leur nouvelle place quand une liste change. */
export function useFlip(ref: RefObject<HTMLElement | null>, key: unknown) {
  const last = useRef(new Map<string, { x: number; y: number }>());
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const box = root.getBoundingClientRect();
    const next = new Map<string, { x: number; y: number }>();
    root.querySelectorAll<HTMLElement>("[data-flip]").forEach((el) => {
      const r = el.getBoundingClientRect();
      const id = el.dataset.flip!;
      const now = { x: r.left - box.left + root.scrollLeft, y: r.top - box.top };
      const before = last.current.get(id);
      next.set(id, now);
      if (before && !reducedMotion() && (before.x !== now.x || before.y !== now.y)) {
        el.animate([{ translate: `${before.x - now.x}px ${before.y - now.y}px` }, { translate: "0 0" }], {
          duration: 420,
          easing: "cubic-bezier(.22,1,.36,1)",
        });
      }
    });
    last.current = next;
  }, [ref, key]);
}

/** Fenêtre ou panneau latéral, avec animation d'entrée et de sortie. */
export function Sheet({
  kind,
  label,
  onClose,
  children,
}: {
  kind: "modal" | "drawer" | "palette";
  label: string;
  onClose: () => void;
  children: (close: () => void) => ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const done = useRef(onClose);
  done.current = onClose;

  useEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    return () => {
      dialog.close();
      opener?.focus?.();
    };
  }, []);

  useEffect(() => {
    if (!closing) return;
    const t = setTimeout(() => done.current(), 220);
    return () => clearTimeout(t);
  }, [closing]);

  const close = () => setClosing(true);

  return (
    <dialog
      ref={ref}
      className={`a-sheet a-sheet--${kind}`}
      aria-label={label}
      data-closing={closing || undefined}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onPointerDown={(e) => e.target === e.currentTarget && close()}
    >
      <div className="a-sheet__box">{children(close)}</div>
    </dialog>
  );
}

export function SheetHead({ title, close }: { title: string; close: () => void }) {
  return (
    <header className="a-sheet__head">
      <h2>{title}</h2>
      <button type="button" className="a-iconbtn" onClick={close} aria-label="Fermer">
        <Icon name="close" />
      </button>
    </header>
  );
}

/** Bouton qui ouvre un petit menu ; se ferme au clic extérieur et avec Échap. */
export function Popover({
  label,
  className,
  trigger,
  children,
}: {
  label: string;
  className: string;
  trigger: ReactNode;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    addEventListener("pointerdown", outside);
    addEventListener("keydown", escape);
    return () => {
      removeEventListener("pointerdown", outside);
      removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div className="a-popwrap" ref={root}>
      <button
        ref={button}
        type="button"
        className={className}
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {trigger}
      </button>
      {open && <div className="a-pop">{children(() => setOpen(false))}</div>}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="a-empty">
      <p>
        <strong>{title}</strong>
      </p>
      {children}
    </div>
  );
}
