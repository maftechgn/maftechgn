"use client";

import { useState } from "react";
import { TopActions, useApi } from "./api";
import { MEMBERS, STAGES, day, dueState, formatDay, monthCounts, toggleTask, weekCounts } from "./data";
import { Feed } from "./Activity";
import { Avatar, Count, Empty, Icon, Meter, at, useEntering } from "./ui";

function AreaChart({ points }: { points: { label: string; value: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const w = 640;
  const h = 220;
  const max = Math.max(4, ...points.map((p) => p.value));
  const xy = points.map((p, i) => ({ x: (i / (points.length - 1)) * w, y: h - 8 - (p.value / max) * (h - 24) }));
  const line = xy
    .map((p, i) => {
      if (!i) return `M${p.x},${p.y}`;
      const prev = xy[i - 1];
      const mid = (prev.x + p.x) / 2;
      return `C${mid},${prev.y} ${mid},${p.y} ${p.x},${p.y}`;
    })
    .join(" ");
  const active = hover ?? points.length - 1;

  return (
    <div className="a-area">
      <div className="a-area__axis" aria-hidden="true">
        <span>{max}</span>
        <span>{Math.round(max / 2)}</span>
        <span>0</span>
      </div>
      <div
        className="a-area__plot"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setHover(Math.round(((e.clientX - r.left) / r.width) * (points.length - 1)));
        }}
        onPointerLeave={() => setHover(null)}
      >
        <svg
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={points.map((p) => `${p.label} : ${p.value}`).join(", ")}
        >
          <defs>
            <linearGradient id="a-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--a-accent)" stopOpacity=".28" />
              <stop offset="1" stopColor="var(--a-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path className="a-area__fill" d={`${line} L${w},${h} L0,${h}Z`} fill="url(#a-fill)" />
          <path className="a-area__line" d={line} pathLength={1} />
        </svg>
        <i className="a-area__dot" style={{ left: `${(xy[active].x / w) * 100}%`, top: `${(xy[active].y / h) * 100}%` }} />
        {hover !== null && (
          <span className="a-area__tip" style={{ left: `${(xy[active].x / w) * 100}%`, top: `${(xy[active].y / h) * 100}%` }}>
            {points[active].label} : <strong>{points[active].value}</strong>
          </span>
        )}
      </div>
      <div className="a-area__labels" aria-hidden="true">
        {points.map((p, i) => (
          <span key={i}>{p.label}</span>
        ))}
      </div>
    </div>
  );
}

export function Dashboard() {
  const { state, update, open, go, toast } = useApi();
  const [months, setMonths] = useState(12);
  const entering = useEntering();
  const { problems, tasks, settings } = state;
  const me = MEMBERS.find((m) => m.id === settings.me) ?? MEMBERS[0];

  const today = day();
  const openTasks = tasks.filter((t) => !t.doneAt);
  const dueToday = openTasks.filter((t) => t.due === today).length;
  const late = openTasks.filter((t) => dueState(t.due) === "late").length;
  const online = problems.filter((p) => p.stage === "ligne").length;
  const votes = problems.reduce((n, p) => n + p.votes, 0);
  const week = weekCounts(problems);
  const thisWeek = week.reduce((n, d) => n + d.current, 0);
  const lastWeek = week.reduce((n, d) => n + d.previous, 0);
  const points = monthCounts(problems, months);
  const hour = new Date().getHours();

  const kpis = [
    {
      icon: "board" as const,
      label: "Problèmes ouverts",
      value: problems.length - online,
      suffix: "",
      note: `${thisWeek} reçus cette semaine, ${lastWeek} la semaine passée`,
    },
    {
      icon: "check" as const,
      label: "Mis en ligne",
      value: online,
      suffix: "",
      note: `sur ${problems.length} problèmes reçus`,
      meter: problems.length ? online / problems.length : 0,
    },
    {
      icon: "flag" as const,
      label: "Tâches en retard",
      value: late,
      suffix: "",
      note: `sur ${openTasks.length} tâches en cours`,
    },
    {
      icon: "user" as const,
      label: "Avis par problème",
      value: problems.length ? Math.round(votes / problems.length) : 0,
      suffix: "",
      note: `${votes} avis au total`,
    },
  ];

  return (
    <>
      <TopActions>
        <button type="button" className="a-tbtn" onClick={() => go("reglages/donnees")}>
          <Icon name="download" /> <span>Exporter</span>
        </button>
        <button type="button" className="a-btn" onClick={() => open({ type: "new-problem" })}>
          <Icon name="plus" size={16} /> <span>Ajouter un problème</span>
        </button>
      </TopActions>

      <div className="a-band">
        <p className="a-eyebrow a-in" style={at(0)}>
          {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
        </p>
        <h1 tabIndex={-1} className="a-hello">
          {[`${hour < 18 ? "Bonjour" : "Bonsoir"},`, me.first].map((word, i) => (
            <span key={word} style={at(i)}>
              {word}{" "}
            </span>
          ))}
        </h1>
        <p className="a-in" style={at(3)}>
          <b>{dueToday}</b> tâches pour aujourd'hui · <b>{late}</b> en retard · <b>{thisWeek}</b> problèmes reçus cette
          semaine
        </p>
        <div className="a-kpis">
          {kpis.map((k, i) => (
            <div key={k.label} className="a-kpi a-in" style={at(i + 4)}>
              <p>
                <Icon name={k.icon} size={15} /> {k.label}
              </p>
              <strong>
                <Count value={k.value} suffix={k.suffix} />
              </strong>
              <small>{k.note}</small>
              {k.meter !== undefined && <Meter value={k.meter} i={i} />}
            </div>
          ))}
        </div>
      </div>

      <div className="a-grid">
        <section className="a-panel a-panel--wide a-in" style={at(6)}>
          <header>
            <div>
              <h2>Problèmes reçus</h2>
              <p>
                <strong>
                  <Count value={points.reduce((n, p) => n + p.value, 0)} />
                </strong>{" "}
                sur les {months} derniers mois
              </p>
            </div>
            <div className="a-seg">
              {[6, 12].map((m) => (
                <button key={m} type="button" aria-pressed={months === m} onClick={() => setMonths(m)}>
                  {m} mois
                </button>
              ))}
            </div>
          </header>
          <AreaChart key={months} points={points} />
        </section>

        <section className="a-panel a-in" style={at(7)}>
          <header>
            <h2>Par étape</h2>
            <small>{problems.length} problèmes</small>
          </header>
          <ul className="a-stages">
            {STAGES.map((s, i) => {
              const count = problems.filter((p) => p.stage === s).length;
              return (
                <li key={s}>
                  <span>
                    <i className={`a-dot a-dot--${s}`} />
                    {settings.stageNames[s]}
                  </span>
                  <strong>{count}</strong>
                  <Meter value={problems.length ? count / problems.length : 0} tone={s} i={i} />
                </li>
              );
            })}
          </ul>
        </section>

        <section className="a-panel a-in" style={at(8)}>
          <header>
            <h2>Avancement des projets</h2>
            <button type="button" className="a-link" onClick={() => go("projets")}>
              Tout voir
            </button>
          </header>
          <ul className="a-stages">
            {state.projects
              .filter((p) => p.status !== "termine")
              .map((p, i) => {
                const own = tasks.filter((t) => t.project === p.id);
                const done = own.filter((t) => t.doneAt).length;
                return (
                  <li key={p.id}>
                    <span>{p.name}</span>
                    <strong>
                      {done}/{own.length}
                    </strong>
                    <Meter value={own.length ? done / own.length : 0} i={i} />
                  </li>
                );
              })}
          </ul>
        </section>

        <section className="a-panel a-in" style={at(8)}>
          <header>
            <h2>Prochaines échéances</h2>
            <button type="button" className="a-link" onClick={() => go("taches")}>
              Tout voir
            </button>
          </header>
          <ul className="a-mini">
            {openTasks
              .filter((t) => t.due)
              .sort((a, b) => a.due.localeCompare(b.due))
              .slice(0, 5)
              .map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    className="a-tick"
                    aria-label={`Terminer : ${t.title}`}
                    onClick={() => {
                      update((s) => toggleTask(s, t.id));
                      toast("Tâche terminée.", () => update((s) => toggleTask(s, t.id)));
                    }}
                  >
                    <Icon name="check" size={12} />
                  </button>
                  <span>{t.title}</span>
                  <span className={`a-meta a-meta--${dueState(t.due)}`}>{formatDay(t.due)}</span>
                </li>
              ))}
          </ul>
          {!openTasks.length && <Empty title="Aucune tâche en cours." />}
        </section>

        <section className="a-panel a-in" style={at(9)}>
          <header>
            <h2>Activité récente</h2>
            <button type="button" className="a-link" onClick={() => go("activite")}>
              Tout voir
            </button>
          </header>
          <Feed items={state.activity.slice(0, 4)} entering={entering} />
        </section>

        <section className="a-panel a-in" style={at(10)}>
          <header>
            <h2>Charge de l'équipe</h2>
            <small>tâches en cours</small>
          </header>
          <ul className="a-load">
            {MEMBERS.map((m, i) => {
              const n = openTasks.filter((t) => t.assignee === m.id).length;
              return (
                <li key={m.id}>
                  <Avatar id={m.id} size="sm" />
                  <span>{m.name}</span>
                  <strong>{n}</strong>
                  <Meter value={openTasks.length ? n / openTasks.length : 0} i={i} />
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
