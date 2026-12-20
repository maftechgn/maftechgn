"use client";

import { usePathname } from "next/navigation";

/** L'administration a son propre écran : ni en-tête, ni pied de page du site. */
export function SiteShell({ before, after, children }: Readonly<{ before: React.ReactNode; after: React.ReactNode; children: React.ReactNode }>) {
  const bare = usePathname().startsWith("/admin");
  return (
    <>
      {!bare && before}
      <main id="contenu">{children}</main>
      {!bare && after}
    </>
  );
}
