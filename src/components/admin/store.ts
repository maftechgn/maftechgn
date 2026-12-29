"use client";

// Charge et enregistre les données de la page : Supabase, ou le navigateur en démonstration.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState } from "react";
import { refreshSite } from "@/app/admin/actions";
import { IDLE_MS, expired } from "@/lib/session";
import { SUPABASE_KEY, SUPABASE_URL, configured } from "@/lib/supabase";
import { DEFAULT_SETTINGS, emptyState, load, save, setMembers, type Settings, type State } from "./data";
import { TABLES, apply, diff, filed, fromRow, placed, sorted, type Op, type Row } from "./sync";

export type Status = "loading" | "recovery" | "signedout" | "forbidden" | "error" | "unconfigured" | "ready";

const PREFS = "maf-admin:prefs";
/** Dernière activité dans l'administration, commune aux onglets. */
const SEEN = "maf-admin:seen";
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
      if (error && spec.key === "messages" && error.code === "PGRST205") return [spec.key, [] as ReturnType<typeof fromRow>[]] as const;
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
  const state = sorted(results.reduce((s, [key, items]) => filed(s, key, items), emptyState(settings)));
  setMembers(state.members);
  return state;
}

async function send(op: Op) {
  const table = supabase().from(op.table);
  const { error } =
    op.type === "insert"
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
  /** Arrivée par le lien « mot de passe oublié » : rien ne s'ouvre avant le nouveau mot de passe. */
  const recovering = useRef(false);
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
        // Session refusée par la base : sans ce contrôle, tout paraîtrait vide.
        const who = await supabase().rpc("me");
        if (!who.error && !who.data) return void (await supabase().auth.signOut({ scope: "local" }));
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
      if (me.current || entering || recovering.current) return;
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
        if (!live || recovering.current) return;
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
    const { data } = supabase().auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") recovering.current = true;
      setTimeout(async () => {
        if (session && recovering.current) {
          me.current = "";
          current.current = synced.current = null;
          setState(null);
          return setStatus("recovery");
        }
        if (session && (await check())) return;
        if (session && !localStorage.getItem(SEEN)) localStorage.setItem(SEEN, String(Date.now()));
        enter(!!session);
      });
    });
    // Session fermée après 10 minutes sans activité, ou 12 heures après la connexion.
    const check = async () => {
      const { data } = await supabase().auth.getSession();
      if (!data.session) return false;
      if (!expired(data.session.access_token, Number(localStorage.getItem(SEEN)) || 0, Date.now())) return false;
      await flush();
      localStorage.removeItem(SEEN);
      await supabase().auth.signOut({ scope: "local" });
      return true;
    };
    let touched = 0;
    const touch = () => {
      if (!me.current || Date.now() - touched < 15_000) return;
      // Un retour après une longue absence ne doit pas relancer le compteur.
      if (Date.now() - (Number(localStorage.getItem(SEEN)) || Date.now()) >= IDLE_MS) return void check();
      localStorage.setItem(SEEN, String((touched = Date.now())));
      supabase().rpc("touch").then();
    };
    const activity = ["pointerdown", "keydown"] as const;
    activity.forEach((name) => addEventListener(name, touch));
    const watch = setInterval(check, 15_000);

    const hidden = async () => {
      if (document.visibilityState === "hidden") return flush();
      if (!(await check())) refresh();
    };
    const leaving = (e: BeforeUnloadEvent) => {
      if (synced.current && current.current && diff(synced.current, current.current).length) e.preventDefault();
    };
    document.addEventListener("visibilitychange", hidden);
    addEventListener("beforeunload", leaving);
    return () => {
      live = false;
      clearTimeout(debounce);
      clearInterval(watch);
      activity.forEach((name) => removeEventListener(name, touch));
      data.subscription.unsubscribe();
      if (channel) supabase().removeChannel(channel);
      me.current = "";
      document.removeEventListener("visibilitychange", hidden);
      removeEventListener("beforeunload", leaving);
    };
  }, [flush, refresh, show]);

  const signIn = useCallback(async () => {
    localStorage.removeItem(SEEN);
    const { error } = await supabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/admin`, queryParams: { prompt: "select_account" } },
    });
    if (error) report.current("Connexion Google indisponible.");
  }, []);

  /** Renvoie le message à afficher, ou une chaîne vide si la connexion a réussi. */
  const signInPassword = useCallback(async (email: string, password: string) => {
    localStorage.removeItem(SEEN);
    const { error } = await supabase().auth.signInWithPassword({ email, password });
    if (!error) return "";
    if (error.status === 429) return "Trop d'essais. Réessayez dans quelques minutes.";
    return error.code === "invalid_credentials" ? "Mot de passe incorrect." : "Connexion impossible. Réessayez dans un instant.";
  }, []);

  /** Envoie le lien de récupération. Même convention de retour. */
  const requestReset = useCallback(async (email: string) => {
    const { error } = await supabase().auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/admin` });
    if (!error) return "";
    if (error.status === 429) return "Trop de demandes. Réessayez plus tard.";
    if (error.code === "email_address_not_authorized") return "L'envoi d'e-mails n'est pas encore configuré pour cette adresse.";
    return "Le message n'a pas pu être envoyé. Réessayez dans un instant.";
  }, []);

  /** Enregistre le mot de passe choisi après le lien, puis ferme toutes les sessions. */
  const resetPassword = useCallback(async (next: string) => {
    const { error } = await supabase().auth.updateUser({ password: next });
    if (error) {
      if (error.code === "same_password") return "Choisissez un mot de passe différent de l'ancien.";
      if (error.code === "weak_password") return "Mot de passe trop faible : allongez-le.";
      return "Le mot de passe n'a pas pu être changé. Redemandez un lien.";
    }
    // Le drapeau reste levé jusqu'à la déconnexion, sinon l'administration se rouvrirait.
    await supabase().auth.signOut();
    recovering.current = false;
    return "";
  }, []);

  /** Vérifie l'ancien mot de passe puis enregistre le nouveau. Même convention de retour. */
  const changePassword = useCallback(async (current: string, next: string) => {
    const { data } = await supabase().auth.getUser();
    const email = data.user?.email;
    if (!email) return "Reconnectez-vous puis recommencez.";
    const check = await supabase().auth.signInWithPassword({ email, password: current });
    if (check.error) return "Le mot de passe actuel est incorrect.";
    const { error } = await supabase().auth.updateUser({ password: next });
    if (!error) {
      await supabase().auth.signOut({ scope: "others" });
      return "";
    }
    if (error.code === "same_password") return "Choisissez un mot de passe différent de l'actuel.";
    if (error.code === "weak_password") return "Mot de passe trop faible : allongez-le.";
    return "Le mot de passe n'a pas pu être changé.";
  }, []);

  const signOut = useCallback(async () => {
    recovering.current = false;
    await flush();
    localStorage.removeItem(SEEN);
    await supabase().auth.signOut();
  }, [flush]);

  /** Envoie les changements puis met le site public à jour. */
  const publish = useCallback(async () => {
    if (!configured) return false;
    if (!(await flush())) return false;
    const { data } = await supabase().auth.getSession();
    return refreshSite(data.session?.access_token ?? "");
  }, [flush]);

  return { state, status, update, signIn, signInPassword, requestReset, resetPassword, changePassword, signOut, publish };
}
