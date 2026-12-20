"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Apparitions au défilement et bascule de thème, pour toutes les pages.
export function Effects() {
  const path = usePathname();

  useEffect(() => {
    const root = document.documentElement;

    const reveal = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting || e.boundingClientRect.top < 0) {
            e.target.classList.add("in");
            reveal.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => reveal.observe(el));

    const dark = new Set<Element>();
    const theme = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) dark.add(e.target);
          else dark.delete(e.target);
        }
        if (dark.size) root.setAttribute("data-theme", "dark");
        else root.removeAttribute("data-theme");
      },
      { rootMargin: "-40% 0px -40% 0px" },
    );
    document.querySelectorAll('[data-tone="dark"]').forEach((el) => theme.observe(el));

    return () => {
      reveal.disconnect();
      theme.disconnect();
      root.removeAttribute("data-theme");
    };
  }, [path]);

  return null;
}
