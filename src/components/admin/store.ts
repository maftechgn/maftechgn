"use client";

// Charge et enregistre les données de la page : Supabase, ou le navigateur en démonstration.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState } from "react";
import { refreshSite } from "@/app/admin/actions";
import { SUPABASE_KEY, SUPABASE_URL, configured } from "@/lib/supabase";
import { DEFAULT_SETTINGS, emptyState, load, save, setMembers, type Settings, type State } from "./data";
import { TABLES, apply, diff, fromRow, placed, sorted, type Op, type Row } from "./sync";

export type Status = "loading" | "signedout" | "forbidden" | "error" | "unconfigured" | "ready";

const PREFS = "maf-admin:prefs";
let client: SupabaseClient | null = null;
const supabase = () => (client ??= createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { flowType: "pkce" } }));

function readPrefs(): Pick<Settings, "theme" | "density"> {
  try {
    const p = JSON.parse(localStorage.getItem(PREFS) ?? "{}");
    return { theme: p.theme === "dark" ? "dark" : "light", density: p.density === "compact" ? "compact" : "comfortable" };
  } catch {
    return { theme: "light", density: "comfortable" };
  }
}

async function pull(me: string): Promise<State> {
  const results = await Promise.all(
    TABLES.map(async (spec) => {
      // Le journal ne fait que grandir : les 500 lignes les plus récentes suffisent à l'écran.
      const query = supabase().from(spec.table).select("*");
      const { data, error } = await (spec.key === "activity" ? query.order("at", { ascending: false }).limit(500) : query);
      // Tant que la migration des messages n'est pas passée, le reste de l'administration doit marcher.
      if (error && spec.key === "messages" && error.code === "PGRST205") return [spec.key, []] as const;
      if (error) throw error;
      return [spec.key, (data as Row[]).map((row) => fromRow(spec, row))] as const;
    }),
  );
  const { data: row, error } = await supabase().from("settings").select("*").maybeSingle();
  if (error) throw error;
  const settings: Settings = {
    ...DEFAULT_SETTINGS,
    ...readPrefs(),
    me,
    ...(row ? { space: row.space, stageNames: row.stage_names } : {}),
  };
  const state = sorted({ ...emptyState(settings), ...Object.fromEntries(results) } as State);
  setMembers(state.members);
  return state;
}

async function send(op: Op) {
  const table = supabase().from(op.table);
  const { error } =
    op.type === "delete"
      ? await table.delete().eq("id", op.id)
      : op.type === "insert"
        ? await table.upsert(op.values)
        : await table.update(op.values).eq("id", op.id);
  if (error) throw error;
}

export function useStore(onError: (message: string) => void) {
  const [state, setState] = useState<State | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const current = useRef<State | null>(null);
  const synced = useRef<State | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const me = useRef("");
  const report = useRef(onError);
  report.current = onError;

  const show = useCallback((next: State) => {
    current.current = next;
    setMembers(next.members);
    setState(next);
  }, []);

  /** Relit la base en gardant ce qui n'est pas encore envoyé. */
  const refresh = useCallback(
    () =>
      (queue.current = queue.current.then(async () => {
        if (!me.current) return;
        const remote = await pull(me.current);
        const pending = synced.current && current.current ? diff(synced.current, current.current) : [];
        synced.current = remote;
        show(apply(remote, pending));
      }).catch(() => report.current("Lecture impossible. Vérifiez la connexion."))),
    [show],
  );

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    return (queue.current = queue.current.then(async () => {
      if (!synced.current || !current.current) return true;
      const ops = diff(synced.current, current.current);
      synced.current = current.current;
      try {
        for (const op of ops) await send(op);
        return true;
      } catch {
        report.current("Une modification n'a pas pu être enregistrée.");
        const remote = await pull(me.current);
        synced.current = remote;
        show(remote);
        return false;
      }
    }).catch(() => false)) as Promise<boolean>;
  }, [show]);

  const update = useCallback(
    (fn: (s: State) => State) => {
      if (!current.current) return;
      let next = fn(current.current);
      if (next.problems !== current.current.problems) next = { ...next, problems: placed(next.problems) };
      show(next);
      const { theme, density } = next.settings;
      localStorage.setItem(PREFS, JSON.stringify({ theme, density }));
      if (!configured) return save(next);
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, 500);
    },
    [flush, show],
  );

  useEffect(() => {
    if (!configured) {
      // La démonstration sans connexion n'existe que sur le poste du développeur, jamais en ligne.
      if (process.env.NODE_ENV === "production") return setStatus("unconfigured");
      show(load());
      setStatus("ready");
      return;
    }
    let live = true;
    // La session est annoncée plusieurs fois au chargement : une seule entrée à la fois.
    let entering = false;
    let channel: ReturnType<SupabaseClient["channel"]> | undefined;
    let debounce: ReturnType<typeof setTimeout>;

    const enter = async (signedIn: boolean) => {
      if (!signedIn) {
        me.current = "";
        current.current = synced.current = null;
        if (channel) supabase().removeChannel(channel);
        channel = undefined;
        setState(null);
        setStatus("signedout");
        return;
      }
      if (me.current || entering) return;
      entering = true;
      const { data, error } = await supabase().rpc("me");
      if (!live) return;
      if (error || !data) {
        entering = false;
        return setStatus(error ? "error" : "forbidden");
      }
      me.current = data as string;
      try {
        const remote = await pull(me.current);
        if (!live) return;
        synced.current = remote;
        show(remote);
        setStatus("ready");
      } catch {
        me.current = "";
        return setStatus("error");
      } finally {
        entering = false;
      }
      channel = supabase()
        .channel(`admin-${Date.now()}`)
        .on("postgres_changes", { event: "*", schema: "public" }, () => {
          clearTimeout(debounce);
          debounce = setTimeout(refresh, 800);
        })
        .subscribe();
    };

    // Différé : appeler Supabase dans ce rappel bloquerait son verrou de session.
    const { data } = supabase().auth.onAuthStateChange((_event, session) => setTimeout(() => enter(!!session)));
    const hidden = () => (document.visibilityState === "hidden" ? flush() : refresh());
    const leaving = (e: BeforeUnloadEvent) => {
      if (synced.current && current.current && diff(synced.current, current.current).length) e.preventDefault();
    };
    document.addEventListener("visibilitychange", hidden);
    addEventListener("beforeunload", leaving);
    return () => {
      live = false;
      clearTimeout(debounce);
      data.subscription.unsubscribe();
      if (channel) supabase().removeChannel(channel);
      me.current = "";
      document.removeEventListener("visibilitychange", hidden);
      removeEventListener("beforeunload", leaving);
    };
  }, [flush, refresh, show]);

  const signIn = useCallback(async () => {
    const { error } = await supabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/admin`, queryParams: { prompt: "select_account" } },
    });
    if (error) report.current("Connexion Google indisponible.");
  }, []);

  /** Renvoie le message à afficher, ou une chaîne vide si la connexion a réussi. */
  const signInPassword = useCallback(async (email: string, password: string) => {
    const { error } = await supabase().auth.signInWithPassword({ email, password });
    if (!error) return "";
    return error.code === "invalid_credentials" ? "Mot de passe incorrect." : "Connexion impossible. Réessayez dans un instant.";
  }, []);

  /** Vérifie l'ancien mot de passe puis enregistre le nouveau. Même convention de retour. */
  const changePassword = useCallback(async (current: string, next: string) => {
    const { data } = await supabase().auth.getUser();
    const email = data.user?.email;
    if (!email) return "Reconnectez-vous puis recommencez.";
    const check = await supabase().auth.signInWithPassword({ email, password: current });
    if (check.error) return "Le mot de passe actuel est incorrect.";
    const { error } = await supabase().auth.updateUser({ password: next });
    if (!error) return "";
    if (error.code === "same_password") return "Choisissez un mot de passe différent de l'actuel.";
    if (error.code === "weak_password") return "Mot de passe trop faible : allongez-le.";
    return "Le mot de passe n'a pas pu être changé.";
  }, []);

  const signOut = useCallback(async () => {
    await flush();
    await supabase().auth.signOut();
  }, [flush]);

  /** Envoie les changements puis met le site public à jour. */
  const publish = useCallback(async () => {
    if (!configured) return false;
    if (!(await flush())) return false;
    const { data } = await supabase().auth.getSession();
    return refreshSite(data.session?.access_token ?? "");
  }, [flush]);

  return { state, status, update, signIn, signInPassword, changePassword, signOut, publish };
}
