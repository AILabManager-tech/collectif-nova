/* Étalon : logique pure (calcul de mémoire, verdicts, tri, filtres, comparaison, validation). Aucune dépendance à React. */
import brut from "./donnees/m5-mesures.json";

export type Modele = {
  id: string;
  nom: string;
  parametres_G: number;
  couches: number;
  tetesKV: number;
  dimTete: number;
  contexteMax: number;
};
export type Quant = { id: string; bitsParPoids: number };
export type Machine = { id: string; nom: string; carte_Go: number; carteUtile_Go: number; systemeUtile_Go: number };
export type Mesure = {
  id: number;
  modele: string;
  quant: string;
  machine: string;
  contexte: number;
  passes: [number, number, number];
  premierJeton_ms: number;
  memoire_Go: number;
  par: string;
  /** Mesures d'exemple : âge fixe en jours. */
  ilYaJours?: number;
  /** Mesures de l'utilisateur : horodatage en millisecondes. */
  ts?: number;
  locale?: boolean;
};

export const MODELES = brut.modeles as Modele[];
export const QUANTS = brut.quantifications as Quant[];
export const MACHINES = brut.machines as Machine[];
export const CONTEXTES = brut.calcul.contextes as number[];
export const MESURES_EXEMPLE = brut.mesures as unknown as Mesure[];
export const TEMOINS = brut.calcul.temoins;

export const modeleDe = (id: string) => MODELES.find((m) => m.id === id);
export const quantDe = (id: string) => QUANTS.find((q) => q.id === id);
export const machineDe = (id: string) => MACHINES.find((m) => m.id === id);

const JOUR = 86_400_000;

/* ---------- Mise en forme (français du Québec) ---------- */

const NBSP = " ";
const MOINS = "−";

/** Nombre avec virgule décimale et espace insécable entre les milliers. */
export function nombre(x: number, decimales = 0): string {
  const [e, d] = Math.abs(x).toFixed(decimales).split(".");
  const entier = (e ?? "0").replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  return (x < 0 ? MOINS : "") + entier + (d ? "," + d : "");
}
export const go = (x: number, d = 2) => nombre(x, d);

/** Analyse un nombre saisi : accepte la virgule, les espaces, rejette le reste. Renvoie NaN si illisible. */
export function lireNombre(texte: string): number {
  const t = texte.trim().replace(/[\s  ]/g, "").replace(",", ".");
  if (!/^\d*\.?\d+$|^\d+\.$/.test(t)) return NaN;
  return Number(t);
}

export function ilYa(jours: number): string {
  if (jours < 1) return "aujourd'hui";
  return `il y a ${Math.floor(jours)} j`;
}

/* ---------- Calcul de mémoire ---------- */

export type Memoire = { poids: number; cache: number; surcharge: number; total: number };

export const poidsGo = (m: Modele, q: Quant) => (m.parametres_G * q.bitsParPoids) / 8;
export const cacheGo = (m: Modele, contexte: number) => (2 * m.couches * contexte * m.tetesKV * m.dimTete * 2) / 1e9;
export const surchargeGo = (poids: number) => 0.5 + 0.02 * poids;

export function memoire(m: Modele, q: Quant, contexte: number): Memoire {
  const poids = poidsGo(m, q);
  const cache = cacheGo(m, contexte);
  const surcharge = surchargeGo(poids);
  return { poids, cache, surcharge, total: poids + cache + surcharge };
}

export type Verdict =
  | { type: "entier"; marge: number }
  | { type: "partie"; couches: number; sur: number }
  | { type: "non"; manque: number };

/** `total ≤ carte utile` : entier. Sinon `total ≤ carte + système` : en partie. Sinon : non. */
export function verdict(mem: Memoire, m: Modele, machine: Machine): Verdict {
  const { carteUtile_Go: carte, systemeUtile_Go: sys } = machine;
  if (mem.total <= carte) return { type: "entier", marge: carte - mem.total };
  if (mem.total <= carte + sys) return { type: "partie", couches: couchesSurCarte(mem, m, machine), sur: m.couches };
  return { type: "non", manque: mem.total - carte - sys };
}

/** Partie entière de `couches × (carte − cache − surcharge) ÷ poids`, bornée entre 0 et le nombre de couches. */
export function couchesSurCarte(mem: Memoire, m: Modele, machine: Machine): number {
  const brut = (m.couches * (machine.carteUtile_Go - mem.cache - mem.surcharge)) / mem.poids;
  return Math.min(m.couches, Math.max(0, Math.floor(brut + 1e-9)));
}

export function phraseVerdict(v: Verdict): string {
  if (v.type === "entier") return `Tient en entier sur la carte. Marge : ${go(v.marge)} Go.`;
  if (v.type === "partie")
    return `Tient en partie : ${v.couches} couches sur ${v.sur} sur la carte, le reste sur le processeur. Attendre une vitesse nettement plus basse.`;
  return `Ne tient pas. Il manque ${go(v.manque)} Go.`;
}

export type Suggestion = { type: "contexte"; contexte: number } | { type: "quant"; quant: string };

const tientEnEntier = (m: Modele, q: Quant, c: number, machine: Machine) =>
  verdict(memoire(m, q, c), m, machine).type === "entier";

/** Quand ça ne tient pas en entier : d'abord un contexte plus court, puis une quantification plus légère. */
export function suggestion(m: Modele, q: Quant, contexte: number, machine: Machine): Suggestion | null {
  if (tientEnEntier(m, q, contexte, machine)) return null;
  for (const c of [...CONTEXTES].reverse())
    if (c < contexte && tientEnEntier(m, q, c, machine)) return { type: "contexte", contexte: c };
  const plus = [...QUANTS].filter((x) => x.bitsParPoids < q.bitsParPoids).sort((a, b) => b.bitsParPoids - a.bitsParPoids);
  for (const x of plus) if (tientEnEntier(m, x, contexte, machine)) return { type: "quant", quant: x.id };
  return null;
}

export function phraseSuggestion(s: Suggestion | null): string {
  if (!s) return "Aucun contexte plus court ni aucune quantification plus légère ne le fait tenir en entier sur cette machine.";
  if (s.type === "contexte") return `Avec un contexte de ${nombre(s.contexte)} jetons, le modèle tient en entier.`;
  return `Avec ${s.quant}, le modèle tient en entier.`;
}

/** Plus grand cran de contexte permis par le modèle. */
export const contextesPermis = (m: Modele) => CONTEXTES.filter((c) => c <= m.contexteMax);

/* ---------- Passes ---------- */

export function mediane(passes: readonly number[]): number {
  const t = [...passes].sort((a, b) => a - b);
  return t[Math.floor(t.length / 2)] ?? 0;
}
/** (max − min) ÷ médiane, en fraction. */
export function ecart(passes: readonly number[]): number {
  const med = mediane(passes);
  if (!med) return 0;
  return (Math.max(...passes) - Math.min(...passes)) / med;
}
export const pct = (x: number, d = 1) => `${nombre(x * 100, d)}${NBSP}%`;

/* ---------- Table : tri et filtres ---------- */

export type Colonne = "modele" | "quant" | "machine" | "contexte" | "jetons" | "premier" | "memoire" | "par" | "quand";
export type Tri = { col: Colonne; dir: "asc" | "desc" };

export const jetonsS = (m: Mesure) => mediane(m.passes);
export const ageJours = (m: Mesure, maintenant: number) =>
  m.locale && m.ts !== undefined ? Math.max(0, (maintenant - m.ts) / JOUR) : (m.ilYaJours ?? 0);

function cle(m: Mesure, col: Colonne, maintenant: number): number | string {
  switch (col) {
    case "modele": return modeleDe(m.modele)?.nom ?? m.modele;
    case "quant": return quantDe(m.quant)?.bitsParPoids ?? 0;
    case "machine": return machineDe(m.machine)?.nom ?? m.machine;
    case "contexte": return m.contexte;
    case "jetons": return jetonsS(m);
    case "premier": return m.premierJeton_ms;
    case "memoire": return m.memoire_Go;
    case "par": return m.par;
    case "quand": return ageJours(m, maintenant);
  }
}

export function trier(mesures: readonly Mesure[], tri: Tri, maintenant: number): Mesure[] {
  const sens = tri.dir === "asc" ? 1 : -1;
  return [...mesures].sort((a, b) => {
    const x = cle(a, tri.col, maintenant);
    const y = cle(b, tri.col, maintenant);
    const c = typeof x === "string" && typeof y === "string" ? x.localeCompare(y, "fr-CA") : (x as number) - (y as number);
    return c !== 0 ? c * sens : b.id - a.id;
  });
}

export type Filtres = { q: string; modele: string; machine: string; tient: boolean };
export const FILTRES_VIDES: Filtres = { q: "", modele: "", machine: "", tient: false };
export const filtresActifs = (f: Filtres) => Boolean(f.q.trim() || f.modele || f.machine || f.tient);

export const plier = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function tientSurLaCarte(m: Mesure): boolean {
  const mod = modeleDe(m.modele);
  const q = quantDe(m.quant);
  const mac = machineDe(m.machine);
  if (!mod || !q || !mac) return false;
  return verdict(memoire(mod, q, m.contexte), mod, mac).type === "entier";
}

export function filtrer(mesures: readonly Mesure[], f: Filtres): Mesure[] {
  const q = plier(f.q.trim());
  return mesures.filter((m) => {
    if (f.modele && m.modele !== f.modele) return false;
    if (f.machine && m.machine !== f.machine) return false;
    if (f.tient && !tientSurLaCarte(m)) return false;
    if (q) {
      const texte = plier([modeleDe(m.modele)?.nom, m.quant, machineDe(m.machine)?.nom, m.par].join(" "));
      if (!q.split(/\s+/).every((mot) => texte.includes(mot))) return false;
    }
    return true;
  });
}

/* ---------- Comparer ---------- */

export type LigneComparaison = {
  cle: string;
  libelle: string;
  valeurs: string[];
  /** Écart avec la première colonne, déjà formaté (vide pour la première et pour les lignes non numériques). */
  ecarts: string[];
  /** Colonnes qui portent la meilleure valeur. */
  meilleures: number[];
};

export const ecartRelatif = (v: number, ref: number) => (ref === 0 ? 0 : (v - ref) / ref);
export function formaterEcart(r: number): string {
  const n = Math.round(Math.abs(r) * 100);
  if (n === 0) return `0${NBSP}%`;
  return `${r > 0 ? "+" : MOINS}${NBSP}${n}${NBSP}%`;
}

export function comparer(mesures: readonly Mesure[]): LigneComparaison[] {
  const num = (cle: string, libelle: string, val: (m: Mesure) => number, fmt: (x: number) => string, meilleur?: "haut" | "bas"): LigneComparaison => {
    const v = mesures.map(val);
    let meilleures: number[] = [];
    if (meilleur && v.length > 1) {
      const cible = meilleur === "haut" ? Math.max(...v) : Math.min(...v);
      meilleures = v.flatMap((x, i) => (x === cible ? [i] : []));
    }
    return { cle, libelle, valeurs: v.map(fmt), ecarts: v.map((x, i) => (i === 0 ? "" : formaterEcart(ecartRelatif(x, v[0] ?? 0)))), meilleures };
  };
  const txt = (cle: string, libelle: string, val: (m: Mesure) => string): LigneComparaison => ({
    cle, libelle, valeurs: mesures.map(val), ecarts: mesures.map(() => ""), meilleures: [],
  });
  return [
    txt("modele", "Modèle", (m) => modeleDe(m.modele)?.nom ?? m.modele),
    txt("quant", "Quantification", (m) => m.quant),
    txt("machine", "Machine", (m) => machineDe(m.machine)?.nom ?? m.machine),
    num("contexte", "Contexte", (m) => m.contexte, (x) => nombre(x)),
    num("jetons", "Jetons par seconde", jetonsS, (x) => nombre(x, 1), "haut"),
    num("premier", "Premier jeton", (m) => m.premierJeton_ms, (x) => `${nombre(x)}${NBSP}ms`, "bas"),
    num("memoire", "Mémoire", (m) => m.memoire_Go, (x) => `${go(x, 1)}${NBSP}Go`, "bas"),
    txt("par", "Mesuré par", (m) => m.par),
  ];
}

/* ---------- Soumettre ---------- */

export type Saisie = {
  modele: string; quant: string; machine: string; contexte: string;
  p1: string; p2: string; p3: string; premier: string; memoire: string; par: string;
};
export const SAISIE_VIDE: Saisie = { modele: "", quant: "", machine: "", contexte: "", p1: "", p2: "", p3: "", premier: "", memoire: "", par: "" };

export type Validation = {
  erreurs: Partial<Record<keyof Saisie | "passes", string>>;
  avertissements: string[];
  mediane: number | null;
  ecart: number | null;
  calcule: number | null;
  valeur: Omit<Mesure, "id" | "ts" | "locale"> | null;
};

export const MSG_NOMBRE = "Entrer un nombre plus grand que zéro.";
export const MSG_PASSES = "Les trois passes sont requises.";
export const MSG_PAR = "Indiquer qui a mesuré.";
export const SEUIL_ECART = 0.15;
export const SEUIL_MEMOIRE = 0.25;

export function valider(s: Saisie): Validation {
  const erreurs: Validation["erreurs"] = {};
  if (!modeleDe(s.modele)) erreurs.modele = "Choisir un modèle.";
  if (!quantDe(s.quant)) erreurs.quant = "Choisir une quantification.";
  if (!machineDe(s.machine)) erreurs.machine = "Choisir une machine.";
  const positif = (t: string) => {
    const n = lireNombre(t);
    return Number.isFinite(n) && n > 0 ? n : null;
  };
  const contexte = positif(s.contexte);
  if (contexte === null) erreurs.contexte = MSG_NOMBRE;
  else if (!Number.isInteger(contexte)) erreurs.contexte = "Entrer un nombre entier de jetons.";
  else {
    const mod = modeleDe(s.modele);
    if (mod && contexte > mod.contexteMax) erreurs.contexte = `Ce modèle ne dépasse pas ${nombre(mod.contexteMax)} jetons.`;
  }
  const passesTexte = [s.p1, s.p2, s.p3];
  const passes = passesTexte.map(positif);
  const vides = passesTexte.some((t) => t.trim() === "");
  if (vides) erreurs.passes = MSG_PASSES;
  else if (passes.some((p) => p === null)) erreurs.passes = MSG_NOMBRE;
  const premier = positif(s.premier);
  if (premier === null) erreurs.premier = MSG_NOMBRE;
  const memoireMesuree = positif(s.memoire);
  if (memoireMesuree === null) erreurs.memoire = MSG_NOMBRE;
  if (!s.par.trim()) erreurs.par = MSG_PAR;

  const ok3 = passes.every((p): p is number => p !== null);
  const med = ok3 ? mediane(passes as number[]) : null;
  const ec = ok3 ? ecart(passes as number[]) : null;
  const avertissements: string[] = [];
  if (ec !== null && ec > SEUIL_ECART) avertissements.push("Passes trop dispersées. Refaire la mesure machine au repos.");
  const mod = modeleDe(s.modele);
  const q = quantDe(s.quant);
  let calcule: number | null = null;
  if (mod && q && contexte !== null && Number.isInteger(contexte)) {
    calcule = memoire(mod, q, contexte).total;
    if (memoireMesuree !== null && Math.abs(memoireMesuree - calcule) / calcule > SEUIL_MEMOIRE)
      avertissements.push(`Mémoire loin de l'estimation (${go(calcule, 1)} Go calculés). Vérifier le contexte et la quantification.`);
  }
  const valide = Object.keys(erreurs).length === 0 && ok3 && contexte !== null && premier !== null && memoireMesuree !== null;
  return {
    erreurs, avertissements, mediane: med, ecart: ec, calcule,
    valeur: valide
      ? {
          modele: s.modele, quant: s.quant, machine: s.machine, contexte,
          passes: passes as [number, number, number], premierJeton_ms: premier, memoire_Go: memoireMesuree, par: s.par.trim(),
        }
      : null,
  };
}

/* ---------- Mesures locales (stockage navigateur) ---------- */

export const CLE_MESURES = "nova-m5-mesures";

export function lireLocales(texte: string | null): Mesure[] {
  if (!texte) return [];
  try {
    const t: unknown = JSON.parse(texte);
    if (!Array.isArray(t)) return [];
    return t.flatMap((x): Mesure[] => {
      const m = x as Partial<Mesure>;
      const ok =
        typeof m?.id === "number" && typeof m.modele === "string" && typeof m.quant === "string" && typeof m.machine === "string" &&
        typeof m.contexte === "number" && Array.isArray(m.passes) && m.passes.length === 3 && m.passes.every((p) => typeof p === "number") &&
        typeof m.premierJeton_ms === "number" && typeof m.memoire_Go === "number" && typeof m.par === "string" &&
        modeleDe(m.modele) && quantDe(m.quant) && machineDe(m.machine);
      return ok ? [{ ...(m as Mesure), locale: true, ts: typeof m.ts === "number" ? m.ts : Date.now() }] : [];
    });
  } catch {
    return [];
  }
}

export const prochainId = (locales: readonly Mesure[]) => Math.max(100, ...locales.map((m) => m.id)) + 1;

export const commandeMesure = (m: Mesure) =>
  `llama-bench -m ${m.modele}-${m.quant}.gguf -c ${m.contexte} -ngl 99 -r 3 -p 512 -n 128`;
export const COMMANDE_REFERENCE = "llama-bench -m modele.gguf -c 8192 -ngl 99 -r 3 -p 512 -n 128";
