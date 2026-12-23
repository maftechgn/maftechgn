"use client";

// Messages reçus par le formulaire de contact.
import { useApi } from "../api";
import { formatDay, stamp, type Message } from "../data";
import { Empty, Icon, at } from "../ui";
import { Head, RemoveButton, useRemove } from "./shared";

/** Lien pour répondre : e-mail, ou WhatsApp si c'est un numéro. */
function reply(contact: string) {
  if (/^\S+@\S+\.\S+$/.test(contact)) return `mailto:${contact}`;
  const digits = contact.replace(/\D/g, "");
  if (digits.length < 8) return "";
  return `https://wa.me/${digits.length === 9 ? `224${digits}` : digits}`;
}

export function Messages() {
  const { state, update } = useApi();
  const remove = useRemove();
  const sorted = [...state.messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const groups: [string, Message[]][] = [
    ["À traiter", sorted.filter((m) => !m.doneAt)],
    ["Traités", sorted.filter((m) => m.doneAt)],
  ];

  const toggle = (id: string) =>
    update((s) => ({ ...s, messages: s.messages.map((m) => (m.id === id ? { ...m, doneAt: m.doneAt ? "" : stamp() } : m)) }));

  return (
    <>
      <Head title="Messages" eyebrow="Formulaire de contact">
        Ce que les visiteurs vous écrivent. Cochez un message une fois la réponse envoyée.
      </Head>
      <div className="a-page">
        {groups.map(
          ([label, messages], i) =>
            messages.length > 0 && (
              <section key={label} className="a-panel a-in" style={at(i + 3)}>
                <header>
                  <h2>{label}</h2>
                  <small>{messages.length}</small>
                </header>
                <ul className="a-items">
                  {messages.map((m) => {
                    const href = reply(m.contact);
                    return (
                      <li key={m.id} className="a-item" data-done={!!m.doneAt || undefined}>
                        <button type="button" className="a-tick" role="checkbox" aria-checked={!!m.doneAt} aria-label={`Traité : ${m.name || m.contact}`} onClick={() => toggle(m.id)}>
                          <Icon name="check" size={12} />
                        </button>
                        <span className="a-item__main">
                          <strong>{m.name || "Sans nom"}</strong>
                          <span className="a-message">{m.body}</span>
                        </span>
                        {href ? (
                          <a className="a-link" href={href} target="_blank" rel="noreferrer">
                            {m.contact}
                          </a>
                        ) : (
                          <span>{m.contact}</span>
                        )}
                        <span className="a-meta">{formatDay(m.createdAt.slice(0, 10))}</span>
                        <RemoveButton label="Supprimer le message" onClick={() => remove("messages", m.id, "Message mis à la corbeille.")} />
                      </li>
                    );
                  })}
                </ul>
              </section>
            ),
        )}
        {!state.messages.length && <Empty title="Aucun message.">Les messages de la page Contact arriveront ici.</Empty>}
      </div>
    </>
  );
}
