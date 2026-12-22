"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { sectors } from "@/content/site";
import { TopActions, useApi } from "./api";
import {
  STAGES,
  dueState,
  formatDay,
  logged,
  member,
  moveProblem,
  weekCounts,
  type Problem,
  type Stage,
} from "./data";
import { Avatar, Count, Icon, Popover, at, useEntering, useFlip } from "./ui";

type Sort = "manuel" | "echeance" | "avis" | "nom";
const SORTS: Record<Sort, string> = { manuel: "Ordre manuel", echeance: "Échéance", avis: "Nombre d'avis", nom: "Nom" };

const sorters: Record<Sort, ((a: Problem, b: Problem) => number) | null> = {
  manuel: null,
  echeance: (a, b) => (a.due || "9999").localeCompare(b.due || "9999"),
  avis: (a, b) => b.votes - a.votes,
  nom: (a, b) => a.title.localeCompare(b.title, "fr"),
};

function WeekBars({ problems }: { problems: Problem[] }) {
  const week = weekCounts(problems);
  const max = Math.max(2, ...week.flatMap((d) => [d.current, d.previous]));
  return (
    <figure className="a-bars">
      <figcaption>
        <strong>Nouveaux problèmes</strong>
        <span className="a-key">Cette semaine</span>
        <span className="a-key a-key--past">Passée</span>
      </figcaption>
      <div className="a-bars__plot">
        <div className="a-bars__axis" aria-hidden="true">
          <span>{max}</span>
          <span>{Math.round(max / 2)}</span>
          <span>0</span>
        </div>
        {week.map((d, i) => (
          <div key={d.label} className="a-bars__day" style={at(i)}>
            <span className="a-bars__pair" title={`${d.label} : ${d.current} (semaine passée : ${d.previous})`}>
              <i className="is-past" style={{ height: `${(d.previous / max) * 100}%` }} />
              <i style={{ height: `${(d.current / max) * 100}%` }} />
            </span>
            <span>{d.label}</span>
            <span className="a-sr">
              {d.current} cette semaine, {d.previous} la semaine passée
            </span>
          </div>
        ))}
      </div>
    </figure>
  );
}

function Gauge({ value }: { value: number }) {
  const ticks = 44;
  const lit = Math.round(value * ticks);
  return (
    <div className="a-gauge">
      <svg viewBox="0 0 220 116" aria-hidden="true">
        {Array.from({ length: ticks }, (_, i) => {
          const a = Math.PI * (1 - i / (ticks - 1));
          const p = (r: number) => [110 + Math.cos(a) * r, 110 - Math.sin(a) * r].map((n) => n.toFixed(2));
          const [x1, y1] = p(70);
          const [x2, y2] = p(104);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} style={at(i)} data-lit={i < lit || undefined} />;
        })}
      </svg>
      <p>
        <strong>
          <Count value={Math.round(value * 100)} suffix="%" />
        </strong>
        <span>Mis en ligne</span>
      </p>
    </div>
  );
}

export function Board() {
  const { state, update, open, go, toast } = useApi();
  const { stageNames, me } = state.settings;
  const [sort, setSort] = useState<Sort>("manuel");
  const [sector, setSector] = useState("");
  const [dueOnly, setDueOnly] = useState(false);
  const [mine, setMine] = useState(false);
  const [expanded, setExpanded] = useState(() => state.problems.find((p) => p.stage === "recu")?.id ?? "");
  const [preview, setPreview] = useState<Problem[] | null>(null);
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; width: number } | null>(null);
  const [lifted, setLifted] = useState<{ id: string; before: Problem[] } | null>(null);
  const [announce, setAnnounce] = useState("");
  const [current, setCurrent] = useState<Stage>("recu");
  const board = useRef<HTMLDivElement>(null);
  const stopDrag = useRef<() => void>(undefined);
  const dragged = useRef(false);
  const entering = useEntering();

  const problems = preview ?? state.problems;
  const shown = problems.filter(
    (p) => (!sector || p.sector === sector) && (!mine || p.owner === me) && (!dueOnly || p.due),
  );
  const column = (stage: Stage) => {
    const list = shown.filter((p) => p.stage === stage);
    return sorters[sort] ? [...list].sort(sorters[sort]) : list;
  };

  const layout = STAGES.map((s) => column(s).map((p) => p.id).join()).join("|") + expanded;
  useFlip(board, layout);

  useEffect(() => () => stopDrag.current?.(), []);
  useEffect(() => {
    if (lifted) board.current?.querySelector<HTMLElement>(`[data-card="${lifted.id}"]`)?.focus();
  }, [lifted, layout]);

  /** Enregistre un déplacement terminé, avec de quoi l'annuler. */
  const commit = (id: string, next: Problem[], before: Problem[]) => {
    const from = before.find((p) => p.id === id);
    const to = next.find((p) => p.id === id);
    if (!from || !to || next === before) return;
    const moved = from.stage !== to.stage;
    update((s) => {
      const placed = { ...s, problems: next };
      return moved ? logged(placed, "etape", `« ${to.title} » passe à l'étape ${stageNames[to.stage]}.`, id) : placed;
    });
    if (moved) {
      // Annuler ne remet que cette carte : le reste a pu changer entre-temps.
      toast(`${to.title} : ${stageNames[to.stage]}`, () =>
        update((s) => {
          const back = s.problems.map((p) => (p.id === id ? { ...p, stage: from.stage, position: from.position } : p));
          back.sort((a, b) => a.position - b.position);
          return logged({ ...s, problems: back }, "etape", `« ${from.title} » revient à l'étape ${stageNames[from.stage]}.`, id);
        }),
      );
    }
  };

  const startDrag = (e: ReactPointerEvent<HTMLElement>, id: string) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button, a, .a-pop")) return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const start = { x: e.clientX, y: e.clientY };
    const offset = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    const touch = e.pointerType === "touch";
    const before = state.problems;
    let next = before;
    let active = false;
    dragged.current = false;

    const block = (ev: TouchEvent) => ev.preventDefault();
    const activate = (x: number, y: number) => {
      active = true;
      dragged.current = true;
      addEventListener("touchmove", block, { passive: false });
      setDrag({ id, x: x - offset.x, y: y - offset.y, width: rect.width });
    };
    // Au doigt, un appui long prend la carte ; un glissement normal fait défiler.
    const hold = touch ? setTimeout(() => activate(start.x, start.y), 260) : undefined;

    const move = (ev: PointerEvent) => {
      const far = Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 6;
      if (!active) {
        if (touch) {
          if (far) end(false);
          return;
        }
        if (!far) return;
        activate(ev.clientX, ev.clientY);
      }
      setDrag({ id, x: ev.clientX - offset.x, y: ev.clientY - offset.y, width: rect.width });
      const col = document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>("[data-stage]");
      if (!col) return;
      const cards = [...col.querySelectorAll<HTMLElement>("[data-card]")].filter((c) => c.dataset.card !== id);
      const after = cards.find((c) => {
        const r = c.getBoundingClientRect();
        return ev.clientY < r.top + r.height / 2;
      });
      const stage = col.dataset.stage as Stage;
      const item = next.find((p) => p.id === id);
      const candidate = moveProblem(next, id, stage, after?.dataset.card ?? "");
      if (item?.stage !== stage || candidate.some((p, i) => p.id !== next[i].id)) {
        next = candidate;
        setPreview(next);
      }
    };
    const end = (keep: boolean) => {
      clearTimeout(hold);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", cancel);
      removeEventListener("keydown", escape);
      removeEventListener("touchmove", block);
      stopDrag.current = undefined;
      setDrag(null);
      setPreview(null);
      if (keep && active) commit(id, next, before);
    };
    const up = () => end(true);
    const cancel = () => end(false);
    const escape = (ev: globalThis.KeyboardEvent) => ev.key === "Escape" && end(false);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", cancel);
    addEventListener("keydown", escape);
    stopDrag.current = () => end(false);
  };

  const keys = (e: KeyboardEvent<HTMLElement>, p: Problem) => {
    if (e.target !== e.currentTarget) return;
    if (!lifted) {
      if (e.key === "Enter") setExpanded(expanded === p.id ? "" : p.id);
      else if (e.key === " ") {
        setLifted({ id: p.id, before: state.problems });
        setPreview(state.problems);
        setSort("manuel");
        setAnnounce(`${p.title} saisie. Flèches pour déplacer, Espace pour poser, Échap pour annuler.`);
      } else return;
      return e.preventDefault();
    }
    const list = column(p.stage);
    const i = list.findIndex((x) => x.id === p.id);
    const s = STAGES.indexOf(p.stage);
    let next: Problem[] | null = null;
    if (e.key === "ArrowUp" && i > 0) next = moveProblem(problems, p.id, p.stage, list[i - 1].id);
    if (e.key === "ArrowDown" && i < list.length - 1) next = moveProblem(problems, p.id, p.stage, list[i + 2]?.id);
    if (e.key === "ArrowLeft" && s > 0) next = moveProblem(problems, p.id, STAGES[s - 1]);
    if (e.key === "ArrowRight" && s < STAGES.length - 1) next = moveProblem(problems, p.id, STAGES[s + 1]);
    if (next) {
      setPreview(next);
      const to = next.find((x) => x.id === p.id)!;
      setAnnounce(`${p.title} : ${stageNames[to.stage]}.`);
    } else if (e.key === " " || e.key === "Enter") {
      commit(p.id, problems, lifted.before);
      setLifted(null);
      setPreview(null);
      setAnnounce(`${p.title} posée.`);
    } else if (e.key === "Escape") {
      setLifted(null);
      setPreview(null);
      setAnnounce("Déplacement annulé.");
    } else if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
  };

  const vote = (id: string) =>
    update((s) => ({ ...s, problems: s.problems.map((p) => (p.id === id ? { ...p, votes: p.votes + 1 } : p)) }));

  const card = (p: Problem, i: number) => {
    const isOpen = expanded === p.id;
    const due = p.stage === "ligne" ? "later" : dueState(p.due);
    return (
      <article
        key={p.id}
        className={`a-card${entering ? " a-deal" : ""}`}
        style={at(i)}
        data-card={p.id}
        data-flip={p.id}
        data-open={isOpen || undefined}
        data-done={p.stage === "ligne" || undefined}
        data-held={drag?.id === p.id || undefined}
        data-lifted={lifted?.id === p.id || undefined}
        tabIndex={0}
        aria-describedby="a-board-help"
        onPointerDown={(e) => startDrag(e, p.id)}
        onKeyDown={(e) => keys(e, p)}
        onClick={(e) => {
          if (dragged.current || (e.target as HTMLElement).closest("button, a, .a-pop")) return;
          setExpanded(isOpen ? "" : p.id);
        }}
      >
        <header>
          <h3>{p.title}</h3>
          <Popover label={`Actions : ${p.title}`} className="a-iconbtn a-iconbtn--sm" trigger={<Icon name="more" size={16} />}>
            {(close) => (
              <div className="a-menu">
                <button type="button" onClick={() => (close(), open({ type: "problem", id: p.id }))}>
                  Ouvrir la fiche
                </button>
                <button type="button" onClick={() => (close(), vote(p.id), toast("Un avis ajouté."))}>
                  Ajouter un avis
                </button>
                <hr />
                {STAGES.filter((s) => s !== p.stage).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => (close(), commit(p.id, moveProblem(state.problems, p.id, s), state.problems))}
                  >
                    Vers : {stageNames[s]}
                  </button>
                ))}
              </div>
            )}
          </Popover>
        </header>
        <p>{p.details}</p>
        <div className="a-card__more" inert={!isOpen}>
          <div>
            <p>
              <Icon name="place" size={14} /> {p.place || "Lieu à préciser"} · {p.sector}
            </p>
            <p className="a-card__owner">
              <Avatar id={p.owner} size="sm" />
              <span>
                <small>Suivi par</small>
                {member(p.owner).name}
              </span>
            </p>
            <button type="button" className="a-btn a-btn--quiet a-btn--sm" onClick={() => open({ type: "problem", id: p.id })}>
              Ouvrir la fiche <Icon name="arrow" size={14} />
            </button>
          </div>
        </div>
        <footer>
          <span className={`a-meta a-meta--${due}`}>
            <Icon name={due === "late" ? "flag" : "calendar"} size={14} />
            {p.due ? formatDay(p.due) : "Sans échéance"}
          </span>
          <strong>{p.votes} avis</strong>
          <span className="a-card__count">
            <Icon name="note" size={14} /> {state.comments.filter((c) => c.problemId === p.id).length}
            <span className="a-sr"> notes</span>
          </span>
        </footer>
      </article>
    );
  };

  const held = drag && problems.find((p) => p.id === drag.id);
  const online = state.problems.filter((p) => p.stage === "ligne").length;
  const openTasks = state.tasks.filter((t) => !t.doneAt).length;
  const votes = state.problems.reduce((n, p) => n + p.votes, 0);

  return (
    <>
      <TopActions>
        <Popover
          label="Trier"
          className="a-tbtn"
          trigger={
            <>
              <Icon name="sort" /> <span>Trier</span>
            </>
          }
        >
          {(close) => (
            <div className="a-menu" role="menu">
              {(Object.keys(SORTS) as Sort[]).map((k) => (
                <button key={k} type="button" role="menuitemradio" aria-checked={sort === k} onClick={() => (setSort(k), close())}>
                  {SORTS[k]}
                </button>
              ))}
            </div>
          )}
        </Popover>
        <Popover
          label="Filtrer"
          className="a-tbtn"
          trigger={
            <>
              <Icon name="filter" /> <span>Filtres</span>
              {(sector || dueOnly) && <b>{Number(!!sector) + Number(dueOnly)}</b>}
            </>
          }
        >
          {() => (
            <div className="a-filters">
              <p>Secteur</p>
              <div className="a-chips">
                {["", ...sectors].map((s) => (
                  <button key={s} type="button" aria-pressed={sector === s} onClick={() => setSector(s)}>
                    {s || "Tous"}
                  </button>
                ))}
              </div>
              <label className="a-check">
                <input type="checkbox" checked={dueOnly} onChange={(e) => setDueOnly(e.target.checked)} />
                Avec échéance seulement
              </label>
            </div>
          )}
        </Popover>
        <button type="button" className="a-tbtn" aria-pressed={mine} onClick={() => setMine(!mine)}>
          <Icon name="user" /> <span>Moi</span>
        </button>
        <button type="button" className="a-btn" onClick={() => open({ type: "new-problem" })}>
          <Icon name="plus" size={16} /> <span>Ajouter un problème</span>
        </button>
      </TopActions>

      <h1 className="a-sr" tabIndex={-1}>
        Problèmes
      </h1>
      <div className="a-band a-band--board">
        <div className="a-in" style={at(0)}>
          <WeekBars problems={state.problems} />
        </div>
        <div className="a-in" style={at(1)}>
          <Gauge value={state.problems.length ? online / state.problems.length : 0} />
        </div>
        <button type="button" className="a-figure a-in" style={at(2)} onClick={() => go("taches")}>
          <strong>
            <Count value={openTasks} />
          </strong>
          <span>
            Tâches
            <br />
            en cours
          </span>
          <Icon name="arrow" />
        </button>
        <button type="button" className="a-figure a-in" style={at(3)} onClick={() => go("tableau")}>
          <strong>
            <Count value={votes} />
          </strong>
          <span>
            Avis
            <br />
            recueillis
          </span>
          <Icon name="arrow" />
        </button>
      </div>

      <p id="a-board-help" className="a-sr">
        Entrée affiche les détails. Espace saisit la carte, les flèches la déplacent, Espace la pose, Échap annule.
      </p>
      <p className="a-sr" role="status">
        {announce}
      </p>

      <div className="a-chips a-stagetabs">
        {STAGES.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={current === s}
            onClick={() => {
              setCurrent(s);
              board.current
                ?.querySelector(`[data-stage="${s}"]`)
                ?.scrollIntoView({ inline: "start", block: "nearest", behavior: "smooth" });
            }}
          >
            <i className={`a-dot a-dot--${s}`} />
            {stageNames[s]} <span>{column(s).length}</span>
          </button>
        ))}
      </div>

      <div className="a-board" ref={board}>
        {STAGES.map((s, c) => {
          const list = column(s);
          return (
            <section key={s} data-stage={s} aria-label={stageNames[s]}>
              <header className="a-in" style={at(c + 2)}>
                <h2>{stageNames[s]}</h2>
                <small>{list.reduce((n, p) => n + p.votes, 0)} avis</small>
                <button
                  type="button"
                  className="a-countbtn"
                  aria-label={`Trier par nombre d'avis, ${list.length} problèmes dans ${stageNames[s]}`}
                  onClick={() => setSort(sort === "avis" ? "manuel" : "avis")}
                >
                  {list.length} <Icon name="swap" size={14} />
                </button>
              </header>
              {list.map((p, i) => card(p, i + c))}
              {!list.length && <p className="a-drop">Glissez une carte ici</p>}
            </section>
          );
        })}
      </div>

      {held && (
        <div className="a-ghost" style={{ left: drag.x, top: drag.y, width: drag.width }} aria-hidden="true">
          <article className="a-card">
            <header>
              <h3>{held.title}</h3>
            </header>
            <p>{held.details}</p>
            <footer>
              <strong>{held.votes} avis</strong>
            </footer>
          </article>
        </div>
      )}
    </>
  );
}
