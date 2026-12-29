// Durée de vie d'une session d'administration. La base applique les mêmes limites (migration 0004).
export const IDLE_MS = 10 * 60_000;
export const MAX_MS = 12 * 60 * 60_000;

/** Instant de la connexion, lu dans le jeton (champ `amr`) ; 0 s'il est illisible. */
export function signedInAt(token: string): number {
  try {
    const body = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    const times = (body.amr ?? []).map((a: { timestamp?: number }) => a.timestamp ?? 0);
    return times.length ? Math.min(...times) * 1000 : 0;
  } catch {
    return 0;
  }
}

/** La session est-elle à fermer ? `lastSeen` à 0 : aucune activité connue, on compte depuis la connexion. */
export function expired(token: string, lastSeen: number, now: number): boolean {
  const start = signedInAt(token);
  if (start && now - start >= MAX_MS) return true;
  const last = lastSeen || start;
  return last > 0 && now - last >= IDLE_MS;
}
