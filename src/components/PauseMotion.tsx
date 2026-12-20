"use client";

import { useEffect, useState } from "react";

export function PauseMotion({ className }: { className?: string }) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setPaused(document.documentElement.getAttribute("data-motion") === "paused");
  }, []);

  const toggle = () => {
    document.documentElement.toggleAttribute("data-motion", false);
    if (!paused) document.documentElement.setAttribute("data-motion", "paused");
    setPaused(!paused);
  };

  return (
    <button type="button" className={className} onClick={toggle} aria-pressed={paused}>
      {paused ? "Relancer l'animation" : "Mettre en pause"}
    </button>
  );
}
