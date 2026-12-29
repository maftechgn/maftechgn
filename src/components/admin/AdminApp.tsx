"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { configured } from "@/lib/supabase";
import { Mark } from "@/components/ui";
import { ApiContext, type Api, type SheetRequest } from "./api";
import { MEMBERS, member } from "./data";
import { MODULES } from "./modules";
import { Sheets } from "./Sheets";
import { Gate, SignIn } from "./SignIn";
import { useStore } from "./store";
import { Avatar, Icon, at, reducedMotion } from "./ui";

const parse = () => location.hash.replace(/^#\/?/, "").split("?")[0] || "tableau";

type Toast = { id: number; text: string; undo?: () => void };

export function AdminApp() {
  const [path, setPath] = useState("tableau");
  const [sheet, setSheet] = useState<SheetRequest | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [menu, setMenu] = useState(false);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [pill, setPill] = useState<{ top: number; height: number } | null>(null);
  const side = useRef<HTMLElement>(null);
  const toastId = useRef(0);
  const main = useRef<HTMLDivElement>(null);

  const toast = useCallback((text: string, undo?: () => void) => {
    const id = ++toastId.current;
    setToasts((list) => [...list.slice(-2), { id, text, undo }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 5000);
  }, []);
  const { state, status, update, signIn, signInPassword, requestReset, resetPassword, changePassword, signOut, publish } =
    useStore(toast);

  useEffect(() => {
    const onHash = () => {
      // Au retour de Google, l'adresse ne contient pas encore de page.
      setPath(parse());
      setMenu(false);
      setSheet(null);
      scrollTo(0, 0);
    };
    setPath(parse());
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, []);

  const ready = !!state;
  const route = path.split("/");
  const view = route[0];

  useEffect(() => {
    if (!ready) return;
    const keys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSheet((s) => (s ? s : { type: "palette" }));
      }
      if (e.key === "Escape") setMenu(false);
    };
    addEventListener("keydown", keys);
    return () => removeEventListener("keydown", keys);
  }, [ready]);

  useEffect(() => {
    const label = MODULES.find((n) => n.id === view)?.label ?? (view === "entree" ? "Entrée" : "Tableau de bord");
    document.title = `${label} · Administration | MAF TECH`;
  }, [view, ready]);

  // La pastille de sélection glisse d'une entrée du menu à l'autre.
  useLayoutEffect(() => {
    const active = side.current?.querySelector<HTMLElement>('[aria-current="page"]');
    setPill(active ? { top: active.offsetTop, height: active.offsetHeight } : null);
  }, [path, ready, state?.settings.density]);

  const go = useCallback((to: string) => {
    location.hash = `/${to}`;
  }, []);

  if (!state) return (
    <Gate {...{ status, signIn, signInPassword, requestReset, resetPassword, signOut }} />
  );

  const { settings } = state;

  const toggleTheme = (origin?: { x: number; y: number }) => {
    const apply = () =>
      flushSync(() =>
        update((s) => ({ ...s, settings: { ...s.settings, theme: s.settings.theme === "dark" ? "light" : "dark" } })),
      );
    if (!document.startViewTransition || reducedMotion()) return apply();
    const x = origin?.x || innerWidth - 40;
    const y = origin?.y || 40;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transition = document.startViewTransition(apply);
    transition.ready.then(
      () =>
        document.documentElement.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 620, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" },
        ),
      () => {},
    );
  };

  const api: Api = { state, update, go, open: setSheet, toast, toggleTheme, slot, publish, changePassword, signOut };
  const openTasks = state.tasks.filter((t) => !t.doneAt);
  const me = member(settings.me);
  const current = MODULES.find((m) => m.id === view) ?? MODULES[0];
  const View = current.View;
  const link = (id: string) => (current.id === id ? ("page" as const) : undefined);
  const projects = state.projects.filter((p) => p.status !== "termine");

  return (
    <ApiContext.Provider value={api}>
      <div className="adm" data-theme={settings.theme} data-density={settings.density}>
        {view === "entree" && !configured ? (
          <SignIn />
        ) : (
          <div className="a-app">
            {menu && <button type="button" className="a-scrim" aria-label="Fermer le menu" onClick={() => setMenu(false)} />}
            <aside className="a-side" ref={side} data-open={menu || undefined}>
              <a className="a-logo a-slide" style={at(0)} href="#/tableau">
                <Mark size={22} />
                {settings.space}
              </a>
              <nav aria-label="Administration">
                {pill && <span className="a-pill" style={{ translate: `0 ${pill.top}px`, height: pill.height }} />}
                {MODULES.map((n, i) => {
                  const count = n.count?.(state);
                  return (
                    <a key={n.id} className="a-nav a-slide" style={at(i + 1)} href={`#/${n.id}`} aria-current={link(n.id)}>
                      <Icon name={n.icon} />
                      {n.label}
                      {!!count && <b>{count}</b>}
                    </a>
                  );
                })}
                {!!projects.length && (
                  <p className="a-side__title a-slide" style={at(MODULES.length + 1)}>
                    En cours
                  </p>
                )}
                {projects.map((p, i) => (
                  <a
                    key={p.id}
                    className="a-nav a-nav--sm a-slide"
                    style={at(i + MODULES.length + 2)}
                    href={`#/projets/${p.id}`}
                    aria-current={view === "projets" && route[1] === p.id ? "page" : undefined}
                  >
                    <Icon name="project" size={15} />
                    {p.name}
                    <b>{openTasks.filter((t) => t.project === p.id).length}</b>
                  </a>
                ))}
              </nav>
              <div className="a-members-nav">
                <p className="a-side__title a-slide" style={at(12)}>
                  Membres
                </p>
                {MEMBERS.map((m, i) => (
                  <button key={m.id} type="button" className="a-person a-slide" style={at(i + 13)} onClick={() => setSheet({ type: "member", id: m.id })}>
                    <Avatar id={m.id} size="sm" />
                    <span>
                      {m.name}
                      <small>{m.role}</small>
                    </span>
                  </button>
                ))}
              </div>
              {state.demo && <p className="a-demo a-demo--side">Données d'exemple</p>}
              <div className="a-side__foot a-slide" style={at(14)}>
                <a href="#/reglages/profil" title="Mon profil">
                  <Avatar id={me.id} size="sm" />
                  <span>{me.first}</span>
                </a>
                <button
                  type="button"
                  className="a-iconbtn"
                  aria-label={configured ? "Se déconnecter" : "Changer de profil"}
                  title={configured ? "Se déconnecter" : "Changer de profil"}
                  onClick={() => (configured ? signOut() : go("entree"))}
                >
                  <Icon name="exit" />
                </button>
              </div>
              <Link className="a-back a-slide" style={at(15)} href="/">
                Retour au site
              </Link>
            </aside>

            <div className="a-main" ref={main}>
              <div className="a-top">
                <button type="button" className="a-iconbtn a-burger" aria-label="Ouvrir le menu" aria-expanded={menu} onClick={() => setMenu(true)}>
                  <Icon name="menu" />
                </button>
                <button type="button" className="a-search a-drop-in" style={at(1)} onClick={() => setSheet({ type: "palette" })}>
                  <Icon name="search" />
                  <span>Chercher un problème, une tâche, une personne…</span>
                  <kbd>Ctrl K</kbd>
                </button>
                {state.demo && (
                  <button type="button" className="a-demo a-drop-in" style={at(2)} onClick={() => go("reglages/donnees")} title="Mode démonstration : les données sont inventées et restent dans ce navigateur.">
                    Données d'exemple
                  </button>
                )}
                <div className="a-top__actions a-drop-in" style={at(3)} ref={setSlot} />
                <button
                  type="button"
                  className="a-iconbtn a-theme a-drop-in"
                  style={at(4)}
                  aria-label={settings.theme === "dark" ? "Passer au thème clair" : "Passer au thème sombre"}
                  onClick={(e) => toggleTheme({ x: e.clientX, y: e.clientY })}
                >
                  <Icon name={settings.theme === "dark" ? "sun" : "moon"} />
                </button>
              </div>
              <div className="a-view" key={view === "reglages" || view === "contenu" ? view : path}>
                <View arg={route[1] ?? ""} />
              </div>
            </div>
          </div>
        )}

        {sheet && <Sheets key={sheet.type} request={sheet} onClose={() => setSheet(null)} />}

        <div className="a-toasts" role="status">
          {toasts.map((t) => (
            <div key={t.id} className="a-toast">
              <Icon name="check" size={16} />
              <span>{t.text}</span>
              {t.undo && (
                <button
                  type="button"
                  onClick={() => {
                    t.undo!();
                    setToasts((list) => list.filter((x) => x.id !== t.id));
                  }}
                >
                  Annuler
                </button>
              )}
              <i />
            </div>
          ))}
        </div>
      </div>
    </ApiContext.Provider>
  );
}
