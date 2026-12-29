"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { tooMany } from "@/lib/limit";
import { SUPABASE_KEY, SUPABASE_URL, configured } from "@/lib/supabase";

/** Reconstruit les pages publiques après une publication. Réservé aux administrateurs. */
export async function refreshSite(token: string): Promise<boolean> {
  if (!configured || typeof token !== "string" || !token || token.length > 4096) return false;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/me`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok || !(await res.json())) return false;
  revalidatePath("/", "layout");
  return true;
}

/** Première étape de la connexion : l'adresse est-elle celle d'un membre ?
 *  La liste reste sur le serveur (ADMIN_EMAILS). Sans liste, la base tranche à l'étape du mot de passe. */
export async function isMemberEmail(email: string): Promise<"member" | "unknown" | "wait"> {
  const from = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (tooMany(`email:${from}`, 10, 10 * 60_000)) return "wait";
  const list = (process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map((e) => e.trim()).filter(Boolean);
  await new Promise((done) => setTimeout(done, 400)); // freine les essais à la chaîne
  const address = String(email).slice(0, 254).trim().toLowerCase();
  return !list.length || list.includes(address) ? "member" : "unknown";
}
