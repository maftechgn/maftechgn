export type Problem = {
  title: string;
  sector: string;
  place: string;
  details: string;
  name: string;
};

export function buildProblemMessage(p: Problem): string {
  const head = [`Problème : ${p.title.trim()}`, `Secteur : ${p.sector}`];
  if (p.place.trim()) head.push(`Lieu : ${p.place.trim()}`);
  return ["Bonjour MAF TECH, voici un problème du quotidien.", head.join("\n"), p.details.trim(), p.name.trim()]
    .filter(Boolean)
    .join("\n\n");
}

export function whatsappUrl(phone: string, text: string): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export function mailtoUrl(email: string, subject: string, body: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Un moyen de répondre : une adresse e-mail, ou un numéro d'au moins 8 chiffres. */
export function isContact(value: string): boolean {
  const v = value.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return true;
  return /^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 8;
}

/** Relit un message préparé par `buildProblemMessage` ; `null` si ce n'en est pas un. */
export function parseProblemMessage(text: string): Problem | null {
  const clean = text.replace(/\r/g, "");
  // [ \t] et non \s : un champ vide ne doit pas avaler la ligne suivante.
  const line = (label: string) => clean.match(new RegExp(`^${label}[ \\t]*:[ \\t]*(.*)$`, "m"))?.[1].trim() ?? "";
  const title = line("Problème");
  if (!title) return null;

  const blocks = clean
    .slice(clean.search(/^Problème[ \t]*:/m))
    .split(/\n{2,}/)
    .slice(1)
    .map((b) => b.trim())
    .filter(Boolean);
  // Le prénom est un dernier bloc court, sur une ligne, après le récit.
  const last = blocks.at(-1) ?? "";
  const name = blocks.length > 1 && last.length <= 60 && !last.includes("\n") ? (blocks.pop() as string) : "";

  return { title, sector: line("Secteur"), place: line("Lieu"), details: blocks.join("\n\n"), name };
}
