// Limiteur en mémoire : propre à chaque instance du serveur, il freine les rafales.
// La limite qui fait foi reste celle de Supabase sur la connexion.
const hits = new Map<string, number[]>();

export function tooMany(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return true;
  }
  if (hits.size > 5000) hits.clear(); // borne la mémoire
  hits.set(key, [...recent, now]);
  return false;
}
