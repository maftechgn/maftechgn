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

## Corbeille

Exécuter une fois `supabase/migrations/0003_corbeille.sql`, avant de publier le code qui va avec. La page n'efface plus
rien : un élément supprimé garde `deleted_at` et `deleted_by`, remplis par la base, et se restaure depuis
« Corbeille ». Le droit `delete` est retiré aux comptes de l'application.

Pour effacer réellement une donnée (demande d'une personne au titre de la page Confidentialité), passer par l'éditeur SQL.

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
  d'afficher le contenu du code. Pas de sauvegarde automatique : Réglages, Données, « Télécharger une copie ».
- Le formulaire public est limité à 20 messages par heure et 100 par jour. Un abus pourrait le saturer ;
  WhatsApp et l'e-mail restent disponibles.
- Deux personnes qui modifient le même champ au même moment : la dernière écriture l'emporte.
- Une publication met le site à jour aussitôt ; sinon, les pages se rafraîchissent toutes les cinq minutes.
- Supabase signale `submit_problem` comme fonction publique « security definer » : c'est voulu, c'est la porte du formulaire.
