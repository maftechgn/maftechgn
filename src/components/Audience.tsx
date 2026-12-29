"use client";

import { Analytics } from "@vercel/analytics/next";

/** Mesure d'audience sans cookie (Vercel Web Analytics). L'administration n'est pas comptée. */
export function Audience() {
  return (
    <Analytics
      beforeSend={(event) => {
        const url = new URL(event.url);
        if (url.pathname.startsWith("/admin")) return null;
        url.search = "";
        url.hash = "";
        return { ...event, url: url.href };
      }}
    />
  );
}
