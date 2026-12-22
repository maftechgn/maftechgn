// Contenu public : ce qui est publié dans l'administration, sinon ce qui est écrit dans content/site.ts.
import { products, services, team, type Member, type Product } from "@/content/site";
import { SUPABASE_KEY, SUPABASE_URL, configured } from "./supabase";

export type Service = (typeof services)[number];
type Row = { kind: string; slug: string; published: Record<string, unknown> };

const list = (v: unknown) => (Array.isArray(v) ? v : []);

/** Range les lignes publiées, en complétant les listes absentes pour que les pages ne cassent pas. */
export function shape(rows: Row[]) {
  const of = (kind: string) => rows.filter((r) => r.kind === kind);
  return {
    products: of("solution").map((r) => ({ ...r.published, slug: r.slug, features: list(r.published.features) }) as Product),
    services: of("service").map((r) => ({ ...r.published, tools: list(r.published.tools), done: list(r.published.done) }) as Service),
    team: of("member").map((r) => ({ ...r.published, slug: r.slug }) as Member),
  };
}

export async function getContent(): Promise<{ products: Product[]; services: Service[]; team: Member[] }> {
  const fallback = { products, services, team };
  if (!configured) return fallback;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/content?select=kind,slug,published&order=position`, {
      headers: { apikey: SUPABASE_KEY },
      next: { revalidate: 300 },
    });
    if (!res.ok) return fallback;
    const rows = (await res.json()) as Row[];
    // Base encore vide : le contenu n'a pas été importé.
    return rows.length ? shape(rows) : fallback;
  } catch {
    return fallback;
  }
}
