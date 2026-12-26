/* ============================================================
   DIWAN POLO CLUB — configuration de la boutique
   Tout ce qui change (prix, numéro, photos, textes) se modifie ici.
   ============================================================ */
window.STORE = {
  marque: "DIWAN",
  marqueComplete: "DIWAN POLO CLUB",
  devise: "MAD",

  // Numéro WhatsApp au format international, sans + ni espaces (ex : 212612345678)
  whatsapp: "212708876151",

  // Base de données des commandes (clé publique : elle ne donne accès qu'à l'envoi d'une commande)
  api: { url: "https://texwppriemmmtndapfta.supabase.co", cle: "sb_publishable_P2ipLt202wUcAw2OSHMplw_YGnHZQem" },

  // ID du pixel Meta (Facebook / Instagram). Vide = désactivé.
  metaPixelId: "1919324295717472",

  // Vidéos d'accueil, jouées l'une après l'autre en fondu.
  heroVideos: ["assets/hero-reel.mp4?v=2"],
  // Première image de la vidéo, affichée pendant son chargement (au lieu d'un écran noir)
  heroPoster: "assets/hero-debut.jpg", // vraies vidéos, sans visage (montage du 27/10)

  livraison: "Livraison partout au Maroc en 24 à 72 h",
  // ⚠️ À confirmer avec ton transporteur avant la mise en ligne
  ouvertureColis: true,
  echangeHeures: 48, // délai pour demander une reprise après livraison

  // Série limitée : nombre de pièces produites par coloris
  serieParColoris: 250,

  produit: {
    slug: "polo-club-manches-longues",
    nom: "Le Polo Club",
    sousTitre: "Polo manches longues · 100 % coton",
    prix: 349,
    matiere: "100 % coton piqué",
    grammage: "320 g/m²",
    coupe: "Regular Fit",
    details: [
      "100 % coton",
      "Coton piqué 320 g/m²",
      "Coupe Regular Fit",
      "Manches longues",
      "Emblème DIWAN brodé",
      "Lettrage DIWAN POLO CLUB brodé",
      "Col polo structuré",
      "Poignets côtelés",
      "Finitions contrastées",
    ],
  },

  // Pubs Meta : la page s'ouvre sur la couleur montrée par la pub (identifiant de la pub = utm_content)
  pubs: {
    "120251636074250342": "noir",     // Crea 4 : polo noir porté
    "120251636081690342": "marine",   // video bleu 30 11 27
    "120251636081700342": "bordeaux", // Crea 5 video
  },
  // Preuve affichée sur la première photo (un vrai avis de la liste « avis » plus bas)
  preuveHaut: { texte: "Chapeau bas pour la qualité du tissu", nom: "Marouan" },

  // Les 3 coloris. Déposer les photos dans assets/ avec ces noms exacts.
  coloris: [
    {
      id: "noir",
      nom: "Noir & Beige",
      court: "Noir",
      principal: "#121212",
      accent: "#e8dcc4",
      photos: ["assets/hb-noir-1-face.jpg", "assets/hb-noir-2-pied.jpg", "assets/hb-noir-3-zoom.jpg", "assets/hb-noir-4-dos.jpg"], // catalogue studio : face, en pied, broderie, dos
      phrase: "Le plus affirmé. Il se porte le soir comme le week-end.",
    },
    {
      id: "bordeaux",
      nom: "Bordeaux & Beige",
      court: "Bordeaux",
      principal: "#5c1a24",
      accent: "#e8dcc4",
      photos: ["assets/hb-bordeaux-1-face.jpg", "assets/hb-bordeaux-2-pied.jpg", "assets/hb-bordeaux-3-zoom.jpg", "assets/hb-bordeaux-4-dos.jpg", "assets/hb-bordeaux-5-polo.jpg"], // catalogue studio : face, en pied, broderie, dos, à plat
      phrase: "Le plus raffiné. Une couleur profonde qu'on remarque sans qu'elle crie.",
    },
    {
      id: "marine",
      nom: "Bleu indigo & Beige",
      court: "Bleu indigo",
      principal: "#22406e",
      accent: "#e8dcc4",
      photos: ["assets/hb-marine-1-face.jpg", "assets/hb-marine-2-pied.jpg", "assets/hb-marine-3-zoom.jpg", "assets/hb-marine-4-dos.jpg", "assets/hb-marine-5-polo.jpg"], // catalogue studio : face, en pied, broderie, dos, à plat
      phrase: "Le classique des clubs. Il va avec tout ce que vous avez déjà.",
    },
  ],

  // Autres modèles, présentés sur l'accueil. epuise: true = affiché « Épuisé », sans commande possible.
  autresModeles: [
    {
      slug: "manches-courtes",
      nom: "Le Polo Club manches courtes",
      sousTitre: "Polo manches courtes · 100 % coton piqué",
      prix: 299,
      epuise: true,
      coloris: [
        { id: "bordeaux", nom: "Bordeaux & Beige", principal: "#5a1420", accent: "#e3cfb4", face: "assets/mc-bordeaux-face.jpg", porte: "assets/mc-bordeaux-porte.jpg", dos: "assets/mc-bordeaux-dos.jpg" },
        { id: "vert", nom: "Vert & Beige", principal: "#1d4a35", accent: "#e3cfb4", face: "assets/mc-vert-face.jpg", porte: "assets/mc-vert-porte.jpg", dos: "assets/mc-vert-dos.jpg" },
        { id: "bleu", nom: "Bleu & Beige", principal: "#1d3b8c", accent: "#e3cfb4", face: "assets/mc-bleu-face.jpg", porte: "assets/mc-bleu-porte.jpg", dos: "assets/mc-bleu-dos.jpg" },
      ],
    },
  ],

  // Prix. L'offre reste active tant que « active » vaut true : aucun changement automatique.
  // Pour l'arrêter : active: false (le site affiche alors le prix normal, sans prix barré).
  lancement: { active: true, nom: "Offre du Nouvel An", prixLancement: 349, prixNormal: 665 },
  remisePack: { 2: 99, 3: 148 }, // remise sur le total : 599 MAD les 2, 899 MAD les 3
  fraisLivraison: 35, // 1 polo seulement, hors période de lancement

  tailles: ["S", "M", "L", "XL", "XXL"],

  // ⚠️ À remplacer par les mesures réelles de l'usine (en cm, à plat)
  guideTailles: {
    colonnes: ["Taille", "Poitrine", "Longueur", "Manche", "Poids conseillé"],
    lignes: [
      ["S", "52", "70", "62", "55–65 kg"],
      ["M", "55", "72", "63", "65–75 kg"],
      ["L", "58", "74", "64", "75–85 kg"],
      ["XL", "61", "76", "65", "85–95 kg"],
      ["XXL", "64", "78", "66", "95–110 kg"],
    ],
  },

  // Avis clients RÉELS uniquement. La section reste masquée tant que la liste est vide.
  // ex : { nom: "Youssef, Casablanca", note: 5, texte: "...", coloris: "Bordeaux" }
  avis: [
    { nom: "Yassin", texte: "Bien reçu . Chokran bzaf 🙏 Lahyetik sehha qualité zwina bzaf", coloris: "Bordeaux", photo: "assets/avis/diwan-avis-1.jpg" },
    { nom: "Imad", texte: "Ja zwin merci", coloris: "Bordeaux", photo: "assets/avis/diwan-avis-2.jpg" },
    { nom: "Anas", texte: "Tres satisfait du service mais surtt la qualité ✅✅", coloris: "Noir", photo: "assets/avis/diwan-avis-3.jpg" },
    { nom: "Noaman", texte: "Bien reçu", coloris: "Noir", photo: "assets/avis/diwan-avis-4.jpg" },
    { nom: "Adil", texte: "❤️", coloris: "Noir, Bleu indigo et Bordeaux", photo: "assets/avis/diwan-avis-5.jpg" },
    { nom: "Yassin", texte: "salam j'ai bien recu la commande qualite n9iya chokran bezzaf", coloris: "Noir", photo: "assets/avis/diwan-avis-6.jpg" },
    { nom: "Marouan", texte: "Wsslatni la commande frr. Chapeau bas pour la qualité du tissu", coloris: "Noir", photo: "assets/avis/diwan-avis-7.jpg" },
    { nom: "Jbril", texte: "Top lahi3tikom sha", coloris: "Noir", photo: "assets/avis/diwan-avis-8.jpg" },
  ],

  villes: [
    "Casablanca", "Rabat", "Marrakech", "Fès", "Tanger", "Agadir", "Meknès", "Oujda", "Kénitra", "Tétouan",
    "Salé", "Témara", "Mohammédia", "El Jadida", "Safi", "Béni Mellal", "Nador", "Settat", "Khouribga", "Laâyoune",
    "Dakhla", "Essaouira", "Ifrane", "Larache", "Berrechid", "Bouskoura", "Dar Bouazza", "Taza", "Errachidia", "Ouarzazate", "Autre",
  ],
};
