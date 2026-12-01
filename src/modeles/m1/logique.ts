/** Logique pure du Modèle 1 : testée hors navigateur. */

export type Point = { jour: number; mag: number };
export type Seuil = { jusqua: number; phrase: string };

/** Magnitude au jour `j` : interpolation linéaire entre les deux points voisins (bornée aux extrémités). */
export function magnitudeAuJour(courbe: readonly Point[], j: number): number {
  const premier = courbe[0];
  const dernier = courbe[courbe.length - 1];
  if (!premier || !dernier) throw new Error("Courbe vide");
  if (j <= premier.jour) return premier.mag;
  if (j >= dernier.jour) return dernier.mag;
  for (let i = 1; i < courbe.length; i++) {
    const b = courbe[i]!;
    const a = courbe[i - 1]!;
    if (j <= b.jour) {
      const t = (j - a.jour) / (b.jour - a.jour);
      return a.mag + t * (b.mag - a.mag);
    }
  }
  return dernier.mag;
}

/** Rapport d'éclat entre deux magnitudes : 100^((m1 - m2) / 5). */
export function rapportEclat(m1: number, m2: number): number {
  return Math.pow(100, (m1 - m2) / 5);
}

/** Arrondi à 2 chiffres significatifs. */
export function deuxChiffres(n: number): number {
  return Number(n.toPrecision(2));
}

const ESPACE_FINE = " ";

/** Nombre à la française : espace fine entre les milliers, virgule décimale. */
export function nombreFr(n: number, decimales = 0): string {
  const [entier = "", frac] = Math.abs(n).toFixed(decimales).split(".");
  const groupe = entier.replace(/\B(?=(\d{3})+(?!\d))/g, ESPACE_FINE);
  return (n < 0 ? "−" : "") + groupe + (frac ? "," + frac : "");
}

/** Phrase sous le curseur : "{n} fois plus brillante qu'au repos". */
export function phraseRapport(mag: number, repos: number): string {
  const r = rapportEclat(repos, mag);
  if (r < 1.5) return "Éclat habituel de l'étoile.";
  const n = deuxChiffres(r);
  return `${nombreFr(n, n < 10 && !Number.isInteger(n) ? 1 : 0)} fois plus brillante qu'au repos`;
}

/** Phrase de visibilité : premier seuil dont `jusqua` couvre la magnitude. */
export function phraseVisibilite(mag: number, seuils: readonly Seuil[]): string {
  const s = seuils.find((x) => mag <= x.jusqua) ?? seuils[seuils.length - 1];
  return s ? s.phrase : "";
}

/** Projection plane simple centrée sur (ad0, dec0) : nord en haut, est à gauche. */
export function projeter(
  ad_h: number,
  dec_deg: number,
  centre: { ad_h: number; dec_deg: number },
  degreEnPx: number,
  origine: { x: number; y: number },
): { x: number; y: number } {
  const k = Math.cos((centre.dec_deg * Math.PI) / 180);
  const dx = (centre.ad_h - ad_h) * 15 * k;
  const dy = centre.dec_deg - dec_deg;
  return { x: origine.x + dx * degreEnPx, y: origine.y + dy * degreEnPx };
}

/** Rayon proportionnel à (6 - magnitude), avec un plancher pour les astres très faibles. */
export function rayonEtoile(mag: number, facteur = 1.5, plancher = 2): number {
  return Math.max(plancher, (6 - mag) * facteur);
}

/** Fraction de lecture de 0 à 1. */
export function fractionLecture(defilement: number, hauteurTotale: number, hauteurFenetre: number): number {
  const course = hauteurTotale - hauteurFenetre;
  if (course <= 0) return 0;
  return Math.min(1, Math.max(0, defilement / course));
}

/** "21:40" devient "21 h 40". */
export function heureFr(h: string): string {
  const m = /^(\d{2}):(\d{2})$/.exec(h);
  return m ? `${Number(m[1])} h ${m[2]}` : h;
}

export type Champs = { date: string; heure: string; vu: string; ciel: string; remarque: string };
export type Erreurs = Partial<Record<keyof Champs, string>>;

/** Validation du carnet. `aujourdhui` au format AAAA-MM-JJ. */
export function validerObservation(c: Champs, aujourdhui: string): Erreurs {
  const e: Erreurs = {};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.date)) e.date = "* Indiquez la date.";
  else if (c.date > aujourdhui) e.date = "* Choisissez une date passée ou celle d'aujourd'hui.";
  if (!/^\d{2}:\d{2}$/.test(c.heure)) e.heure = "* Indiquez l'heure.";
  if (!c.vu) e.vu = "* Choisissez ce que vous voyez.";
  if (!c.ciel) e.ciel = "* Choisissez l'état du ciel.";
  if (c.remarque.length > 200) e.remarque = "* La remarque est limitée à 200 caractères.";
  return e;
}

/** Date locale AAAA-MM-JJ, décalée de `jours` jours dans le passé. */
export function dateIlYa(jours: number, base: Date): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() - jours);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
