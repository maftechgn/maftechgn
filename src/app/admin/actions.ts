"use server";

import { revalidatePath } from "next/cache";
import { SUPABASE_KEY, SUPABASE_URL, configured } from "@/lib/supabase";

/** Reconstruit les pages publiques après une publication. Réservé aux administrateurs. */
export async function refreshSite(token: string): Promise<boolean> {
  if (!configured) return false;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/me`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${String(token)}` },
    cache: "no-store",
  });
  if (!res.ok || !(await res.json())) return false;
  revalidatePath("/", "layout");
  return true;
}

/** Première étape de la connexion : l'adresse est-elle celle d'un membre ?
 *  La liste reste sur le serveur (ADMIN_EMAILS). Sans liste, la base tranche à l'étape du mot de passe. */
export async function isMemberEmail(email: string): Promise<boolean> {
  const list = (process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map((e) => e.trim()).filter(Boolean);
  await new Promise((done) => setTimeout(done, 400)); // freine les essais à la chaîne
  return !list.length || list.includes(String(email).trim().toLowerCase());
}
