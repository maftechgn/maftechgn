"use client";

import { useState, type FormEvent } from "react";
import { products, services, team } from "@/content/site";
import { configured } from "@/lib/supabase";
import { useApi } from "../api";
import { CONTENT_KINDS, type Content, type ContentKind } from "../data";
import { Empty, at } from "../ui";
import { FIELDS, fromForm, problemWith, slugify, titleOf, toText } from "./fields";
import { Head, submitted, useRemove } from "./shared";

/** Le contenu écrit dans le code, pour remplir la base la première fois. */
export function fromCode(): Content[] {
  const item = (kind: ContentKind, slug: string, position: number, data: object): Content => {
    const copy = JSON.parse(JSON.stringify(data));
    delete copy.slug;
    return { id: `${kind}:${slug}`, kind, slug, position, draft: copy, published: copy };
  };
  return [
    ...products.map((p, i) => item("solution", p.slug, i, p)),
    ...services.map((s, i) => item("service", slugify(s.name), i, s)),
    ...team.map((m, i) => item("member", m.slug, i, m)),
  ];
}

export function SiteContent() {
  const { state, update, toast } = useApi();
  const [kind, setKind] = useState<ContentKind>("solution");
  const [selected, setSelected] = useState("");
  const items = state.content.filter((c) => c.kind === kind);
  const item = items.find((c) => c.id === selected);

  const online = usePublishSite();

  const trashed = (id: string) => state.trash.some((t) => t.key === "content" && t.item.id === id);

  const add = submitted("title", (get) => {
    const slug = slugify(get("title"));
    if (!slug || items.some((c) => c.slug === slug)) return toast("Ce nom existe déjà.");
    const title = get("title");
    const [first, ...rest] = title.split(" ");
    const draft = fromForm(kind, kind === "member" ? { first, last: rest.join(" "), letter: first[0].toUpperCase() } : { name: title });
    const id = `${kind}:${slug}`;
    if (trashed(id)) return toast("Ce nom est dans la corbeille : restaurez-le.");
    update((s) => ({ ...s, content: [...s.content, { id, kind, slug, position: items.length, draft, published: null }] }));
    setSelected(id);
  });

  const move = (i: number, by: number) => {
    const order = [...items];
    const [moved] = order.splice(i, 1);
    order.splice(i + by, 0, moved);
    const rank = new Map(order.map((c, n) => [c.id, n]));
    update((s) => ({
      ...s,
      content: s.content.map((c) => (rank.has(c.id) ? { ...c, position: rank.get(c.id)! } : c)).sort((a, b) => a.position - b.position),
    }));
    setTimeout(online);
  };

  return (
    <>
      <Head title="Site public" eyebrow="Contenu">
        Modifiez le brouillon, puis publiez. Les visiteurs ne voient que ce qui est publié.
      </Head>
      <div className="a-page">
        <div className="a-chips">
          {(Object.keys(CONTENT_KINDS) as ContentKind[]).map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => (setKind(k), setSelected(""))}>
              {CONTENT_KINDS[k]} <span>{state.content.filter((c) => c.kind === k).length}</span>
            </button>
          ))}
        </div>

        {!state.content.length ? (
          <Empty title="Le contenu du site est encore dans le code.">
            <button
              type="button"
              className="a-btn"
              onClick={() => {
                update((s) => ({ ...s, content: fromCode().filter((c) => !trashed(c.id)) }));
                setTimeout(online);
              }}
            >
              Importer le contenu actuel du site
            </button>
          </Empty>
        ) : (
          <>
            <section className="a-panel a-in" style={at(3)}>
              <ul className="a-items">
                {items.map((c, i) => (
                  <li key={c.id} className="a-item">
                    <button type="button" className="a-item__main a-link" aria-current={c.id === selected || undefined} onClick={() => setSelected(c.id)}>
                      {titleOf(c.kind, c.draft) || c.slug}
                    </button>
                    <span className="a-tag">{status(c)}</span>
                    <button type="button" className="a-btn a-btn--ghost a-btn--sm" disabled={!i} onClick={() => move(i, -1)}>
                      Monter
                    </button>
                    <button type="button" className="a-btn a-btn--ghost a-btn--sm" disabled={i === items.length - 1} onClick={() => move(i, 1)}>
                      Descendre
                    </button>
                  </li>
                ))}
              </ul>
              <form className="a-inline" onSubmit={add}>
                <label className="a-field a-field--wide">
                  Ajouter ({CONTENT_KINDS[kind].toLowerCase()})
                  <input className="a-input" name="title" maxLength={80} placeholder="Nom" />
                </label>
                <button type="submit" className="a-btn a-btn--ghost">
                  Créer un brouillon
                </button>
              </form>
            </section>
            {item && <Editor key={item.id} item={item} online={online} close={() => setSelected("")} />}
          </>
        )}
      </div>
    </>
  );
}

const status = (c: Content) =>
  !c.published ? "Non publié" : JSON.stringify(sortKeys(c.draft)) === JSON.stringify(sortKeys(c.published)) ? "En ligne" : "Modifications non publiées";

const sortKeys = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(sortKeys)
    : v && typeof v === "object"
      ? Object.fromEntries(Object.entries(v).sort().map(([k, x]) => [k, sortKeys(x)]))
      : v;

export function usePublishSite() {
  const { publish, toast } = useApi();
  return async () => {
    if (!configured) return toast("Démonstration : le site public ne change pas.");
    toast((await publish()) ? "Site public mis à jour." : "Enregistré, mais le site sera à jour dans quelques minutes.");
  };
}

/** `own` : un membre modifie sa propre fiche, sans pouvoir la retirer du site. */
export function Editor({ item, online, close, own }: { item: Content; online: () => void; close?: () => void; own?: boolean }) {
  const { update, toast } = useApi();
  const remove = useRemove();
  const fields = FIELDS[item.kind];
  const [texts, setTexts] = useState(() => Object.fromEntries(fields.map((f) => [f.name, toText(item.draft, f)])));
  const [error, setError] = useState("");

  const set = (change: Partial<Content>) =>
    update((s) => ({ ...s, content: s.content.map((c) => (c.id === item.id ? { ...c, ...change } : c)) }));

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const draft = fromForm(item.kind, texts);
    const goOnline = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "publish";
    const problem = goOnline ? problemWith(item.kind, draft) : "";
    setError(problem);
    if (problem) return;
    if (!goOnline) {
      set({ draft });
      return toast("Brouillon enregistré.");
    }
    set({ draft, published: draft });
    setTimeout(online);
  };

  return (
    <form className="a-panel" onSubmit={save} noValidate>
      <header>
        <h2>{titleOf(item.kind, item.draft) || item.slug}</h2>
      </header>
      {fields.map((f) => (
        <label key={f.name} className="a-field">
          {f.label}
          {f.type ? (
            <textarea className="a-input" rows={f.type === "long" ? 3 : 5} value={texts[f.name]} onChange={(e) => setTexts({ ...texts, [f.name]: e.target.value })} />
          ) : (
            <input className="a-input" value={texts[f.name]} onChange={(e) => setTexts({ ...texts, [f.name]: e.target.value })} />
          )}
          {f.hint && <small className="a-muted">{f.hint}</small>}
        </label>
      ))}
      {error && (
        <p className="a-error" role="alert">
          {error}
        </p>
      )}
      <div className="a-inline">
        <button type="submit" value="publish" className="a-btn">
          Publier
        </button>
        <button type="submit" value="draft" className="a-btn a-btn--ghost">
          Enregistrer le brouillon
        </button>
        {item.published && !own && (
          <button
            type="button"
            className="a-btn a-btn--ghost"
            onClick={() => {
              set({ published: null });
              setTimeout(online);
            }}
          >
            Retirer du site
          </button>
        )}
        {!item.published && !own && (
          <button
            type="button"
            className="a-btn a-btn--ghost a-btn--warn"
            onClick={() => {
              remove("content", item.id, "Brouillon mis à la corbeille.");
              close?.();
            }}
          >
            Supprimer
          </button>
        )}
      </div>
    </form>
  );
}
