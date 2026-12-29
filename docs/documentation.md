# Documentation du site

Next.js (App Router), React, TypeScript, CSS Modules. La base et la connexion sont chez Supabase : voir
[backend.md](backend.md).

## Organisation

```
src/
  app/                  une page par dossier, styles globaux, icône, image d'aperçu
  components/           en-tête, pied de page, ouverture, formes animées, apparitions
  content/site.ts       tous les textes modifiables et les contacts
  lib/message.ts        message préparé par le formulaire
tests/                  tests de ce message
docs/                   cette documentation et les captures
```

## Pages

| Adresse | Contenu |
| --- | --- |
| `/` | Accueil |
| `/solutions`, `/solutions/[slug]` | Les projets |
| `/services` | Les services |
| `/a-propos` | L'équipe, la vision, l'expérience |
| `/equipe/[slug]` | Le profil de chaque membre (contenu dans `team`) |
| `/proposer` | Raconter un problème |
| `/contact` | E-mail et WhatsApp |
| `/mentions-legales`, `/confidentialite`, `/conditions` | Informations légales et cookies |
| `/sitemap.xml`, `/robots.txt`, `/.well-known/security.txt` | Pour les moteurs et les signalements |
| `/admin` | Administration de l'équipe (lien dans le pied de page) |

## Page d'administration

`/admin` sert au suivi de l'équipe : projets et jalons, tâches, activités à mener, idées, problèmes, journal,
contenu du site, équipe. Elle est réservée aux administrateurs, connectés par mot de passe ou avec Google.

## Modifier le contenu

Les solutions, services et profils publiés se modifient dans `/admin`, « Site public ». Le reste, et le contenu de
secours, est dans `src/content/site.ts` : nom, adresse du site, contacts, produits, services, méthode, engagements,
équipe, secteurs du formulaire et slogans du haut de
l'accueil (`slogans`, un tableau de lignes par slogan). Ajouter une entrée dans `products` crée sa page `/solutions/<slug>`.

Deux règles : annoncer l'état réel d'un projet (démonstration, adaptation, en service) et ne pas inventer de
chiffres, de clients ni de témoignages.

## Titres, descriptions et aperçu social

- `src/app/layout.tsx` fixe le titre par défaut, le modèle `%s | MAF TECH`, la description, l'adresse canonique,
  Open Graph et la carte Twitter.
- Chaque page exporte son `title` et sa `description`. L'aperçu social les reprend.
- L'image partagée est `src/app/opengraph-image.jpg` (1200 x 630), son texte de remplacement
  `src/app/opengraph-image.alt.txt`. C'est une capture : la refaire si le titre de l'accueil change.
- L'adresse du site est `site.url`. La changer avec le nom de domaine.

WhatsApp, Facebook et les autres gardent l'aperçu en mémoire : un changement peut mettre du temps à apparaître.

## Animations

- Les rubans, le tourbillon et les traînées de lumière sont des shaders WebGL (`src/components/shaders.ts`).
- Ils sont fixes sur petit écran, en mouvement réduit et en économie de données. Le bouton « Mettre en pause »
  les arrête sur ordinateur.
- Les apparitions et le passage au thème sombre sont dans `src/components/Effects.tsx`.
- Sans JavaScript, tout le contenu reste lisible.

## Formulaire

« Envoyer à l'équipe » enregistre le problème dans la base. WhatsApp et l'e-mail préparent un message que le visiteur
envoie lui-même.

## Sécurité et audience

En-têtes et CORS dans `next.config.ts` ; règles de la base dans `supabase/migrations/` ; réglages à faire à la main
dans [backend.md](backend.md). La mesure d'audience est dans `src/components/Audience.tsx`.

## Mise en ligne

Le dépôt est relié à Vercel : un envoi sur `main` construit et publie le site. `vercel.json` déclare le projet
comme Next.js.

Note : ce dépôt porte le nom du compte GitHub, son `README.md` s'affiche donc aussi sur la page de profil.

## Travailler à plusieurs

1. `git pull` avant de commencer.
2. Une branche par changement, puis une pull request : Vercel en publie un aperçu.
3. `npm test` et `npm run build` avant de fusionner.
