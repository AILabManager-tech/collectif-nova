export type Modele = {
  numero: 1 | 2 | 3 | 4 | 5;
  chemin: string;
  titre: string;
  sujet: string;
  genre: string;
};

/** Titres de travail : changeables sans rien casser (aucun identifiant technique ne les utilise). */
export const MODELES: readonly Modele[] = [
  { numero: 1, chemin: "/modele-1", titre: "L'Étoile invitée", sujet: "Dans la Couronne boréale, une étoile se prépare à se rallumer.", genre: "Récit à lire" },
  { numero: 2, chemin: "/modele-2", titre: "Poste Nova", sujet: "Tenir un microréseau électrique en équilibre, relié au grand réseau ou seul.", genre: "Tableau de bord" },
  { numero: 3, chemin: "/modele-3", titre: "Murmuration", sujet: "Trois règles simples, mille agents, et l'ordre qui apparaît.", genre: "Simulateur" },
  { numero: 4, chemin: "/modele-4", titre: "Nova-µ", sujet: "Une trousse à souder qui compte les particules venues du ciel.", genre: "Vitrine de produit" },
  { numero: 5, chemin: "/modele-5", titre: "Étalon", sujet: "Mesurer ce que valent les modèles de langage sur sa propre machine.", genre: "Appli de mesure" },
];
