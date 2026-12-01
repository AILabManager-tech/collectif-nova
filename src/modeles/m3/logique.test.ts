import { describe, expect, it } from "vitest";
import {
  C, GROUPES_EXPERIENCE, ESPECES, DEPART, aleatoire, creerMonde, distanceVoisin, groupes, ordre, pas, pasPredateurs, pasVicsek, paramsEspece,
  plusProches, redistribuer, ajusterNombre,
} from "./logique";
import type { Params } from "./logique";

const base = (o: Partial<Params> = {}): Params => ({ ...DEPART, ...o, bords: "tore" } as Params);

describe("ordre (polarisation)", () => {
  it("vaut 1 quand toutes les vitesses sont identiques", () => {
    const m = creerMonde(500, 800, 600, 3, aleatoire(1));
    m.vx.fill(2.1); m.vy.fill(-1.3);
    expect(ordre(m)).toBeCloseTo(1, 10);
  });
  it("proche de 0 pour des vitesses au hasard (2 000 agents)", () => {
    const m = creerMonde(2000, 800, 600, 3, aleatoire(2));
    expect(ordre(m)).toBeLessThan(0.1);
  });
});

describe("alignement seul, bruit nul", () => {
  it("l'ordre dépasse 0,95 en moins de 600 pas", () => {
    const rand = aleatoire(3);
    const m = creerMonde(400, 500, 400, 3, rand);
    const p = base({ separation: 0, cohesion: 0, alignement: 1.5, bruit: 0, portee: 60 });
    let n = 0;
    while (ordre(m) <= 0.95 && n < 600) { pas(m, p, [], [], rand); n++; }
    expect(n).toBeLessThan(600);
    expect(ordre(m)).toBeGreaterThan(0.95);
  });
  it("sans alignement et avec bruit, rien ne s'ordonne", () => {
    const rand = aleatoire(4);
    const m = creerMonde(400, 500, 400, 3, rand);
    const p = base({ separation: 0, cohesion: 0, alignement: 0, bruit: 1, portee: 60 });
    for (let i = 0; i < 300; i++) pas(m, p, [], [], rand);
    expect(ordre(m)).toBeLessThan(0.3);
  });
});

describe("voisins", () => {
  it("les 7 plus proches voisins sont bien 7, distincts, sans l'agent lui-même", () => {
    const m = creerMonde(300, 600, 400, 3, aleatoire(5));
    const v = plusProches(m, 17, 7, true);
    expect(v).toHaveLength(7);
    expect(new Set(v).size).toBe(7);
    expect(v).not.toContain(17);
  });
  it("le mode 7 plus proches fait un vol cohérent", () => {
    const rand = aleatoire(6);
    const m = creerMonde(400, 700, 500, 4, rand);
    const e = paramsEspece("etourneaux");
    for (let i = 0; i < 400; i++) pas(m, { ...e, nombre: 400 }, [], [], rand);
    expect(ordre(m)).toBeGreaterThan(0.7);
  });
});

describe("bords", () => {
  it("en monde sans bord, aucun agent hors de la toile", () => {
    const rand = aleatoire(7);
    const m = creerMonde(300, 400, 300, 5, rand);
    for (let i = 0; i < 300; i++) pas(m, base({ bruit: 0.5, vitesse: 5 }), [], [], rand);
    for (let i = 0; i < m.n; i++) { expect(m.x[i]).toBeGreaterThanOrEqual(0); expect(m.x[i]).toBeLessThan(400); expect(m.y[i]).toBeGreaterThanOrEqual(0); expect(m.y[i]).toBeLessThan(300); }
  });
  it("en mode murs, aucun agent hors de la toile", () => {
    const rand = aleatoire(8);
    const m = creerMonde(300, 400, 300, 5, rand);
    for (let i = 0; i < 300; i++) pas(m, { ...base({ vitesse: 5 }), bords: "murs" }, [], [], rand);
    for (let i = 0; i < m.n; i++) { expect(m.x[i]).toBeGreaterThanOrEqual(0); expect(m.x[i]).toBeLessThanOrEqual(400); }
  });
});

describe("vitesse bornée", () => {
  it("entre 0,5 et 1 fois la vitesse réglée", () => {
    const rand = aleatoire(9);
    const m = creerMonde(200, 400, 300, 3, rand);
    for (let i = 0; i < 100; i++) pas(m, base(), [], [{ x: 200, y: 150, r: 30 }], rand);
    for (let i = 0; i < m.n; i++) { const v = Math.hypot(m.vx[i]!, m.vy[i]!); expect(v).toBeGreaterThanOrEqual(1.5 - 1e-9); expect(v).toBeLessThanOrEqual(3 + 1e-9); }
  });
});

describe("obstacles et prédateurs", () => {
  it("un obstacle repousse les agents qui le croisent", () => {
    const rand = aleatoire(10);
    const m = creerMonde(300, 600, 400, 3, rand);
    const o = { x: 300, y: 200, r: 50 };
    let dedans = 0;
    for (let i = 0; i < 200; i++) { pas(m, base(), [], [o], rand); }
    for (let i = 0; i < m.n; i++) if (Math.hypot(m.x[i]! - o.x, m.y[i]! - o.y) < o.r * 0.6) dedans++;
    expect(dedans).toBeLessThan(m.n * 0.02);
  });
  it("le prédateur se rapproche du groupe à 1,3 fois la vitesse", () => {
    const rand = aleatoire(11);
    const m = creerMonde(200, 600, 400, 3, rand);
    const pr = { x: 10, y: 10, vx: 0, vy: 0 };
    pasPredateurs([pr], m, 3, true);
    expect(Math.hypot(pr.vx, pr.vy)).toBeCloseTo(3 * C.vitessePredateur, 6);
  });
  it("3 prédateurs scindent la nuée : au moins 3 groupes cumulés sur 3 s en 15 s (expérience 3)", () => {
    for (const graine of [12, 13, 14]) {
      const rand = aleatoire(graine);
      const m = creerMonde(600, 1100, 650, 4, rand);
      const e = paramsEspece("etourneaux");
      for (let i = 0; i < 600; i++) pas(m, e, [], [], rand);
      expect(groupes(m, e.portee * GROUPES_EXPERIENCE.facteurPortee, GROUPES_EXPERIENCE.min, true)).toBe(1);
      const preds = [0, 1, 2].map((k) => ({ x: 550 + k * 120, y: 325, vx: 0, vy: 0 }));
      let cumul = 0;
      for (let i = 0; i < GROUPES_EXPERIENCE.fenetre_s * 60; i++) {
        pasPredateurs(preds, m, e.vitesse, true);
        pas(m, e, preds, [], rand);
        if (i % 30 === 0 && groupes(m, e.portee * GROUPES_EXPERIENCE.facteurPortee, GROUPES_EXPERIENCE.min, true) >= 3) cumul += 0.5;
      }
      expect(cumul).toBeGreaterThanOrEqual(GROUPES_EXPERIENCE.cumul_s);
    }
  }, 60000);
});

describe("mesures", () => {
  it("groupes : deux paquets éloignés font deux groupes", () => {
    const m = creerMonde(40, 1000, 400, 1, aleatoire(13));
    for (let i = 0; i < 20; i++) { m.x[i] = 100 + i; m.y[i] = 100; }
    for (let i = 20; i < 40; i++) { m.x[i] = 800 + i; m.y[i] = 300; }
    expect(groupes(m, 40, 5, true)).toBe(2);
  });
  it("distance au voisin : une grille régulière donne son pas", () => {
    const m = creerMonde(100, 1000, 1000, 1, aleatoire(14));
    for (let i = 0; i < 100; i++) { m.x[i] = (i % 10) * 100 + 50; m.y[i] = Math.floor(i / 10) * 100 + 50; }
    expect(distanceVoisin(m, true)).toBeCloseTo(100, 6);
  });
  it("redistribuer et ajuster le nombre", () => {
    const rand = aleatoire(15);
    let m = creerMonde(100, 500, 300, 3, rand);
    m.vx.fill(1); m.vy.fill(0);
    redistribuer(m, 3, rand);
    expect(ordre(m)).toBeLessThan(0.4);
    m = ajusterNombre(m, 250, 3, rand);
    expect(m.n).toBe(250);
    expect(ajusterNombre(m, 40, 3, rand).n).toBe(40);
  });
});

describe("modèle de Vicsek", () => {
  const palier = (bruit: number) => {
    const rand = aleatoire(21);
    const m = creerMonde(600, 800, 500, 3, rand);
    let somme = 0, k = 0;
    for (let i = 0; i < 360; i++) { pasVicsek(m, 60, 3, bruit, rand); if (i >= 240) { somme += ordre(m); k++; } }
    return somme / k;
  };
  it("ordonné à bruit faible, désordonné à bruit fort, et la courbe tombe", () => {
    const bas = palier(0.1), moyen = palier(0.5), haut = palier(1);
    expect(bas).toBeGreaterThan(0.9);
    expect(haut).toBeLessThan(0.3);
    expect(bas).toBeGreaterThan(moyen);
    expect(moyen).toBeGreaterThan(haut);
  });
});

describe("espèces", () => {
  it("5 espèces avec leurs réglages", () => {
    expect(ESPECES.map((e) => e.id)).toEqual(["etourneaux", "poissons", "moucherons", "desordre", "kilobots"]);
    expect(paramsEspece("kilobots").nombre).toBe(1024);
    expect(paramsEspece("inconnue").nombre).toBe(400);
  });
});

describe("expérience 1 : faire naître l'ordre", () => {
  it("de l'alignement 0 à 1,5, avec un bruit de 0,25, l'ordre dépasse 0,9 sur une toile de 1100 × 650", () => {
    const rand = aleatoire(31);
    const m = creerMonde(400, 1100, 650, 3, rand);
    const p = { ...paramsEspece("desordre"), bruit: 0.25 };
    for (let i = 0; i < 300; i++) pas(m, p, [], [], rand);
    expect(ordre(m)).toBeLessThan(0.3);
    p.alignement = 1.5;
    let n = 0;
    while (ordre(m) <= 0.92 && n < 1800) { pas(m, p, [], [], rand); n++; }
    expect(ordre(m)).toBeGreaterThan(0.9);
  }, 60000);
});
