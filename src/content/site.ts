// Tout le contenu modifiable du site est ici.

export const site = {
  name: "MAF TECH",
  url: "https://maftechgn.vercel.app",
  city: "Conakry, Guinée",
  email: "maftechgn@gmail.com",
  whatsapp: "+224 624 62 94 77",
  tagline: "Des solutions numériques pour les problèmes du quotidien en Guinée.",
};

export type Product = {
  slug: string;
  name: string;
  status: string;
  summary: string;
  problem: string;
  features: string[];
  note: string;
};

export const products: Product[] = [
  {
    slug: "myself-connect",
    name: "MySelf Connect",
    status: "Version de démonstration",
    summary: "Trouver un professionnel à Conakry et réserver son service.",
    problem:
      "Trouver un coiffeur, un photographe ou un artisan disponible prend du temps et passe souvent par le bouche à oreille.",
    features: [
      "Recherche par métier, commune, quartier, budget et note",
      "Fiche de chaque professionnel avec prestations, tarifs, photos et horaires",
      "Réservation en quelques étapes",
      "Espace professionnel pour gérer son calendrier et ses services",
    ],
    note: "Les professionnels, avis et paiements affichés dans la démonstration sont fictifs.",
  },
  {
    slug: "pulse-guinee",
    name: "Pulse Guinée",
    status: "Adaptation en cours",
    summary: "Gérer un hôpital, un centre de santé ou une clinique.",
    problem:
      "Dossiers sur papier, files d'attente et stocks difficiles à suivre compliquent le travail des établissements de santé.",
    features: [
      "Rendez-vous, accueil et file d'attente",
      "Dossier médical, ordonnances et pharmacie",
      "Laboratoire, vaccination, maternité et hospitalisation",
      "Logiciel libre (MIT), installé sur le serveur de l'établissement",
    ],
    note: "Dérivé du logiciel libre brésilien Pulso. Les règles médicales doivent encore être validées par un professionnel de santé.",
  },
];

export const services = [
  {
    name: "Développement web",
    text: "Sites et applications web rapides, lisibles sur téléphone.",
    tools: ["Next.js et React", "Angular", "Python et Django", "PHP et MySQL", "API REST"],
  },
  {
    name: "Développement mobile",
    text: "Applications Android natives et applications hybrides.",
    tools: ["Java Android", "Ionic et TypeScript", "Android et iOS"],
  },
  {
    name: "Maintenance informatique",
    text: "Installer, configurer et dépanner vos ordinateurs et systèmes.",
    tools: ["Installation", "Configuration", "Optimisation", "Assistance"],
  },
  {
    name: "Design et infographie",
    text: "Donner à votre activité une image claire et reconnaissable.",
    tools: ["Interfaces", "Logo et identité visuelle", "Affiches et flyers", "Cartes de visite"],
  },
];

export const method = [
  {
    title: "Écouter",
    text: "Nous recueillons les avis des personnes qui vivent un problème précis.",
  },
  {
    title: "Construire vite",
    text: "Nous cherchons la solution numérique la plus simple et nous la mettons entre les mains des gens.",
  },
  {
    title: "Améliorer",
    text: "Les retours des utilisateurs décident de la suite.",
  },
];

export const commitments = [
  { title: "Partir du terrain", text: "Chaque outil répond à un problème raconté par quelqu'un." },
  { title: "Rester simple", text: "Un outil doit servir sur un téléphone modeste, sans formation." },
  { title: "Dire la vérité", text: "Une démonstration est annoncée comme telle. Aucun chiffre inventé." },
];

export const team = [
  { letter: "M", first: "Mohamed Hafi", last: "Conté", role: "Cofondateur" },
  { letter: "A", first: "Alhassana", last: "Camara", role: "Cofondateur, développeur full stack et mobile" },
  { letter: "F", first: "Aboubacar Fabou", last: "Camara", role: "Cofondateur" },
];

// Expérience personnelle d'Alhassana Camara (source : son portfolio), pas des clients de MAF TECH.
export const experience = [
  {
    name: "Sanoutech et SMIT",
    text: "Plateforme médicale de prévention et de suivi, prise de rendez-vous en cours.",
    context: "Chez Sanoutech",
  },
  {
    name: "Points de lecture de Ratoma",
    text: "Plateforme de gestion des points de lecture de la commune.",
    context: "Pour Africa Digitale Académie",
  },
  {
    name: "Stock Manager",
    text: "Réécriture de PHP 7 vers PHP 8 d'une gestion de stock.",
    context: "Pour Diatas Dev",
  },
  {
    name: "GST Logistique",
    text: "Site web d'une entreprise de logistique, en Python et Django.",
    context: "Pour Diatas Dev",
  },
];

export const sectors = [
  "Santé",
  "Éducation",
  "Transport",
  "Commerce",
  "Démarches administratives",
  "Eau et électricité",
  "Services à domicile",
  "Autre",
];

export const nav = [
  { href: "/solutions", label: "Solutions" },
  { href: "/services", label: "Services" },
  { href: "/a-propos", label: "L'équipe" },
  { href: "/proposer", label: "Proposer un problème" },
];
