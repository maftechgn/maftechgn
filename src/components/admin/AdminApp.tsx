"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { products } from "@/content/site";
import { Mark } from "@/components/ui";
import { ActivityView } from "./Activity";
import { ApiContext, type Api, type SheetRequest } from "./api";
import { Board } from "./Board";
import { Dashboard } from "./Dashboard";
import { MEMBERS, load, member, save, type State } from "./data";
import { Project, Settings, Team } from "./Pages";
import { Sheets } from "./Sheets";
import { SignIn } from "./SignIn";
import { Tasks } from "./Tasks";
import { Avatar, Icon, at, reducedMotion, type IconName } from "./ui";

const NAV: { id: string; label: string; icon: IconName }[] = [
  { id: "tableau", label: "Tableau de bord", icon: "home" },
  { id: "taches", label: "Tâches", icon: "tasks" },
  { id: "activite", label: "Activité", icon: "activity" },
  { id: "problemes", label: "Problèmes", icon: "board" },
  { id: "equipe", label: "Équipe", icon: "team" },
  { id: "reglages", label: "Réglages", icon: "settings" },
];

const parse = () => location.hash.replace(/^#\/?/, "") || "problemes";

type Toast = { id: number; text: string; undo?: () => void };

export function AdminApp() {
  const [state, setState] = useState<State | null>(null);
  const [path, setPath] = useState("problemes");
  const [sheet, setSheet] = useState<SheetRequest | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [menu, setMenu] = useState(false);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [pill, setPill] = useState<{ top: number; height: number } | null>(null);
  const side = useRef<HTMLElement>(null);
  const toastId = useRef(0);
  const main = useRef<HTMLDivElement>(null);

  // Les données sont dans le navigateur : rien à afficher avant de les avoir lues.
  useEffect(() => {
    setState(load());
    const onHash = () => {
      setPath(parse());
      setMenu(false);
      scrollTo(0, 0);
    };
    setPath(parse());
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (state) save(state);
  }, [state]);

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
    const label = NAV.find((n) => n.id === view)?.label ?? (view === "entree" ? "Entrée" : "Projet");
    document.title = `${label} · Administration | MAF TECH`;
  }, [view, ready]);

  // La pastille de sélection glisse d'une entrée du menu à l'autre.
  useLayoutEffect(() => {
    const active = side.current?.querySelector<HTMLElement>('[aria-current="page"]');
    setPill(active ? { top: active.offsetTop, height: active.offsetHeight } : null);
  }, [path, ready, state?.settings.density]);

  const update = useCallback((fn: (s: State) => State) => setState((s) => (s ? fn(s) : s)), []);
  const go = useCallback((to: string) => {
    location.hash = `/${to}`;
  }, []);
  const toast = useCallback((text: string, undo?: () => void) => {
    const id = ++toastId.current;
    setToasts((list) => [...list.slice(-2), { id, text, undo }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 5000);
  }, []);

  if (!state) return <div className="adm adm--loading" aria-busy="true" />;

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

  const api: Api = { state, update, go, open: setSheet, toast, toggleTheme, slot };
  const openTasks = state.tasks.filter((t) => !t.doneAt);
  const me = member(settings.me);

  const views: Record<string, React.ReactNode> = {
    tableau: <Dashboard />,
    taches: <Tasks />,
    activite: <ActivityView />,
    problemes: <Board />,
    equipe: <Team />,
    reglages: <Settings tab={route[1] ?? "profil"} />,
    projets: <Project slug={route[1] ?? ""} />,
  };

  const link = (id: string) => (view === id ? ("page" as const) : undefined);

  return (
    <ApiContext.Provider value={api}>
      <div className="adm" data-theme={settings.theme} data-density={settings.density}>
        {view === "entree" ? (
          <SignIn />
        ) : (
          <div className="a-app">
            {menu && <button type="button" className="a-scrim" aria-label="Fermer le menu" onClick={() => setMenu(false)} />}
            <aside className="a-side" ref={side} data-open={menu || undefined}>
              <a className="a-logo a-slide" style={at(0)} href="#/problemes">
                <Mark size={22} />
                {settings.space}
              </a>
              <nav aria-label="Administration">
                {pill && <span className="a-pill" style={{ translate: `0 ${pill.top}px`, height: pill.height }} />}
                {NAV.map((n, i) => (
                  <a key={n.id} className="a-nav a-slide" style={at(i + 1)} href={`#/${n.id}`} aria-current={link(n.id)}>
                    <Icon name={n.icon} />
                    {n.label}
                    {n.id === "taches" && <b>{openTasks.length}</b>}
                  </a>
                ))}
                <p className="a-side__title a-slide" style={at(7)}>
                  Projets
                </p>
                {products.map((p, i) => (
                  <a
                    key={p.slug}
                    className="a-nav a-nav--sm a-slide"
                    style={at(i + 8)}
                    href={`#/projets/${p.slug}`}
                    aria-current={view === "projets" && route[1] === p.slug ? "page" : undefined}
                  >
                    <Icon name="project" size={15} />
                    {p.name}
                    <b>{openTasks.filter((t) => t.project === p.slug).length}</b>
                  </a>
                ))}
              </nav>
              <div className="a-members-nav">
                <p className="a-side__title a-slide" style={at(10)}>
                  Membres
                </p>
                {MEMBERS.map((m, i) => (
                  <button key={m.id} type="button" className="a-person a-slide" style={at(i + 11)} onClick={() => setSheet({ type: "member", id: m.id })}>
                    <Avatar id={m.id} size="sm" />
                    <span>
                      {m.name}
                      <small>Cofondateur</small>
                    </span>
                  </button>
                ))}
              </div>
              {state.demo && <p className="a-demo a-demo--side">Données d'exemple</p>}
              <div className="a-side__foot a-slide" style={at(14)}>
                <Avatar id={me.id} size="sm" />
                <span>{me.first}</span>
                <button type="button" className="a-iconbtn" aria-label="Changer de profil" title="Changer de profil" onClick={() => go("entree")}>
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
                  <button type="button" className="a-demo a-drop-in" style={at(2)} onClick={() => go("reglages/donnees")} title="Les problèmes, tâches et avis affichés sont inventés pour la démonstration.">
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
              <div className="a-view" key={view === "reglages" ? view : path}>
                {views[view] ?? <Board />}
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
