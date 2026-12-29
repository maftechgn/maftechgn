"use client";

import Link from "next/link";

/** Panne d'une page : un message sobre, jamais le détail technique. */
export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="wrap page-head">
      <p className="label">Erreur</p>
      <h1 className="display-l">Quelque chose n'a pas marché</h1>
      <p className="muted">Réessayez dans un instant.</p>
      <div className="actions" style={{ marginTop: 32 }}>
        <button type="button" className="action" onClick={reset}>
          Réessayer
        </button>
        <Link href="/" className="action">
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}
