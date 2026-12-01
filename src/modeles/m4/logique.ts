import donnees from "./donnees/m4-trousse.json";

/* Logique pure du Modèle 4 : aucune dépendance au navigateur, tout se teste hors écran. */

export type Option = { id: string; nom: string; prix: number; detail: string };
export type Piece = { rep: string; piece: string; qte: number; categorie: string; etape: number };
export type Etape = { n: number; titre: string; minutes: number; gestes: string[]; erreur: string };

export const PRIX = donnees.prix;
export const OPTIONS: Option[] = donnees.prix.options;
export const NOMENCLATURE: Piece[] = donnees.nomenclature;
export const ETAPES: Etape[] = donnees.etapes;
export const TAUX_ATTENDU = donnees.produit.tauxAttendu_parMin;

/* ------------------------------------------------------------------ prix */

export type Devis = { quantite: number; brut: number; rabais: number; total: number; remise: boolean };

/** quantité × (120 + options cochées) ; dès 5 trousses, 10 % sur le tout, arrondi au dollar. */
export function devis(quantite: number, options: string[]): Devis {
  const q = Math.trunc(quantite);
  const extra = OPTIONS.filter((o) => options.includes(o.id)).reduce((s, o) => s + o.prix, 0);
  const brut = q * (PRIX.trousse + extra);
  const remise = q >= PRIX.rabaisClasse.aPartirDe;
  const rabais = remise ? Math.round((brut * PRIX.rabaisClasse.pourcent) / 100) : 0;
  return { quantite: q, brut, rabais, total: brut - rabais, remise };
}

export function quantiteValide(q: number): boolean {
  return Number.isInteger(q) && q >= 1 && q <= PRIX.quantiteMax;
}

export const dollars = (n: number) => `${n.toLocaleString("fr-CA").replace(/ | /g, " ")} $`;

/* --------------------------------------------------------- inclinaison */

/** taux attendu = 25 × cos²(angle), une décimale. */
export function tauxIncline(angleDeg: number): number {
  const c = Math.cos((angleDeg * Math.PI) / 180);
  return Math.round(TAUX_ATTENDU * c * c * 10) / 10;
}

/** Virgule décimale française : 12,5. */
export const decimale = (n: number, d = 1) => n.toFixed(d).replace(".", ",");

/* ------------------------------------------------------------- compteur */

/** Un coup tombe à chaque tranche de 100 ms avec la probabilité taux / 600 (processus de Poisson). */
export function coupTombe(tauxParMin: number, hasard: () => number): boolean {
  return hasard() < tauxParMin / 600;
}

/** Taux affiché = coups des 60 dernières secondes (horodatages en ms). */
export function tauxGlissant(coups: number[], maintenant: number): number {
  const depuis = maintenant - 60_000;
  return coups.filter((t) => t > depuis && t <= maintenant).length;
}

export const duree = (secondes: number) => {
  const s = Math.max(0, Math.floor(secondes));
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
};

export const quatreChiffres = (n: number) => String(Math.min(9999, Math.max(0, n))).padStart(4, "0");

/* ---------------------------------------------------------------- guide */

export const TOTAL_GESTES = ETAPES.reduce((s, e) => s + e.gestes.length, 0);

/** Cases cochées : clés "étape-geste". */
export type Cases = Record<string, boolean>;
export const cle = (etape: number, geste: number) => `${etape}-${geste}`;

export function gestesFaits(cases: Cases): number {
  let n = 0;
  for (const e of ETAPES) e.gestes.forEach((_, i) => { if (cases[cle(e.n, i)]) n++; });
  return n;
}

export function etapeTerminee(cases: Cases, etape: number): boolean {
  const e = ETAPES.find((x) => x.n === etape);
  return !!e && e.gestes.every((_, i) => cases[cle(etape, i)]);
}

/** minutes restantes = somme des durées des étapes non terminées. */
export function minutesRestantes(cases: Cases): number {
  return ETAPES.filter((e) => !etapeTerminee(cases, e.n)).reduce((s, e) => s + e.minutes, 0);
}

export function premiereEtapeOuverte(cases: Cases): number {
  return ETAPES.find((e) => !etapeTerminee(cases, e.n))?.n ?? ETAPES.length;
}

/** Relit un état enregistré sans jamais faire confiance à son contenu. */
export function lireCases(brut: string | null): Cases {
  if (!brut) return {};
  try {
    const o = JSON.parse(brut) as unknown;
    if (!o || typeof o !== "object") return {};
    const sortie: Cases = {};
    for (const e of ETAPES) e.gestes.forEach((_, i) => {
      if ((o as Record<string, unknown>)[cle(e.n, i)] === true) sortie[cle(e.n, i)] = true;
    });
    return sortie;
  } catch {
    return {};
  }
}

/* --------------------------------------------------------- nomenclature */

export const FAMILLES = ["Détection", "Carte", "Alimentation", "Amplification", "Numérique", "Interface", "Accessoires"] as const;
export type Tri = "rep" | "piece" | "qte" | "etape";

export const totalQuantites = (l: Piece[] = NOMENCLATURE) => l.reduce((s, p) => s + p.qte, 0);

const norme = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function filtrer(liste: Piece[], recherche: string, famille: string): Piece[] {
  const q = norme(recherche.trim());
  return liste.filter((p) => {
    if (famille !== "Toutes" && p.categorie !== famille) return false;
    if (!q) return true;
    return norme(`${p.rep} ${p.piece} ${p.categorie}`).includes(q);
  });
}

export function trier(liste: Piece[], tri: Tri, descendant = false): Piece[] {
  const sens = descendant ? -1 : 1;
  const cmp = (a: Piece, b: Piece) => {
    if (tri === "qte") return a.qte - b.qte;
    if (tri === "etape") return a.etape - b.etape;
    if (tri === "rep") return a.rep.localeCompare(b.rep, "fr", { numeric: true });
    return a.piece.localeCompare(b.piece, "fr");
  };
  return [...liste].map((p, i) => ({ p, i })).sort((x, y) => sens * cmp(x.p, y.p) || x.i - y.i).map((x) => x.p);
}

/* ------------------------------------------------------ formulaire */

export type Erreurs = Partial<Record<"nom" | "courriel" | "quantite", string>>;

export function valider(v: { nom: string; courriel: string; quantite: number }): Erreurs {
  const e: Erreurs = {};
  if (!v.nom.trim()) e.nom = "Indiquez votre nom.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.courriel.trim())) e.courriel = "Cette adresse de courriel n'est pas valide.";
  if (!quantiteValide(v.quantite)) e.quantite = "Choisissez une quantité entre 1 et 10.";
  return e;
}

export const prenom = (nom: string) => nom.trim().split(/\s+/)[0] ?? "";

export function recapitulatif(nom: string, quantite: number, options: string[]): string {
  const d = devis(quantite, options);
  const noms = OPTIONS.filter((o) => options.includes(o.id)).map((o) => o.nom.toLowerCase());
  const opts = noms.length ? noms.join(", ") : "sans option";
  return `C'est noté, ${prenom(nom)}. ${quantite} ${quantite > 1 ? "trousses" : "trousse"}, ${opts}, total ${d.total} $.`;
}
