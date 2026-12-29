// Champs du contenu du site. Chaque liste se saisit en texte, une ligne par élément. Testé.
import type { ContentKind } from "../data";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "long" | "lines";
  /** colonnes d'une ligne « a | b » */
  columns?: string[];
  hint?: string;
  /** peut rester vide, et n'est alors pas enregistré */
  optional?: boolean;
};

export const FIELDS: Record<ContentKind, Field[]> = {
  solution: [
    { name: "name", label: "Nom" },
    { name: "status", label: "État annoncé", hint: "Démonstration, adaptation, en service : l'état réel." },
    { name: "summary", label: "Résumé", type: "long" },
    { name: "problem", label: "Le problème", type: "long" },
    { name: "features", label: "Fonctions", type: "lines", hint: "Une fonction par ligne." },
    { name: "note", label: "Où nous en sommes", type: "long" },
    { name: "url", label: "Adresse du site du projet", optional: true, hint: "Commence par https://. Vide : aucun lien sur la page." },
  ],
  service: [
    { name: "name", label: "Nom" },
    { name: "text", label: "Description", type: "long" },
    { name: "tools", label: "Outils", type: "lines", hint: "Un par ligne." },
    { name: "done", label: "Réalisations", type: "lines", columns: ["name", "href"], hint: "Nom | /adresse de la page" },
  ],
  member: [
    { name: "first", label: "Prénom" },
    { name: "last", label: "Nom" },
    { name: "letter", label: "Initiale affichée" },
    { name: "role", label: "Rôle" },
    { name: "intro", label: "Présentation", type: "long" },
    { name: "profile.about", label: "À propos", type: "lines", hint: "Un paragraphe par ligne. Vide : pas de parcours affiché." },
    { name: "profile.skills", label: "Compétences", type: "lines", columns: ["name", "items"], hint: "Web | HTML ; React" },
    { name: "profile.jobs", label: "Parcours", type: "lines", columns: ["title", "place", "period", "text"], hint: "Poste | Lieu | Période | Détail" },
    { name: "profile.education", label: "Formation", type: "lines", columns: ["title", "place", "period"], hint: "Titre | École | Période" },
    { name: "profile.languages", label: "Langues", type: "lines" },
    { name: "profile.portfolio", label: "Adresse du portfolio", hint: "Commence par https://" },
  ],
};

type Data = Record<string, unknown>;

const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);

export function toText(data: Data, field: Field): string {
  const value = field.name.split(".").reduce<unknown>((o, k) => (o as Data | undefined)?.[k], data);
  if (!Array.isArray(value)) return String(value ?? "");
  return value
    .map((item) =>
      field.columns
        ? field.columns.map((c) => (c === "items" ? ((item as Data)[c] as string[]).join(" ; ") : String((item as Data)[c] ?? ""))).join(" | ")
        : String(item),
    )
    .join("\n");
}

function parse(text: string, field: Field): unknown {
  if (field.type !== "lines") return text.trim();
  if (!field.columns) return lines(text);
  return lines(text).map((line) => {
    const cells = line.split("|").map((c) => c.trim());
    return Object.fromEntries(
      field.columns!.map((c, i) => [c, c === "items" ? (cells[i] ?? "").split(";").map((x) => x.trim()).filter(Boolean) : (cells[i] ?? "")]),
    );
  });
}

/** Reconstruit le contenu à partir des champs saisis. */
export function fromForm(kind: ContentKind, texts: Record<string, string>): Data {
  const out: Data = {};
  const profile: Data = {};
  for (const field of FIELDS[kind]) {
    const value = parse(texts[field.name] ?? "", field);
    if (field.optional && !value) continue;
    if (field.name.startsWith("profile.")) profile[field.name.slice(8)] = value;
    else out[field.name] = value;
  }
  const filled = Object.values(profile).some((v) => (Array.isArray(v) ? v.length : v));
  if (filled) out.profile = profile;
  return out;
}

/** Ce qui empêche de publier, ou une chaîne vide. */
export function problemWith(kind: ContentKind, data: Data): string {
  const missing = FIELDS[kind].find((f) => !f.name.startsWith("profile.") && !f.optional && f.type !== "lines" && !data[f.name]);
  if (missing) return `À remplir : ${missing.label}.`;
  if (data.url && !/^https:\/\/[^\s/]+\.[^\s]+$/.test(String(data.url))) return "L'adresse du site doit commencer par https://";
  const profile = data.profile as Data | undefined;
  if (profile?.portfolio && !/^https:\/\//.test(String(profile.portfolio))) return "Le portfolio doit commencer par https://";
  const done = (data.done ?? []) as { href: string }[];
  if (done.some((d) => !/^(\/(?!\/)|https:\/\/)/.test(d.href))) return "Chaque réalisation demande une adresse : /page ou https://…";
  return "";
}

export const slugify = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

export const titleOf = (kind: ContentKind, data: Data) =>
  kind === "member" ? `${data.first ?? ""} ${data.last ?? ""}`.trim() : String(data.name ?? "");
