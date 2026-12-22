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
