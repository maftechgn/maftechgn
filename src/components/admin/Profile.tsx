"use client";

// « Mon profil » : ses informations dans l'équipe, son mot de passe et sa page sur le site.
import { useState, type FormEvent } from "react";
import { configured } from "@/lib/supabase";
import { useApi } from "./api";
import { MEMBERS } from "./data";
import { Editor, fromCode, usePublishSite } from "./modules/SiteContent";
import { Avatar } from "./ui";

const initialsOf = (name: string) => {
  const words = name.split(/\s+/);
  return (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase();
};

export function Profile() {
  const { state, update, toast, signOut } = useApi();
  const online = usePublishSite();
  const me = MEMBERS.find((m) => m.id === state.settings.me);
  if (!me) return null;
  const members = state.content.filter((c) => c.kind === "member");
  const page = members.find((c) => c.slug === me.id || c.slug.startsWith(`${me.id}-`));

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const [name, first, role] = ["name", "first", "role"].map((k) => String(data.get(k) ?? "").trim());
    if (!name || !first) return toast("Le nom et le prénom sont nécessaires.");
    update((s) => ({
      ...s,
      members: s.members.map((m) => (m.id === me.id ? { ...m, name, first, role, initials: initialsOf(name) } : m)),
    }));
    toast("Profil enregistré.");
  };

  return (
    <>
      <div className="a-row">
        <Avatar id={me.id} size="lg" />
        <strong>{me.name}</strong>
      </div>
      <form key={me.id} className="a-profileform" onSubmit={save}>
        <h3>Dans l'équipe</h3>
        <label className="a-field">
          Nom complet
          <input className="a-input" name="name" defaultValue={me.name} maxLength={80} />
        </label>
        <label className="a-field">
          Prénom affiché
          <input className="a-input" name="first" defaultValue={me.first} maxLength={40} />
        </label>
        <label className="a-field">
          Rôle
          <input className="a-input" name="role" defaultValue={me.role} maxLength={80} />
        </label>
        <button type="submit" className="a-btn">
          Enregistrer
        </button>
      </form>

      <h3>Ma page sur le site</h3>
      {page ? (
        <Editor key={page.id} item={page} online={online} own />
      ) : state.content.length ? (
        <p className="a-muted">Aucune page à votre nom. Créez-la dans « Site public », rubrique « Profils publics ».</p>
      ) : (
        <button
          type="button"
          className="a-btn a-btn--ghost"
          onClick={() => {
            update((s) => ({ ...s, content: fromCode() }));
            setTimeout(online);
          }}
        >
          Importer le contenu actuel du site pour la modifier
        </button>
      )}

      {configured && (
        <>
          <Password />
          <button type="button" className="a-btn a-btn--ghost" onClick={signOut}>
            Se déconnecter
          </button>
        </>
      )}
    </>
  );
}

function Password() {
  const { changePassword, toast } = useApi();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const [current, next, again] = ["current", "next", "again"].map((k) => String(data.get(k) ?? ""));
    if (next.length < 10) return setError("Le nouveau mot de passe doit compter au moins 10 caractères.");
    if (next !== again) return setError("Les deux nouveaux mots de passe sont différents.");
    setBusy(true);
    const message = await changePassword(current, next);
    setBusy(false);
    setError(message);
    if (message) return;
    form.reset();
    toast("Mot de passe changé.");
  };

  return (
    <form className="a-profileform" onSubmit={save} noValidate>
      <h3>Mot de passe</h3>
      <p className="a-muted">Si vous utilisez encore le mot de passe par défaut, remplacez-le : il est commun aux trois comptes.</p>
      <label className="a-field">
        Mot de passe actuel
        <input className="a-input" type="password" name="current" autoComplete="current-password" />
      </label>
      <label className="a-field">
        Nouveau mot de passe
        <input className="a-input" type="password" name="next" autoComplete="new-password" />
      </label>
      <label className="a-field">
        Confirmer le nouveau
        <input className="a-input" type="password" name="again" autoComplete="new-password" />
      </label>
      {error && (
        <p className="a-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="a-btn a-btn--ghost" disabled={busy}>
        Changer le mot de passe
      </button>
    </form>
  );
}
