# MAF TECH - TECHNOLOGIE • INNOVATION • SOLUTIONS

**Vos problèmes du quotidien, nos solutions numériques.** Conakry, Guinée.

MAF TECH réunit Mohamed Hafi Conté, Alhassana Camara et Aboubacar Fabou Camara. Nous recueillons les avis sur un
problème précis de la vie de tous les jours, puis nous construisons vite une solution numérique simple.

**Site : [maftechgn.vercel.app](https://maftechgn.vercel.app)** | Contact : maftechgn@gmail.com |
[Proposer un problème](https://maftechgn.vercel.app/proposer)

![Page d'accueil du site MAF TECH](docs/captures/accueil.jpg)

## Aperçu

| Services | Votre avis |
| --- | --- |
| ![Les quatre services](docs/captures/services.jpg) | ![Appel à raconter un problème](docs/captures/votre-avis.jpg) |
| **L'équipe** | **Proposer un problème** |
| ![Les trois membres](docs/captures/equipe.jpg) | ![Formulaire pour raconter un problème](docs/captures/proposer.jpg) |

| **Contact** | **Confidentialité** |
| --- | --- |
| ![Page de contact et son formulaire](docs/captures/contact.jpg) | ![Politique de confidentialité](docs/captures/confidentialite.jpg) |
| **Page introuvable** | |
| ![Page 404](docs/captures/404.jpg) | |

<p align="center">
  <img src="docs/captures/mobile-accueil.jpg" alt="Accueil sur téléphone" width="260">
  <img src="docs/captures/mobile-proposer.jpg" alt="Formulaire sur téléphone" width="260">
</p>

## Ce que nous faisons

| Projet | À quoi il sert | État |
| --- | --- | --- |
| MySelf Connect | Trouver un professionnel à Conakry et réserver son service | Version de démonstration |
| Pulse Guinée | Gérer un hôpital, un centre de santé ou une clinique | Adaptation en cours |

Services : développement web, développement mobile, maintenance informatique, design et infographie.

## Sécurité et qualité

- Aucune clé secrète dans le code : les réglages passent par des variables d'environnement, et les fichiers `.env*` sont
  ignorés par Git (sauf `.env.example`, sans valeur).
- Les droits sont vérifiés par la base (RLS) ; l'administration est réservée aux membres, avec session limitée.
- Formulaires vérifiés côté serveur, limités contre le spam ; en-têtes de sécurité et CORS restreint.
- Plan du site, `robots.txt`, `security.txt`, mesure d'audience sans cookie, sauvegarde chiffrée de la base.

Signaler une faille : maftechgn@gmail.com.

## Lancer le site

Il faut Node.js 22.18 ou plus récent.

```bash
git clone https://github.com/maftechgn/maftechgn.git
cd maftechgn
npm install
npm run dev
```

Puis ouvrir <http://localhost:3231>. Aucune variable d'environnement n'est nécessaire.

| Commande | Rôle |
| --- | --- |
| `npm run dev` | serveur de développement |
| `npm run build` puis `npm start` | version de production |
| `npm test` | tests des formulaires, de l'administration et de la session |

Chaque envoi sur la branche `main` republie le site sur Vercel.

La suite (organisation du code, modification des textes, titres et aperçu social) est dans la
[documentation](docs/documentation.md).
