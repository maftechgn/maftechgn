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
