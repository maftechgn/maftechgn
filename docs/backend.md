# Backend

Supabase (projet `maf-tech`, Paris) : base PostgreSQL, connexion par e-mail et mot de passe ou Google, temps réel. Pas de serveur à part : la page
`/admin` parle à la base, qui vérifie les droits (RLS) à chaque requête.

```
supabase/migrations/            schéma et règles d'accès
src/components/admin/store.ts   lecture, enregistrement, temps réel, connexion
src/components/admin/sync.ts    correspondance page <-> tables (testé)
src/components/admin/modules/   un fichier par module ; index.ts les inscrit au menu
src/lib/content.ts              contenu publié lu par le site, avec src/content/site.ts en secours
```

## Mise en service (une seule fois)

### 1. Google

Sur <https://console.cloud.google.com> : créer un projet « MAF TECH », configurer l'écran de consentement
(externe, en mode test, avec les trois adresses comme utilisateurs test), puis créer un identifiant
**OAuth, application Web** avec l'URI de redirection
`https://aijwmryjhbjtliapueou.supabase.co/auth/v1/callback`.

### 2. Supabase (tableau de bord du projet)

- Authentication, Sign In / Providers : activer **Google** (coller l'identifiant et le secret) et laisser **Email** activé ;
  une fois les trois comptes créés, désactiver « Allow new users to sign up ».
- Authentication, Users, Add user : créer les trois comptes avec « Auto Confirm User ». Le mot de passe initial se
  choisit là, jamais dans le dépôt ; chacun le change dans `/admin`, « Mon profil ».
- Authentication, URL Configuration : Site URL `https://maftechgn.vercel.app` ; Redirect URLs
  `https://maftechgn.vercel.app/admin` et, pour le développement, `http://localhost:3231/admin`.

### 3. Vercel (projet `maftechgn`, Settings, Environment Variables)

Ajouter `ADMIN_EMAILS` (les trois adresses, séparées par des virgules), `NEXT_PUBLIC_SUPABASE_URL` et
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (valeurs dans Supabase, Project
Settings, API Keys), puis redéployer. Ne jamais utiliser la clé `secret` ou `service_role` ici.

### 4. Première connexion

Ouvrir `/admin`, se connecter, puis « Site public », « Importer le contenu actuel du site ».

## Messages de contact

Exécuter une fois `supabase/migrations/0002_messages.sql` dans l'éditeur SQL de Supabase. Sans elle, le formulaire de la
page Contact répond que l'envoi n'a pas abouti et le module « Messages » reste vide.

Chaque message accepté part aussi par e-mail à l'équipe, et un accusé de réception est envoyé au visiteur qui a laissé
une adresse. Il faut pour cela, dans Vercel puis un nouveau déploiement :

- `SMTP_PASSWORD` : un « mot de passe d'application » Google du compte expéditeur (validation en deux étapes requise) ;
- `SMTP_USER` : ce compte, seulement s'il diffère de l'adresse de contact du site.

Sans `SMTP_PASSWORD`, rien n'est envoyé et le formulaire fonctionne comme avant.

## Corbeille

Exécuter une fois `supabase/migrations/0003_corbeille.sql`, avant de publier le code qui va avec. La page n'efface plus
rien : un élément supprimé garde `deleted_at` et `deleted_by`, remplis par la base, et se restaure depuis
« Corbeille ». Le droit `delete` est retiré aux comptes de l'application.

Pour effacer réellement une donnée (demande d'une personne au titre de la page Confidentialité), passer par l'éditeur SQL.

## Sécurité (migration 0004)

Exécuter une fois `supabase/migrations/0004_securite.sql` dans l'éditeur SQL, **avant** de publier le code qui va avec
(la page Confidentialité la décrit). Elle ferme les inscriptions (seules les adresses de `private.admins` peuvent avoir un compte), ferme la session côté
base après 10 minutes sans activité ou 12 heures, limite les formulaires publics à
8 envois par heure et par visiteur, refuse les envois venus d'un autre site et borne les longueurs. La page ferme la session au même moment.

À régler dans le tableau de bord Supabase : désactiver « Allow new users to sign up » ; Authentication, Rate Limits,
garder des limites basses ; activer « Leaked password protection » si l'offre le permet. Changer le mot de passe initial
de chaque compte.

Le domaine autorisé est écrit dans `next.config.ts` et dans la migration 0004 : les modifier tous les deux avec le nom
de domaine.

## Mot de passe oublié

`/admin`, adresse e-mail, « Continuer », « Mot de passe oublié ? ». Le lien s'ouvre dans le navigateur qui l'a
demandé. Le service d'e-mail par défaut de Supabase n'écrit qu'aux membres de l'organisation Supabase, et peu de fois
par heure : pour les trois comptes, régler un SMTP (Authentication, Emails, SMTP Settings), par exemple le Gmail de
l'équipe avec un « mot de passe d'application » (`smtp.gmail.com`, port 465). Vérifier aussi que
`https://maftechgn.vercel.app/admin` est dans Authentication, URL Configuration, Redirect URLs.

## Sauvegarde automatique

`.github/workflows/sauvegarde.yml` copie la base chaque nuit, chiffrée, et la garde 90 jours dans l'onglet Actions.
Créer deux secrets du dépôt : `SUPABASE_DB_URL` (Supabase, Connect, « Session pooler », avec le mot de passe de la
base) et `BACKUP_PASSPHRASE` (longue, conservée aussi hors de GitHub). GitHub suspend les tâches planifiées d'un dépôt
public sans activité pendant 60 jours.

Restaurer : télécharger l'artefact, puis

```bash
gpg --decrypt base.dump.gpg > base.dump
pg_restore --list base.dump
pg_restore --data-only --dbname "$SUPABASE_DB_URL" base.dump   # sur une base vide, migrations déjà passées
```

## Mesure d'audience

Vercel, projet `maftechgn`, onglet Analytics : cliquer sur « Enable ». Sans cookie ; `/admin` n'est pas compté.

## Base de test

Il n'y en a pas : `.env.local` vise la base réelle. Pour travailler sans la toucher, retirer `.env.local` (démonstration
dans le navigateur). Avant d'essayer une migration, un second projet Supabase gratuit suffit.

## Administrateurs

Les adresses sont dans la table `private.admins`, jamais dans le dépôt. Pour en ajouter une, dans l'éditeur SQL :

```sql
insert into private.admins (email, member_id) values ('adresse@gmail.com', 'identifiant-du-membre');
```

Retirer la ligne coupe l'accès immédiatement. Ajouter aussi l'adresse à `ADMIN_EMAILS`, qui sert à la première
étape de la connexion.

## Développement

Copier `.env.example` en `.env.local` et le remplir. Sans ces deux variables, le site utilise `content/site.ts`
et `/admin` reste fermée en ligne ; avec `npm run dev`, c'est une démonstration dont les données restent dans le
navigateur. Ne pas lancer `npm run build` pendant qu'un `npm start` tourne : ses pages resteraient vides.

## À savoir

- Un projet Supabase gratuit se met en pause après une période sans activité ; le site public continue alors
  d'afficher le contenu du code. La sauvegarde nocturne est décrite plus haut ; Réglages, Données, « Télécharger une copie » reste disponible.
- Le formulaire public est limité à 20 messages par heure et 100 par jour. Un abus pourrait le saturer ;
  WhatsApp et l'e-mail restent disponibles.
- Deux personnes qui modifient le même champ au même moment : la dernière écriture l'emporte.
- Une publication met le site à jour aussitôt ; sinon, les pages se rafraîchissent toutes les cinq minutes.
- Supabase signale `submit_problem` comme fonction publique « security definer » : c'est voulu, c'est la porte du formulaire.
