// Un module = une entrée de menu et sa page. Pour en ajouter un : écrire sa vue, puis l'inscrire ici.
import type { ComponentType } from "react";
import { ActivityView } from "../Activity";
import { Board } from "../Board";
import { Dashboard } from "../Dashboard";
import type { State } from "../data";
import { Settings, Team } from "../Pages";
import { Tasks } from "../Tasks";
import type { IconName } from "../ui";
import { Agenda } from "./Agenda";
import { Ideas } from "./Ideas";
import { Messages } from "./Messages";
import { Projects } from "./Projects";
import { SiteContent } from "./SiteContent";
import { Trash } from "./Trash";

export type Module = {
  id: string;
  label: string;
  icon: IconName;
  /** `arg` est la seconde partie de l'adresse : #/projets/<arg>. */
  View: ComponentType<{ arg: string }>;
  count?: (s: State) => number;
};

export const MODULES: Module[] = [
  { id: "tableau", label: "Tableau de bord", icon: "home", View: Dashboard },
  { id: "projets", label: "Projets", icon: "project", View: Projects },
  { id: "taches", label: "Tâches", icon: "tasks", View: Tasks, count: (s) => s.tasks.filter((t) => !t.doneAt).length },
  { id: "agenda", label: "À mener", icon: "calendar", View: Agenda, count: (s) => s.events.filter((e) => !e.doneAt).length },
  { id: "idees", label: "Idées", icon: "idea", View: Ideas, count: (s) => s.ideas.filter((i) => i.status === "nouvelle").length },
  { id: "problemes", label: "Problèmes", icon: "board", View: Board },
  { id: "messages", label: "Messages", icon: "phone", View: Messages, count: (s) => s.messages.filter((m) => !m.doneAt).length },
  { id: "activite", label: "Journal", icon: "activity", View: ActivityView },
  { id: "contenu", label: "Site public", icon: "globe", View: SiteContent },
  { id: "equipe", label: "Équipe", icon: "team", View: Team },
  { id: "corbeille", label: "Corbeille", icon: "trash", View: Trash },
  { id: "reglages", label: "Réglages", icon: "settings", View: ({ arg }) => Settings({ tab: arg || "profil" }) },
];
