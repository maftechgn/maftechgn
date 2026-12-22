"use client";

import type { FormEvent, ReactNode } from "react";
import { useApi } from "../api";
import { MEMBERS, removal } from "../data";
import { Icon, at } from "../ui";

/** En-tête commun aux modules. */
export function Head({ title, eyebrow, children }: { title: string; eyebrow: string; children?: ReactNode }) {
  return (
    <div className="a-band">
      <p className="a-eyebrow a-in" style={at(0)}>
        {eyebrow}
      </p>
      <h1 tabIndex={-1} className="a-in" style={at(1)}>
        {title}
      </h1>
      {children && (
        <p className="a-in" style={at(2)}>
          {children}
        </p>
      )}
    </div>
  );
}

export const MemberOptions = () => (
  <>
    {MEMBERS.map((m) => (
      <option key={m.id} value={m.id}>
        {m.first}
      </option>
    ))}
  </>
);

export function ProjectOptions() {
  const { state } = useApi();
  return (
    <>
      <option value="">Aucun</option>
      {state.projects.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </>
  );
}

/** Formulaire d'ajout : lit les champs, exige `required`, puis vide le formulaire. */
export const submitted = (required: string, add: (get: (name: string) => string) => void) => (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const form = e.currentTarget;
  const data = new FormData(form);
  const get = (name: string) => String(data.get(name) ?? "").trim();
  if (!get(required)) return (form.elements.namedItem(required) as HTMLElement).focus();
  add(get);
  form.reset();
};

type Removable = Parameters<typeof removal>[1];

/** Supprime avec un bouton « Annuler ». */
export function useRemove() {
  const { state, update, toast } = useApi();
  return (key: Removable, id: string, message: string) => {
    const { restore } = removal(state, key, id);
    update((s) => removal(s, key, id).next);
    toast(message, () => update(restore));
  };
}

export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="a-iconbtn a-iconbtn--sm" aria-label={label} title={label} onClick={onClick}>
      <Icon name="close" size={14} />
    </button>
  );
}
