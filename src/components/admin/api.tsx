"use client";

import { createContext, useContext, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { State } from "./data";

export type SheetRequest =
  | { type: "problem"; id: string }
  | { type: "new-problem" }
  | { type: "new-task"; problemId?: string }
  | { type: "new-activity" }
  | { type: "task"; id: string }
  | { type: "member"; id: string }
  | { type: "palette" };

export type Api = {
  state: State;
  update: (fn: (s: State) => State) => void;
  go: (path: string) => void;
  open: (sheet: SheetRequest) => void;
  toast: (text: string, undo?: () => void) => void;
  toggleTheme: (origin?: { x: number; y: number }) => void;
  /** Emplacement des boutons propres à chaque vue, dans la barre du haut. */
  slot: HTMLElement | null;
  /** Publie le contenu : envoie les changements puis reconstruit le site. */
  publish: () => Promise<boolean>;
  changePassword: (current: string, next: string) => Promise<string>;
  signOut: () => void;
};

export const ApiContext = createContext<Api | null>(null);

export const useApi = () => useContext(ApiContext)!;

export function TopActions({ children }: { children: ReactNode }) {
  const { slot } = useApi();
  return slot ? createPortal(children, slot) : null;
}
