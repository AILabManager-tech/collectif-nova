/** Moteur de la toile : tient le monde, les outils, les mesures et les expériences. Pas de React ici. */
import {
  C, DEPART, GROUPES_EXPERIENCE, aleatoire, ajusterNombre, creerMonde, distanceVoisin, groupes, ordre, pas, pasPredateurs, pasVicsek,
  paramsEspece, redimensionner, redistribuer,
} from "./logique";
import type { Monde, Params, Predateur, Rond } from "./logique";
import D from "./donnees/m3-prereglages.json";

export type Mesures = { ordre: number; groupes: number; distance: number; agents: number; fps: number };
export type EtatExp = "attente" | "encours" | "reussi";
export type Experience = {
  id: 1 | 2 | 3; etat: EtatExp; progres: number; points: { bruit: number; ordre: number }[]; groupesExp: number; message: string;
};

const PAS_PAR_S = 60;
const PALIERS = D.experiences[1]!.paliersBruit as number[];
const PALIER_S = D.experiences[1]!.dureePalier_s as number;
const MESURE_S = D.experiences[1]!.mesureSur_s as number;

export class Moteur {
  params: Params = { ...DEPART };
  trainees = false;
  monde: Monde;
  preds: Predateur[] = [];
  obstacles: Rond[] = [];
  titre: Rond[] = [];
  pause = false;
  w = 800;
  h = 500;
  rand = aleatoire(20261201);
  etapes = 0;
  mes: Mesures = { ordre: 0, groupes: 0, distance: 0, agents: 0, fps: 60 };
  historique: number[] = [];
  survol: { x: number; y: number } | null = null;
  apercu: Rond | null = null;
  exp: Experience | null = null;
  annonce: (t: string) => void = () => {};
  /** Vicsek en cours : monde séparé. */
  private vicsek: { monde: Monde; palier: number; t: number; somme: number; k: number } | null = null;
  private sauvegarde: Monde | null = null;
  private acc = 0;
  private dernier = 0;
  private ordreVert = 0;
  private lache: { depuis: number; cumul: number } | null = null;
  private nbPreds = 0;

  constructor() {
    this.monde = creerMonde(DEPART.nombre, this.w, this.h, DEPART.vitesse, this.rand);
  }

  get tore() { return this.params.bords === "tore"; }
  get actif(): Monde { return this.vicsek ? this.vicsek.monde : this.monde; }

  dimensionner(w: number, h: number) {
    this.w = Math.max(100, w); this.h = Math.max(100, h);
    redimensionner(this.monde, this.w, this.h);
    if (this.vicsek) redimensionner(this.vicsek.monde, this.w, this.h);
  }

  /** Nuée déjà formée (mouvement réduit). */
  preformer() {
    const e = paramsEspece("etourneaux");
    this.params = { ...e };
    this.monde = creerMonde(e.nombre, this.w, this.h, e.vitesse, this.rand);
    for (let i = 0; i < 360; i++) pas(this.monde, this.params, [], [], this.rand);
    this.mesurer(true);
  }

  appliquerEspece(id: string) {
    const p = paramsEspece(id);
    this.params = p;
    this.monde = ajusterNombre(this.monde, p.nombre, p.vitesse, this.rand);
  }

  regler(p: Partial<Params>) {
    this.params = { ...this.params, ...p };
    if (p.nombre !== undefined) this.monde = ajusterNombre(this.monde, p.nombre, this.params.vitesse, this.rand);
  }

  relancer() { redistribuer(this.monde, this.params.vitesse, this.rand); }

  lacherPredateur(x: number, y: number): boolean {
    if (this.preds.length >= C.predateursMax) this.preds.shift();
    this.preds.push({ x, y, vx: 0, vy: 0 });
    return true;
  }
  poserObstacle(x: number, y: number, r: number) { this.obstacles.push({ x, y, r: Math.max(14, r) }); }
  gommer(x: number, y: number): boolean {
    let meilleur: { t: "p" | "o"; i: number; d: number } | null = null;
    this.preds.forEach((p, i) => { const d = Math.hypot(p.x - x, p.y - y); if (d < 30 && (!meilleur || d < meilleur.d)) meilleur = { t: "p", i, d }; });
    this.obstacles.forEach((o, i) => { const d = Math.hypot(o.x - x, o.y - y); if (d < o.r + 8 && (!meilleur || d < meilleur.d)) meilleur = { t: "o", i, d }; });
    const m = meilleur as { t: "p" | "o"; i: number } | null;
    if (!m) return false;
    if (m.t === "p") this.preds.splice(m.i, 1); else this.obstacles.splice(m.i, 1);
    return true;
  }
  /** Le plus proche prédateur ou obstacle, pour la gomme au clavier. */
  gommerPres(x: number, y: number): boolean {
    const cibles = [...this.preds.map((p) => ({ x: p.x, y: p.y, t: "p" as const, i: this.preds.indexOf(p) })), ...this.obstacles.map((o, i) => ({ x: o.x, y: o.y, t: "o" as const, i }))];
    if (!cibles.length) return false;
    cibles.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
    const c = cibles[0]!;
    if (c.t === "p") this.preds.splice(c.i, 1); else this.obstacles.splice(c.i, 1);
    return true;
  }

  /* ---------- Expériences ---------- */

  commencer(id: 1 | 2 | 3) {
    this.arreterExperience(false);
    this.exp = { id, etat: "encours", progres: 0, points: [], groupesExp: 0, message: "" };
    this.ordreVert = 0;
    this.lache = null;
    this.nbPreds = this.preds.length;
    this.pause = false;
    if (id === 1) { this.appliquerEspece("desordre"); this.params = { ...this.params, bruit: 0.25 }; }
    else if (id === 3) { this.appliquerEspece("etourneaux"); this.preds = []; this.nbPreds = 0; }
    else {
      this.sauvegarde = this.monde;
      const m = creerMonde(D.experiences[1]!.nombre!, this.w, this.h, 3, this.rand);
      this.vicsek = { monde: m, palier: 0, t: 0, somme: 0, k: 0 };
    }
  }

  arreterExperience(reinit = true) {
    if (this.vicsek) { this.vicsek = null; if (this.sauvegarde) this.monde = this.sauvegarde; this.sauvegarde = null; }
    if (reinit) this.exp = null;
  }

  private etapeExperience() {
    const e = this.exp;
    if (!e || e.etat !== "encours") return;
    const dt = 1 / PAS_PAR_S;
    if (e.id === 1) {
      this.ordreVert = this.mes.ordre > 0.9 ? this.ordreVert + dt : 0;
      e.progres = Math.min(1, this.ordreVert / 5);
      if (this.ordreVert >= 5) this.finir();
    } else if (e.id === 2 && this.vicsek) {
      const v = this.vicsek;
      pasVicsek(v.monde, this.params.portee, 3, PALIERS[v.palier]!, this.rand);
      v.t += dt;
      if (v.t > PALIER_S - MESURE_S) { v.somme += ordre(v.monde); v.k++; }
      if (v.t >= PALIER_S) {
        e.points = [...e.points, { bruit: PALIERS[v.palier]!, ordre: v.k ? v.somme / v.k : 0 }];
        v.palier++; v.t = 0; v.somme = 0; v.k = 0;
        if (v.palier >= PALIERS.length) { e.progres = 1; this.finir(); return; }
      }
      e.progres = (v.palier + v.t / PALIER_S) / PALIERS.length;
    } else if (e.id === 3) {
      if (this.preds.length > this.nbPreds && !this.lache) this.lache = { depuis: this.etapes, cumul: 0 };
      this.nbPreds = this.preds.length;
      if (this.lache && this.etapes % C.recalculGroupes_images === 0) {
        const g = groupes(this.monde, this.params.portee * GROUPES_EXPERIENCE.facteurPortee, GROUPES_EXPERIENCE.min, this.tore);
        e.groupesExp = g;
        if (g >= 3) this.lache.cumul += C.recalculGroupes_images / PAS_PAR_S;
        e.progres = Math.min(1, this.lache.cumul / GROUPES_EXPERIENCE.cumul_s);
        if (this.lache.cumul >= GROUPES_EXPERIENCE.cumul_s) this.finir();
        else if ((this.etapes - this.lache.depuis) / PAS_PAR_S > GROUPES_EXPERIENCE.fenetre_s) {
          this.lache = null;
          e.message = "Pas encore : la nuée s'est refermée. Lâche-en un autre, ou deux, ou trois.";
        }
      }
    }
  }

  private finir() {
    if (!this.exp) return;
    this.exp.etat = "reussi"; this.exp.progres = 1;
    if (this.vicsek) { this.vicsek = null; if (this.sauvegarde) this.monde = this.sauvegarde; this.sauvegarde = null; }
    this.annonce("Expérience réussie.");
  }

  /* ---------- Boucle ---------- */

  private mesurer(tout: boolean) {
    const m = this.actif;
    this.mes.ordre = ordre(m);
    this.mes.agents = m.n;
    if (tout || this.etapes % C.recalculGroupes_images === 0) {
      this.mes.groupes = groupes(m, this.vicsek ? this.params.portee : this.params.portee, C.tailleGroupeMin, this.tore || !!this.vicsek);
      this.mes.distance = distanceVoisin(m, this.tore || !!this.vicsek);
    }
  }

  /** Avance du temps réel écoulé (ms), par pas fixes de 1/60 s. Retourne le nombre de pas faits. */
  avancer(maintenant: number): number {
    if (!this.dernier) this.dernier = maintenant;
    const dt = Math.min(100, maintenant - this.dernier);
    this.dernier = maintenant;
    if (dt > 0) this.mes.fps = this.mes.fps * 0.9 + (1000 / dt) * 0.1;
    if (this.pause) { this.acc = 0; return 0; }
    this.acc += dt;
    let n = 0;
    while (this.acc >= 1000 / PAS_PAR_S && n < 3) {
      this.acc -= 1000 / PAS_PAR_S;
      this.pas();
      n++;
    }
    return n;
  }

  private pas() {
    this.etapes++;
    if (!this.vicsek) {
      pasPredateurs(this.preds, this.monde, this.params.vitesse, this.tore);
      pas(this.monde, this.params, this.preds, [...this.obstacles, ...this.titre], this.rand);
    }
    if (this.etapes % 5 === 0) {
      this.mesurer(false);
    }
    if (this.etapes % 15 === 0) { this.historique.push(this.mes.ordre); if (this.historique.length > 120) this.historique.shift(); }
    this.etapeExperience();
  }

  reprendre() { this.dernier = 0; }

  /* ---------- Dessin ---------- */

  dessiner(ctx: CanvasRenderingContext2D, dpr: number) {
    const m = this.actif;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.trainees) { ctx.fillStyle = "rgba(5,5,5,0.12)"; ctx.fillRect(0, 0, this.w, this.h); }
    else { ctx.fillStyle = "#050505"; ctx.fillRect(0, 0, this.w, this.h); }
    for (const o of [...this.obstacles]) {
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
      ctx.fillStyle = "#202020"; ctx.fill(); ctx.strokeStyle = "#6E6E6E"; ctx.lineWidth = 1; ctx.stroke();
    }
    if (this.apercu) {
      ctx.beginPath(); ctx.arc(this.apercu.x, this.apercu.y, this.apercu.r, 0, Math.PI * 2);
      ctx.strokeStyle = "#C6F432"; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = "#C6F432";
    ctx.beginPath();
    for (let i = 0; i < m.n; i++) {
      const vx = m.vx[i]!, vy = m.vy[i]!;
      const v = Math.hypot(vx, vy) || 1;
      const ux = vx / v, uy = vy / v;
      const x = m.x[i]!, y = m.y[i]!;
      ctx.moveTo(x + ux * 6, y + uy * 6);
      ctx.lineTo(x - ux * 3 - uy * 3, y - uy * 3 + ux * 3);
      ctx.lineTo(x - ux * 3 + uy * 3, y - uy * 3 - ux * 3);
      ctx.closePath();
    }
    ctx.fill();
    ctx.fillStyle = "#FF3D9A";
    for (const p of this.preds) {
      const v = Math.hypot(p.vx, p.vy) || 1;
      const ux = p.vx / v || 1, uy = p.vy / v || 0;
      ctx.beginPath();
      ctx.moveTo(p.x + ux * 12, p.y + uy * 12);
      ctx.lineTo(p.x - ux * 6 - uy * 6, p.y - uy * 6 + ux * 6);
      ctx.lineTo(p.x - ux * 6 + uy * 6, p.y - uy * 6 - ux * 6);
      ctx.closePath(); ctx.fill();
    }
    if (this.survol && !this.vicsek) {
      let proche = -1, best = 24 * 24;
      for (let i = 0; i < m.n; i++) { const d = (m.x[i]! - this.survol.x) ** 2 + (m.y[i]! - this.survol.y) ** 2; if (d < best) { best = d; proche = i; } }
      if (proche >= 0) {
        ctx.beginPath(); ctx.arc(m.x[proche]!, m.y[proche]!, this.params.portee, 0, Math.PI * 2);
        ctx.strokeStyle = "#A9A9A1"; ctx.lineWidth = 1; ctx.stroke();
      }
    }
  }
}
