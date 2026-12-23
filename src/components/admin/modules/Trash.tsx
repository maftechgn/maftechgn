"use client";

// Tout ce qui a été supprimé : quoi, par qui, quand, et de quoi le restaurer.
import { useState } from "react";
import { useApi } from "../api";
import { formatDay, member, restored, type TrashKey, type Trashed } from "../data";
import { Avatar, Empty, at } from "../ui";
import { titleOf } from "./fields";
import { usePublishSite } from "./SiteContent";
import { Head } from "./shared";

/** Les votes retirés n'y figurent pas : revoter suffit. */
const LABELS: Record<Exclude<TrashKey, "votes">, string> = {
  projects: "Projet",
  milestones: "Jalon",
  tasks: "Tâche",
  problems: "Problème",
  events: "Activité",
  ideas: "Idée",
  messages: "Message",
  content: "Contenu du site",
};
type Kind = keyof typeof LABELS;

function title({ key, item }: Trashed) {
  if (key === "content") {
    const { kind, draft, slug } = item as unknown as { kind: Parameters<typeof titleOf>[0]; draft: Record<string, unknown>; slug: string };
    return titleOf(kind, draft) || slug;
  }
  if (key === "messages") return `${item.name || item.contact} : ${item.body}`;
  return String(item.title || item.name);
}

export function Trash() {
  const { state, update, toast } = useApi();
  const online = usePublishSite();
  const [kind, setKind] = useState<Kind | "">("");
  const all = state.trash
    .filter((t): t is Trashed & { key: Kind } => t.key !== "votes")
    .sort((a, b) => b.item.deletedAt.localeCompare(a.item.deletedAt));
  const shown = all.filter((t) => !kind || t.key === kind);

  const restore = ({ key, item }: Trashed) => {
    update((s) => restored(s, key, item.id));
    toast("Élément restauré.");
    if (key === "content" && item.published) setTimeout(online);
  };

  return (
    <>
      <Head title="Corbeille" eyebrow="Rien n'est effacé">
        Ce que l'équipe a supprimé, par qui et quand. Restaurez un élément pour le retrouver là où il était.
      </Head>
      <div className="a-page">
        {all.length > 0 && (
          <div className="a-chips a-in" style={at(3)}>
            <button type="button" aria-pressed={!kind} onClick={() => setKind("")}>
              Tout <span>{all.length}</span>
            </button>
            {(Object.keys(LABELS) as Kind[]).map((k) => {
              const count = all.filter((t) => t.key === k).length;
              return (
                (count > 0 || kind === k) && (
                  <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
                    {LABELS[k]} <span>{count}</span>
                  </button>
                )
              );
            })}
          </div>
        )}
        {shown.length > 0 && (
          <section className="a-panel a-in" style={at(4)}>
            <ul className="a-items">
              {shown.map((t) => {
                // Un jalon ne s'affiche que dans son projet : il faut d'abord restaurer celui-ci.
                const orphan = t.key === "milestones" && !state.projects.some((p) => p.id === t.item.project);
                const by = t.item.deletedBy;
                return (
                  <li key={`${t.key}:${t.item.id}`} className="a-item">
                    <span className="a-tag">{LABELS[t.key]}</span>
                    <span className="a-item__main">
                      {title(t)}
                      {orphan && <small className="a-muted"> · restaurez d'abord son projet</small>}
                    </span>
                    <span className="a-tasks__who">
                      <Avatar id={by} size="sm" /> {by ? member(by).first : "Inconnu"}
                    </span>
                    <time className="a-meta" dateTime={t.item.deletedAt}>
                      {formatDay(t.item.deletedAt)} à {t.item.deletedAt.slice(11, 16)}
                    </time>
                    <button type="button" className="a-btn a-btn--ghost a-btn--sm" disabled={orphan} onClick={() => restore(t)}>
                      Restaurer
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        {!all.length && <Empty title="La corbeille est vide.">Ce que vous supprimez arrive ici.</Empty>}
      </div>
    </>
  );
}
