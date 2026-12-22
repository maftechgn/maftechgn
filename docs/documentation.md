# Documentation du site

Next.js (App Router), React, TypeScript, CSS Modules. Toutes les pages sont générées à la construction. Il n'y a ni
serveur d'application ni base de données.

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
| `/mentions-legales`, `/confidentialite` | Informations légales |
| `/admin` | Proposition de page d'administration (lien dans le pied de page) |

## Page d'administration

`/admin` est une démonstration : tableau des problèmes par étape, tâches, activité, équipe et réglages. Le code est
dans `src/components/admin/`, les styles dans `src/app/admin/admin.css`.

- Elle n'a **pas de mot de passe** et n'est pas référencée par les moteurs de recherche.
- Ses données restent dans le navigateur (`localStorage`). Deux personnes ne voient pas les mêmes données.
- Les problèmes, tâches et avis du départ sont des exemples ; Réglages, Données permet de vider le tableau.
- Un message reçu du formulaire peut être collé dans « Ajouter un problème » pour remplir les champs.

Avant d'y mettre de vraies données, il faut un serveur, une base de données et une connexion protégée.

## Modifier le contenu

Tout est dans `src/content/site.ts` : nom, adresse du site, contacts, produits, services, méthode, engagements,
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

Le site n'enregistre rien. Le formulaire prépare un message que le visiteur envoie lui-même par WhatsApp ou par
e-mail.

## Mise en ligne

Le dépôt est relié à Vercel : un envoi sur `main` construit et publie le site. `vercel.json` déclare le projet
comme Next.js.

Note : ce dépôt porte le nom du compte GitHub, son `README.md` s'affiche donc aussi sur la page de profil.

## Travailler à plusieurs

1. `git pull` avant de commencer.
2. Une branche par changement, puis une pull request : Vercel en publie un aperçu.
3. `npm test` et `npm run build` avant de fusionner.
