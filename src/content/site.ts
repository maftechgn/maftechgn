// Tout le contenu modifiable du site est ici.

export const site = {
  name: "MAF TECH",
  url: "https://maftechgn.vercel.app",
  city: "Conakry, Guinée",
  email: "maftechgn@gmail.com",
  whatsapp: "+224 625 54 30 78",
  tagline: "Des solutions numériques pour les problèmes du quotidien en Guinée.",
};

// Slogans du haut de l'accueil, affichés à tour de rôle. Chaque élément d'un slogan est une ligne.
export const slogans = [
  ["De vos idées à des solutions numériques innovantes et concrètes."],
  ["TECHNOLOGIE", "INNOVATION", "SOLUTIONS"],
  ["Nous donnons vie à vos projets grâce à la puissance du numérique."],
  ["Un problème du quotidien ? Construisons ensemble la solution."],
];

export type Product = {
  slug: string;
  name: string;
  status: string;
  summary: string;
  problem: string;
  features: string[];
  note: string;
  /** adresse du site du projet, si elle existe */
  url?: string;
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
    done: [
      { name: "MySelf Connect", href: "/solutions/myself-connect" },
      { name: "Pulse Guinée", href: "/solutions/pulse-guinee" },
      { name: "Sanoutech et SMIT", href: "/equipe/alhassana-camara#parcours" },
      { name: "Points de lecture de Ratoma", href: "/equipe/alhassana-camara#parcours" },
      { name: "Stock Manager", href: "/equipe/alhassana-camara#parcours" },
      { name: "GST Logistique", href: "/equipe/alhassana-camara#parcours" },
    ],
  },
  {
    name: "Développement mobile",
    text: "Applications Android natives et applications hybrides.",
    tools: ["Java Android", "Ionic et TypeScript", "Android et iOS"],
    done: [
      { name: "Applications Android de Tulip Industrie", href: "/equipe/alhassana-camara#parcours" },
      { name: "Points de lecture de Ratoma", href: "/equipe/alhassana-camara#parcours" },
    ],
  },
  {
    name: "Maintenance informatique",
    text: "Installer, configurer et dépanner vos ordinateurs et systèmes.",
    tools: ["Installation", "Configuration", "Optimisation", "Assistance"],
    done: [
      { name: "Assistance à la Loterie Nationale de Guinée", href: "/equipe/alhassana-camara#parcours" },
      { name: "Services informatiques du cabinet CAMACI", href: "/equipe/alhassana-camara#parcours" },
    ],
  },
  {
    name: "Design et infographie",
    text: "Donner à votre activité une image claire et reconnaissable.",
    tools: ["Interfaces", "Logo et identité visuelle", "Affiches et flyers", "Cartes de visite"],
    done: [
      { name: "Interface de MySelf Connect", href: "/solutions/myself-connect" },
    ],
  },
];

export const method = [
  {
    title: "Écouter et analyser",
    text: "Nous allons vers les personnes qui vivent le problème, recueillons leurs avis, puis analysons ce qui les bloque vraiment et à quelle fréquence.",
  },
  {
    title: "Construire et tester",
    text: "Nous bâtissons vite la version la plus simple, puis nous la faisons tester sur de vrais téléphones, avec de vraies situations, avant d'aller plus loin.",
  },
  {
    title: "Utiliser et améliorer",
    text: "L'outil entre dans le quotidien. Les retours de celles et ceux qui l'utilisent décident des corrections et des nouvelles fonctions.",
  },
];

export const commitments = [
  { title: "Partir du terrain", text: "Chaque outil répond à un problème raconté par quelqu'un." },
  { title: "Rester simple", text: "Un outil doit servir sur un téléphone modeste, sans formation." },
  { title: "Dire la vérité", text: "Une démonstration est annoncée comme telle. Aucun chiffre inventé." },
];

export type Member = {
  slug: string;
  letter: string;
  first: string;
  last: string;
  role: string;
  intro: string;
  // Parcours détaillé : à remplir seulement avec ce que la personne a elle-même fourni.
  profile?: {
    about: string[];
    skills: { name: string; items: string[] }[];
    education: { title: string; place: string; period: string }[];
    jobs: { title: string; place: string; period: string; text: string }[];
    languages: string[];
    portfolio: string;
  };
};

export const team: Member[] = [
  {
    slug: "mohamed-hafi-conte",
    letter: "M",
    first: "Mohamed Hafi",
    last: "Conté",
    role: "Cofondateur",
    intro: "La première lettre de MAF TECH. Cofondateur, avec l'ambition de rendre le quotidien plus simple en Guinée.",
  },
  {
    slug: "alhassana-camara",
    letter: "A",
    first: "Alhassana",
    last: "Camara",
    role: "Cofondateur, développeur full stack et mobile",
    intro: "Développeur à Conakry, il conçoit des applications web et mobiles rapides, accessibles et utiles.",
    profile: {
      about: [
        "Alhassana transforme un besoin en application qui fonctionne : analyse, interface, développement et mise en ligne.",
        "Au-delà du code, il s'occupe aussi de maintenance informatique, de configuration de systèmes et d'infographie.",
      ],
      skills: [
        { name: "Web", items: ["HTML et CSS", "TypeScript", "React et Next.js", "Angular", "Python, Django et FastAPI", "PHP et Node.js"] },
        { name: "Mobile", items: ["Java Android", "Ionic"] },
        { name: "Données", items: ["MySQL", "MongoDB"] },
        { name: "Design", items: ["Figma", "Photoshop", "Illustrator", "Canva"] },
      ],
      education: [
        { title: "Gestion administrative et financière", place: "Institut CORTEX", period: "2025 à 2026" },
        { title: "Développeur full stack web et mobile", place: "Africa Digitale Académie", period: "2022" },
        { title: "Licence en MIAGE (BAC+4)", place: "Université Mercure International de Conakry", period: "2015 à 2020" },
      ],
      jobs: [
        { title: "Développeur full stack et mobile", place: "Sanoutech", period: "Depuis novembre 2025", text: "Sites de Sanoutech et du SMIT, prise de rendez-vous médical." },
        { title: "Stagiaire informaticien et caissier", place: "Loterie Nationale de Guinée", period: "Depuis février 2024", text: "Caisse, rôle d'informaticien et assistance." },
        { title: "Stagiaire informatique", place: "Tulip Industrie", period: "Mai à août 2022", text: "Développement web et applications Android." },
        { title: "Analyste développeur full stack et mobile", place: "Africa Digitale Académie", period: "2021 à 2022", text: "Gestion des points de lecture de Ratoma." },
        { title: "Stagiaire formateur", place: "Cabinet CAMACI", period: "2021 à 2023", text: "Cours d'informatique et gestion des services." },
      ],
      languages: ["Soussou", "Français", "Anglais"],
      portfolio: "https://elhadjdev-omega.vercel.app/",
    },
  },
  {
    slug: "aboubacar-fabou-camara",
    letter: "F",
    first: "Aboubacar Fabou",
    last: "Camara",
    role: "Cofondateur",
    intro: "La troisième lettre de MAF TECH. Cofondateur, avec la même envie : des solutions numériques qui servent vraiment.",
  },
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
