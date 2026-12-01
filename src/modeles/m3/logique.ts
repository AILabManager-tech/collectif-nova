/**
 * Logique pure du Modèle 3 (Murmuration) : modèle de Reynolds, modèle de Vicsek, mesures.
 * Aucune dépendance au navigateur ; tableaux typés pour tenir 1 500 agents à 60 images par seconde.
 */
import D from "./donnees/m3-prereglages.json";

export type Voisins = "portee" | "7proches";
export type Bords = "tore" | "murs";
export type Params = {
  separation: number; alignement: number; cohesion: number; bruit: number;
  portee: number; vitesse: number; nombre: number; voisins: Voisins; bords: Bords;
};
export type Monde = { n: number; w: number; h: number; x: Float64Array; y: Float64Array; vx: Float64Array; vy: Float64Array };
export type Rond = { x: number; y: number; r: number };
export type Predateur = { x: number; y: number; vx: number; vy: number };

export const C = D.constantes;
export const BORNES = D.bornes;
export const DEPART = D.depart as Params & { trainees: boolean };
export const ESPECES = D.especes as (Omit<Params, "bords"> & { id: string; nom: string })[];

/** Générateur pseudo-aléatoire reproductible (mulberry32). */
export function aleatoire(graine: number): () => number {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const mod = (v: number, m: number) => ((v % m) + m) % m;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

export function creerMonde(n: number, w: number, h: number, vitesse: number, rand: () => number): Monde {
  const m: Monde = { n, w, h, x: new Float64Array(n), y: new Float64Array(n), vx: new Float64Array(n), vy: new Float64Array(n) };
  for (let i = 0; i < n; i++) placer(m, i, vitesse, rand);
  return m;
}

function placer(m: Monde, i: number, vitesse: number, rand: () => number): void {
  const a = rand() * Math.PI * 2;
  m.x[i] = rand() * m.w;
  m.y[i] = rand() * m.h;
  m.vx[i] = Math.cos(a) * vitesse;
  m.vy[i] = Math.sin(a) * vitesse;
}

/** Redistribue tous les agents au hasard. */
export function redistribuer(m: Monde, vitesse: number, rand: () => number): void {
  for (let i = 0; i < m.n; i++) placer(m, i, vitesse, rand);
}

/** Change le nombre d'agents en gardant les premiers. */
export function ajusterNombre(m: Monde, n: number, vitesse: number, rand: () => number): Monde {
  if (n === m.n) return m;
  const s = creerMonde(n, m.w, m.h, vitesse, rand);
  const k = Math.min(n, m.n);
  s.x.set(m.x.subarray(0, k)); s.y.set(m.y.subarray(0, k)); s.vx.set(m.vx.subarray(0, k)); s.vy.set(m.vy.subarray(0, k));
  return s;
}

/** Dimensionne le monde : en tore, replie ; en murs, ramène dans la toile. */
export function redimensionner(m: Monde, w: number, h: number): void {
  m.w = w; m.h = h;
  for (let i = 0; i < m.n; i++) { m.x[i] = clamp(m.x[i]!, 0, w - 1e-6); m.y[i] = clamp(m.y[i]!, 0, h - 1e-6); }
}

/* ---------- Grille spatiale ---------- */

type Grille = { head: Int32Array; next: Int32Array; cols: number; rows: number; taille: number };

export function construireGrille(m: Monde, taille: number): Grille {
  const cols = Math.max(1, Math.floor(m.w / taille));
  const rows = Math.max(1, Math.floor(m.h / taille));
  const head = new Int32Array(cols * rows).fill(-1);
  const next = new Int32Array(m.n);
  const cw = m.w / cols, ch = m.h / rows;
  for (let i = 0; i < m.n; i++) {
    const c = Math.min(cols - 1, Math.floor(m.x[i]! / cw));
    const r = Math.min(rows - 1, Math.floor(m.y[i]! / ch));
    const k = r * cols + c;
    next[i] = head[k]!;
    head[k] = i;
  }
  return { head, next, cols, rows, taille };
}

const cellule = (g: Grille, m: Monde, x: number, y: number) => ({
  c: Math.min(g.cols - 1, Math.floor(x / (m.w / g.cols))),
  r: Math.min(g.rows - 1, Math.floor(y / (m.h / g.rows))),
});

/** Appelle `f(j)` pour chaque agent des cases voisines (anneau de rayon `anneau`). */
function parcourir(g: Grille, m: Monde, i: number, tore: boolean, anneau: number, f: (j: number) => void): void {
  const { c, r } = cellule(g, m, m.x[i]!, m.y[i]!);
  const vus = new Set<number>();
  for (let dr = -anneau; dr <= anneau; dr++) {
    for (let dc = -anneau; dc <= anneau; dc++) {
      let rr = r + dr, cc = c + dc;
      if (tore) { rr = mod(rr, g.rows); cc = mod(cc, g.cols); }
      else if (rr < 0 || cc < 0 || rr >= g.rows || cc >= g.cols) continue;
      const k = rr * g.cols + cc;
      if (vus.has(k)) continue;
      vus.add(k);
      for (let j = g.head[k]!; j !== -1; j = g.next[j]!) if (j !== i) f(j);
    }
  }
}

function ecart(a: number, b: number, taille: number, tore: boolean): number {
  let d = b - a;
  if (tore) { if (d > taille / 2) d -= taille; else if (d < -taille / 2) d += taille; }
  return d;
}

/* ---------- Mesures ---------- */

/** Polarisation : longueur de la moyenne des vitesses unitaires, de 0 à 1. */
export function ordre(m: Monde): number {
  let sx = 0, sy = 0;
  for (let i = 0; i < m.n; i++) {
    const v = Math.hypot(m.vx[i]!, m.vy[i]!) || 1;
    sx += m.vx[i]! / v; sy += m.vy[i]! / v;
  }
  return m.n ? Math.hypot(sx, sy) / m.n : 0;
}

/** Nombre de groupes d'au moins `min` agents (composantes connexes à moins de `portee`). */
export function groupes(m: Monde, portee: number, min: number, tore: boolean): number {
  const g = construireGrille(m, Math.max(portee, 20));
  const parent = new Int32Array(m.n).map((_, i) => i);
  const trouver = (a: number): number => { while (parent[a] !== a) { parent[a] = parent[parent[a]!]!; a = parent[a]!; } return a; };
  const p2 = portee * portee;
  for (let i = 0; i < m.n; i++) {
    parcourir(g, m, i, tore, 1, (j) => {
      if (j < i) return;
      const dx = ecart(m.x[i]!, m.x[j]!, m.w, tore), dy = ecart(m.y[i]!, m.y[j]!, m.h, tore);
      if (dx * dx + dy * dy <= p2) { const a = trouver(i), b = trouver(j); if (a !== b) parent[a] = b; }
    });
  }
  const taille = new Map<number, number>();
  for (let i = 0; i < m.n; i++) { const r = trouver(i); taille.set(r, (taille.get(r) ?? 0) + 1); }
  let n = 0;
  for (const t of taille.values()) if (t >= min) n++;
  return n;
}

/** Moyenne de la distance au plus proche voisin (px). */
export function distanceVoisin(m: Monde, tore: boolean): number {
  if (m.n < 2) return 0;
  const g = construireGrille(m, 40);
  let total = 0;
  for (let i = 0; i < m.n; i++) {
    let best = Infinity;
    for (let anneau = 1; anneau <= 4 && best === Infinity; anneau++) {
      parcourir(g, m, i, tore, anneau, (j) => {
        const dx = ecart(m.x[i]!, m.x[j]!, m.w, tore), dy = ecart(m.y[i]!, m.y[j]!, m.h, tore);
        const d = dx * dx + dy * dy;
        if (d < best) best = d;
      });
    }
    if (best === Infinity) {
      for (let j = 0; j < m.n; j++) if (j !== i) {
        const dx = ecart(m.x[i]!, m.x[j]!, m.w, tore), dy = ecart(m.y[i]!, m.y[j]!, m.h, tore);
        best = Math.min(best, dx * dx + dy * dy);
      }
    }
    total += Math.sqrt(best);
  }
  return total / m.n;
}

/** Les k plus proches voisins de i (recherche exhaustive : référence et tests). */
export function plusProches(m: Monde, i: number, k: number, tore: boolean): number[] {
  const l: { j: number; d: number }[] = [];
  for (let j = 0; j < m.n; j++) {
    if (j === i) continue;
    const dx = ecart(m.x[i]!, m.x[j]!, m.w, tore), dy = ecart(m.y[i]!, m.y[j]!, m.h, tore);
    l.push({ j, d: dx * dx + dy * dy });
  }
  return l.sort((a, b) => a.d - b.d).slice(0, k).map((x) => x.j);
}

/* ---------- Pas de Reynolds ---------- */

/**
 * Comptage des groupes de l'expérience 3 : une nuée compacte de 600 étourneaux ne se scinde pas durablement
 * en paquets de 5 (vérifié par simulation) ; l'expérience compte donc les paquets de 2 agents ou plus,
 * liés à 0,45 × la portée, cumulés sur 3 s dans les 15 s qui suivent le lâcher (jusqu'à 3 prédateurs).
 */
export const GROUPES_EXPERIENCE = { facteurPortee: 0.45, min: 2, cumul_s: 3, fenetre_s: 15 };

/** Multiplicateur de la fuite : elle s'ajoute après le plafond des trois règles (la peur l'emporte). */
export let FUITE = 4;
export let PANIQUE = 0.9;
export const reglerPanique = (v: number) => { PANIQUE = v; };
export const reglerFuite = (v: number) => { FUITE = v; };
const NB = 7;
const dPlusProches = new Float64Array(NB);
const iPlusProches = new Int32Array(NB);
const COS_VISION = Math.cos(((C.champDeVision_deg / 2) * Math.PI) / 180);

export function pas(m: Monde, p: Params, preds: Predateur[], obstacles: Rond[], rand: () => number): void {
  const tore = p.bords === "tore";
  const vmax = p.vitesse, vmin = vmax * 0.5;
  const g = construireGrille(m, Math.max(p.portee, 24));
  const p2 = p.portee * p.portee;
  const rsep = C.rayonSeparation * p.portee;
  const gain = 0.12 * vmax;
  const angMax = (C.bruitAngleMax_deg * Math.PI) / 180;
  const ax = new Float64Array(m.n), ay = new Float64Array(m.n);

  for (let i = 0; i < m.n; i++) {
    const xi = m.x[i]!, yi = m.y[i]!, vxi = m.vx[i]!, vyi = m.vy[i]!;
    const vi = Math.hypot(vxi, vyi) || 1;
    const hx = vxi / vi, hy = vyi / vi;
    let fx = 0, fy = 0, nVoisins = 0, sax = 0, say = 0, svx = 0, svy = 0, cx = 0, cy = 0, sepx = 0, sepy = 0;

    const accumule = (j: number, dx: number, dy: number, d2: number) => {
      nVoisins++;
      svx += m.vx[j]!; svy += m.vy[j]!;
      cx += dx; cy += dy;
      const d = Math.sqrt(d2) || 1e-6;
      if (d < rsep) { const s = (rsep / d) / d; sepx -= dx * s; sepy -= dy * s; }
    };

    if (p.voisins === "portee") {
      parcourir(g, m, i, tore, 1, (j) => {
        const dx = ecart(xi, m.x[j]!, m.w, tore), dy = ecart(yi, m.y[j]!, m.h, tore);
        const d2 = dx * dx + dy * dy;
        if (d2 > p2 || d2 === 0) return;
        if ((dx * hx + dy * hy) / Math.sqrt(d2) < COS_VISION) return; // angle mort derrière l'agent
        accumule(j, dx, dy, d2);
      });
    } else {
      let k = 0;
      for (let anneau = 1; anneau <= 3 && k < NB; anneau++) {
        k = 0;
        dPlusProches.fill(Infinity);
        parcourir(g, m, i, tore, anneau, (j) => {
          const dx = ecart(xi, m.x[j]!, m.w, tore), dy = ecart(yi, m.y[j]!, m.h, tore);
          const d2 = dx * dx + dy * dy;
          if (d2 >= dPlusProches[NB - 1]!) return;
          let q = NB - 1;
          while (q > 0 && dPlusProches[q - 1]! > d2) { dPlusProches[q] = dPlusProches[q - 1]!; iPlusProches[q] = iPlusProches[q - 1]!; q--; }
          dPlusProches[q] = d2; iPlusProches[q] = j;
        });
        for (let q = 0; q < NB; q++) if (dPlusProches[q] !== Infinity) k++;
      }
      for (let q = 0; q < NB; q++) {
        if (dPlusProches[q] === Infinity) break;
        const j = iPlusProches[q]!;
        accumule(j, ecart(xi, m.x[j]!, m.w, tore), ecart(yi, m.y[j]!, m.h, tore), dPlusProches[q]!);
      }
    }

    if (nVoisins > 0) {
      // alignement : vitesse moyenne des voisins moins la sienne, ramenée à l'échelle de la vitesse réglée
      sax += ((svx / nVoisins - vxi) / vmax) * p.alignement;
      say += ((svy / nVoisins - vyi) / vmax) * p.alignement;
      // cohésion : direction du centre des voisins
      const mx = cx / nVoisins, my = cy / nVoisins;
      const dc = Math.hypot(mx, my) || 1;
      const f = Math.min(1, dc / (p.portee * 0.5)) * p.cohesion;
      sax += (mx / dc) * f; say += (my / dc) * f;
      // séparation
      const ns = Math.hypot(sepx, sepy);
      const cap = ns > 3 ? 3 / ns : 1;
      sax += sepx * cap * p.separation; say += sepy * cap * p.separation;
    }

    // prédateurs : fuite ; la panique fait taire les règles de groupe (chacun pour soi près du danger)
    let panique = 0;
    for (const pr of preds) {
      const d0 = Math.hypot(ecart(pr.x, xi, m.w, tore), ecart(pr.y, yi, m.h, tore));
      if (d0 < C.fuitePredateur_px) panique = Math.max(panique, 1 - d0 / C.fuitePredateur_px);
    }
    if (panique > 0) { const k = 1 - PANIQUE * panique; sax *= k; say *= k; }
    for (const pr of preds) {
      const dx = ecart(pr.x, xi, m.w, tore), dy = ecart(pr.y, yi, m.h, tore);
      const d = Math.hypot(dx, dy);
      if (d < C.fuitePredateur_px && d > 0.001) { const f = FUITE * C.poidsFuite * (1 - d / C.fuitePredateur_px) + 0.5; fx += (dx / d) * f; fy += (dy / d) * f; }
    }
    // obstacles
    for (const o of obstacles) {
      const dx = ecart(o.x, xi, m.w, tore), dy = ecart(o.y, yi, m.h, tore);
      const d = Math.hypot(dx, dy) || 0.001;
      const marge = o.r + 36;
      if (d < marge) { const f = 4 * (1 - (d - o.r) / 36); sax += (dx / d) * f; say += (dy / d) * f; }
    }
    // murs
    if (!tore) {
      const b = 50;
      if (xi < b) sax += (b - xi) / b * 3; else if (xi > m.w - b) sax -= (xi - (m.w - b)) / b * 3;
      if (yi < b) say += (b - yi) / b * 3; else if (yi > m.h - b) say -= (yi - (m.h - b)) / b * 3;
    }
    const na = Math.hypot(sax, say);
    if (na > 3) { sax = (sax / na) * 3; say = (say / na) * 3; }
    ax[i] = (sax + fx) * gain; ay[i] = (say + fy) * gain;
  }

  for (let i = 0; i < m.n; i++) {
    let vx = m.vx[i]! + ax[i]!, vy = m.vy[i]! + ay[i]!;
    // bruit : rotation de la vitesse d'un angle au hasard dans ±(bruit × 45°)
    if (p.bruit > 0) {
      const a = (rand() * 2 - 1) * p.bruit * angMax;
      const c = Math.cos(a), s = Math.sin(a);
      const nx = vx * c - vy * s; vy = vx * s + vy * c; vx = nx;
    }
    let v = Math.hypot(vx, vy);
    if (v < 1e-9) { const a = rand() * Math.PI * 2; vx = Math.cos(a); vy = Math.sin(a); v = 1; }
    const vv = clamp(v, vmin, vmax);
    vx = (vx / v) * vv; vy = (vy / v) * vv;
    m.vx[i] = vx; m.vy[i] = vy;
    let x = m.x[i]! + vx, y = m.y[i]! + vy;
    if (tore) { x = mod(x, m.w); y = mod(y, m.h); }
    else {
      if (x < 0) { x = 0; m.vx[i] = Math.abs(vx); } else if (x > m.w) { x = m.w; m.vx[i] = -Math.abs(vx); }
      if (y < 0) { y = 0; m.vy[i] = Math.abs(vy); } else if (y > m.h) { y = m.h; m.vy[i] = -Math.abs(vy); }
    }
    m.x[i] = x; m.y[i] = y;
  }
}

/** Prédateur : vise le centre du groupe le plus proche, à 1,3 × la vitesse des agents. */
export function pasPredateurs(preds: Predateur[], m: Monde, vitesse: number, tore: boolean): void {
  for (const pr of preds) {
    let proche = -1, best = Infinity;
    for (let i = 0; i < m.n; i++) {
      const dx = ecart(pr.x, m.x[i]!, m.w, tore), dy = ecart(pr.y, m.y[i]!, m.h, tore);
      const d = dx * dx + dy * dy;
      if (d < best) { best = d; proche = i; }
    }
    if (proche < 0) continue;
    let cx = 0, cy = 0, k = 0;
    const px = m.x[proche]!, py = m.y[proche]!;
    for (let i = 0; i < m.n; i++) {
      const dx = ecart(px, m.x[i]!, m.w, tore), dy = ecart(py, m.y[i]!, m.h, tore);
      if (dx * dx + dy * dy < 200 * 200) { cx += dx; cy += dy; k++; }
    }
    const tx = px + cx / k, ty = py + cy / k;
    const dx = ecart(pr.x, tx, m.w, tore), dy = ecart(pr.y, ty, m.h, tore);
    const d = Math.hypot(dx, dy) || 1;
    const v = vitesse * C.vitessePredateur;
    pr.vx = (dx / d) * v; pr.vy = (dy / d) * v;
    pr.x += pr.vx; pr.y += pr.vy;
    if (tore) { pr.x = mod(pr.x, m.w); pr.y = mod(pr.y, m.h); }
    else { pr.x = clamp(pr.x, 0, m.w); pr.y = clamp(pr.y, 0, m.h); }
  }
}

/* ---------- Modèle de Vicsek ---------- */

/** Vitesse constante ; direction moyenne des voisins à portée (lui compris) + angle au hasard dans ±(bruit × 180°). Tore. */
export function pasVicsek(m: Monde, portee: number, vitesse: number, bruit: number, rand: () => number): void {
  const g = construireGrille(m, Math.max(portee, 24));
  const p2 = portee * portee;
  const nx = new Float64Array(m.n), ny = new Float64Array(m.n);
  const amp = (C.bruitAngleMax_deg ? D.experiences[1]!.bruitAngleMax_deg! : 180) * Math.PI / 180;
  for (let i = 0; i < m.n; i++) {
    const v0 = Math.hypot(m.vx[i]!, m.vy[i]!) || 1;
    let sx = m.vx[i]! / v0, sy = m.vy[i]! / v0;
    parcourir(g, m, i, true, 1, (j) => {
      const dx = ecart(m.x[i]!, m.x[j]!, m.w, true), dy = ecart(m.y[i]!, m.y[j]!, m.h, true);
      if (dx * dx + dy * dy <= p2) { const v = Math.hypot(m.vx[j]!, m.vy[j]!) || 1; sx += m.vx[j]! / v; sy += m.vy[j]! / v; }
    });
    const a = Math.atan2(sy, sx) + (rand() * 2 - 1) * bruit * amp;
    nx[i] = Math.cos(a); ny[i] = Math.sin(a);
  }
  for (let i = 0; i < m.n; i++) {
    m.vx[i] = nx[i]! * vitesse; m.vy[i] = ny[i]! * vitesse;
    m.x[i] = mod(m.x[i]! + m.vx[i]!, m.w); m.y[i] = mod(m.y[i]! + m.vy[i]!, m.h);
  }
}

/** Paramètres d'une espèce, avec bords en tore. */
export function paramsEspece(id: string): Params {
  const e = ESPECES.find((x) => x.id === id);
  if (!e) return { ...DEPART };
  const { separation, alignement, cohesion, bruit, portee, vitesse, nombre, voisins } = e;
  return { separation, alignement, cohesion, bruit, portee, vitesse, nombre, voisins, bords: "tore" };
}
