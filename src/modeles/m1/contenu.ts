/** Textes du Modèle 1, repris mot pour mot de la fiche de conception. */

export const ENTETE = {
  mention: "Cahiers du Collectif Nova · numéro 12",
  titre: "L'Étoile invitée",
  chapeau:
    "Dans la Couronne boréale, une étoile trop faible pour l'œil se prépare à briller comme l'étoile Polaire. Elle l'a fait en 1866. Elle l'a refait en 1946. Nous l'attendons.",
  signature: "Texte de Maude Tremblay · Schémas d'Étienne Gagnon · Lecture : 9 minutes",
};

export type Paragraphe = { texte: string; note?: string };

export const CHAPITRES: readonly { id: string; titre: string }[] = [
  { id: "chapitre-1", titre: "Une étoile de trop" },
  { id: "chapitre-2", titre: "Ce qui se rallume" },
  { id: "chapitre-3", titre: "Fiche d'identité" },
  { id: "chapitre-4", titre: "La courbe de lumière" },
  { id: "chapitre-5", titre: "Où regarder" },
  { id: "chapitre-6", titre: "L'attente" },
];

export const CH1: Paragraphe[] = [
  {
    texte:
      "Le soir du 12 mai 1866, à Tuam, en Irlande, John Birmingham rentre chez lui à pied. Il connaît le ciel par cœur, et ce soir-là le ciel a une étoile de trop. Dans le demi-cercle de la Couronne boréale brille un point de deuxième magnitude, aussi vif que les étoiles de la Grande Ourse, là où la veille il n'y avait rien.",
    note:
      "La magnitude mesure l'éclat à l'envers : plus le chiffre est petit, plus l'astre brille. Cinq magnitudes d'écart valent un facteur 100. De 10 à 2, l'éclat est multiplié par environ 1 600.",
  },
  {
    texte:
      "Il n'y avait pas rien, bien sûr. Il y avait une étoile de dixième magnitude, quarante fois trop faible pour l'œil nu, que personne n'avait de raison de regarder. En quelques heures elle était devenue plus de mille fois plus brillante. Une semaine plus tard, on ne la voyait déjà plus sans instrument.",
  },
  {
    texte:
      "Les astronomes chinois avaient un mot pour ces apparitions : kè xīng, l'étoile invitée. Elle arrive sans prévenir, elle reste quelques nuits, elle repart. Celle de Birmingham a ceci de particulier qu'elle est revenue.",
  },
];

export const CH2_AVANT: Paragraphe[] = [
  {
    texte:
      "Une nova n'est pas une étoile neuve. C'est un couple. D'un côté une naine blanche, le cœur éteint d'une étoile morte : la masse du Soleil tassée dans le volume de la Terre. De l'autre une étoile ordinaire, assez proche pour que la naine lui arrache son gaz.",
  },
  {
    texte:
      "L'hydrogène volé s'étale à la surface de la naine blanche, couche après couche, pendant des années. Dessous, la pression monte, la température aussi. Autour de vingt millions de degrés, la couche entière s'allume d'un coup : la fusion s'emballe, et l'enveloppe est soufflée dans l'espace. C'est cet éclair qu'on voit de la Terre.",
    note:
      "On estime qu'il se produit de 25 à 75 novae par an dans notre galaxie. On en découvre une dizaine. Une seule, tous les douze à dix-huit mois, devient visible à l'œil nu.",
  },
  {
    texte:
      "Le point important vient après. La naine blanche survit. Elle n'a perdu que sa pelure, environ un dix-millième de la masse du Soleil, et sa voisine continue de la nourrir. Tout peut recommencer. Une supernova détruit son étoile ; une nova rallume la sienne.",
  },
];

export const LEGENDES_SCHEMA = [
  "1. La géante rouge perd son gaz.",
  "2. L'hydrogène s'accumule sur la naine blanche.",
  "3. La couche s'embrase.",
  "4. L'enveloppe est soufflée ; le couple reste.",
];

export const CH3 = {
  entree: "L'étoile de Birmingham s'appelle T Coronae Borealis, T CrB pour les intimes.",
  table: [
    ["Constellation", "Couronne boréale"],
    ["Nature", "couple naine blanche et géante rouge"],
    ["Distance", "environ 3 000 années-lumière"],
    ["Tour d'orbite", "228 jours"],
    ["Masse de la naine blanche", "1,35 fois celle du Soleil"],
    ["Éclat habituel", "magnitude 10 (invisible sans instrument)"],
    ["Éclat en éruption", "magnitude 2 en 1866, 3 en 1946"],
    ["Éruptions observées", "12 mai 1866, 9 février 1946"],
    ["Surnom anglais", "Blaze Star, reconnu par l'Union astronomique internationale en 2025"],
  ] as const,
  sortie:
    "Quatre-vingts ans séparent les deux éruptions. Les novae qui reviennent en moins d'un siècle sont rares : on en connaît une dizaine dans toute la galaxie. Celle-ci est la plus brillante.",
};

export const CH4 = {
  intro:
    "Voici ce qu'un observateur de 1946 a vu, nuit après nuit. La montée est verticale : quelques heures. La descente est presque aussi brutale. En une semaine l'étoile repasse sous le seuil de l'œil nu. Trois mois plus tard, un second sursaut, plus faible, que seuls les instruments suivent.",
  essai: "À essayer : déplacez le curseur de jours. La colonne de droite dit avec quoi on voit l'étoile ce jour-là.",
  legende:
    "Courbe schématique, d'après l'éruption de 1946. Axe vertical : magnitude (le haut est plus brillant). Axe horizontal : jours depuis le maximum.",
};

export const CH5: Paragraphe[] = [
  {
    texte:
      "Trouvez la Grande Ourse. Suivez la courbe de son manche : elle mène à Arcturus, une étoile orangée, la plus brillante du ciel de printemps. Juste à l'est d'Arcturus, sept étoiles dessinent un demi-cercle ouvert vers le nord. C'est la Couronne boréale. Sa perle s'appelle Alphecca.",
  },
  {
    texte:
      "T CrB se cache juste sous le bord est du demi-cercle, à côté de l'étoile Epsilon. Aujourd'hui vous n'y verrez rien. Apprenez l'endroit quand même : le soir où elle s'allumera, la Couronne aura une étoile de trop, et vous serez de ceux qui le remarquent.",
    note:
      "Du Québec, la Couronne boréale est haute dans le ciel du soir d'avril à septembre. En hiver, il faut la chercher avant l'aube.",
  },
];

export const CH6: Paragraphe[] = [
  {
    texte:
      "En 1945, un an avant l'éruption, T CrB avait faibli. En 2023, elle a faibli de nouveau. Depuis, les annonces se suivent : ce sera cet été, ce sera cet automne, ce sera l'an prochain. Plusieurs dates sont passées. Au 1er décembre 2026, l'étoile n'a pas éclaté.",
  },
  {
    texte:
      "Ce n'est pas un échec de la science, c'est sa manière d'être honnête. Deux éruptions ne font pas un horaire. L'écart moyen tourne autour de quatre-vingts ans, avec une marge d'au moins dix ans. Personne ne peut promettre un soir.",
  },
  {
    texte:
      "Alors des milliers d'amateurs regardent, chacun de sa cour, chacun quelques minutes. Aucun d'eux ne surveille l'étoile toute la nuit ; ensemble, ils ne la quittent jamais des yeux. Quand elle s'allumera, il n'y aura aucun signe avant-coureur visible. Le premier à le savoir sera quelqu'un qui aura levé la tête.",
  },
];

export const CARNET = {
  titre: "Votre carnet",
  texte:
    "Notez ce que vous voyez. Pour estimer l'éclat, comparez avec deux voisines : Alphecca (magnitude 2,2) et Epsilon de la Couronne (magnitude 4,1). Le carnet reste dans ce navigateur ; rien n'est envoyé.",
  vu: [
    "Rien à l'œil nu",
    "Plus faible qu'Epsilon",
    "Entre Epsilon et Alphecca",
    "Aussi brillante qu'Alphecca",
    "Plus brillante qu'Alphecca",
  ],
  ciel: ["Dégagé", "Voilé", "Lune gênante", "Ville"],
  vide: "Le carnet est vide. La première ligne sera la vôtre.",
};

export const COLOPHON = [
  "Texte : Maude Tremblay. Schémas : Étienne Gagnon. Relecture scientifique : Laurie Bouchard. Composé en Bodoni Moda et en Literata.",
  'Sources : articles "T Coronae Borealis" et "Nova" de Wikipédia en anglais, consultés le 1er décembre 2026 ; forum de la British Astronomical Association.',
  "Site d'essai. Les personnes citées et les entrées du carnet sont des exemples inventés ; les faits astronomiques sont réels.",
];
