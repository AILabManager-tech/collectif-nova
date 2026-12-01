import { describe, expect, it } from "vitest";
import donnees from "./donnees/m1-etoile.json";
import {
  dateIlYa, deuxChiffres, fractionLecture, heureFr, magnitudeAuJour, nombreFr, phraseRapport,
  phraseVisibilite, projeter, rapportEclat, rayonEtoile, validerObservation,
} from "./logique";

const { courbe, visibilite, repos, carte } = donnees;

describe("magnitude au jour j", () => {
  it("retombe sur les points de la courbe", () => {
    expect(magnitudeAuJour(courbe, 0)).toBe(3.0);
    expect(magnitudeAuJour(courbe, 5)).toBe(6.1);
  });
  it("interpole entre deux points voisins", () => {
    expect(magnitudeAuJour(courbe, 7)).toBeCloseTo(6.95, 5); // entre 6,6 (jour 6) et 7,3 (jour 8)
    expect(magnitudeAuJour(courbe, 40)).toBeCloseTo(9.8 + (10.0 - 9.8) / 3, 5);
  });
  it("borne aux extrémités", () => {
    expect(magnitudeAuJour(courbe, -100)).toBe(10.1);
    expect(magnitudeAuJour(courbe, 999)).toBe(9.8);
  });
});

describe("rapport d'éclat", () => {
  it("de 10 à 2, environ 1 600", () => {
    expect(rapportEclat(10, 2)).toBeCloseTo(1584.89, 1);
    expect(deuxChiffres(rapportEclat(10, 2))).toBe(1600);
    expect(nombreFr(1600)).toBe("1 600");
  });
  it("cinq magnitudes valent un facteur 100", () => {
    expect(rapportEclat(5, 0)).toBeCloseTo(100, 8);
  });
  it("phrase de rapport", () => {
    expect(phraseRapport(2, repos)).toBe("1 600 fois plus brillante qu'au repos");
    expect(phraseRapport(10.2, repos)).toBe("Éclat habituel de l'étoile.");
  });
});

describe("phrase de visibilité aux 4 seuils", () => {
  it("couvre chaque seuil et ses bornes", () => {
    expect(phraseVisibilite(3.5, visibilite)).toBe("Visible à l'œil nu, même en ville.");
    expect(phraseVisibilite(3.6, visibilite)).toBe("Visible à l'œil nu sous un ciel de campagne.");
    expect(phraseVisibilite(6.0, visibilite)).toBe("Visible à l'œil nu sous un ciel de campagne.");
    expect(phraseVisibilite(6.1, visibilite)).toBe("Visible aux jumelles.");
    expect(phraseVisibilite(9.0, visibilite)).toBe("Visible aux jumelles.");
    expect(phraseVisibilite(9.1, visibilite)).toBe("Visible au télescope seulement.");
  });
  it("jour 0 : œil nu en ville ; jour 60 : télescope", () => {
    expect(phraseVisibilite(magnitudeAuJour(courbe, 0), visibilite)).toMatch(/même en ville/);
    expect(phraseVisibilite(magnitudeAuJour(courbe, 60), visibilite)).toMatch(/télescope/);
  });
});

describe("carte du ciel", () => {
  const centre = carte.centre;
  const o = { x: 0, y: 0 };
  it("le centre se projette sur l'origine", () => {
    const p = projeter(centre.ad_h, centre.dec_deg, centre, 30, o);
    expect(p.x).toBeCloseTo(0, 8);
    expect(p.y).toBeCloseTo(0, 8);
  });
  it("nord en haut, est à gauche", () => {
    const nord = projeter(centre.ad_h, centre.dec_deg + 1, centre, 30, o);
    const est = projeter(centre.ad_h + 1, centre.dec_deg, centre, 30, o);
    expect(nord.y).toBeLessThan(0);
    expect(est.x).toBeLessThan(0);
  });
  it("rayon décroît avec la magnitude, avec plancher", () => {
    expect(rayonEtoile(0)).toBeGreaterThan(rayonEtoile(4));
    expect(rayonEtoile(10)).toBe(2);
  });
});

describe("lecture et carnet", () => {
  it("fraction de lecture bornée", () => {
    expect(fractionLecture(0, 3000, 1000)).toBe(0);
    expect(fractionLecture(2000, 3000, 1000)).toBe(1);
    expect(fractionLecture(1000, 3000, 1000)).toBe(0.5);
    expect(fractionLecture(5, 500, 1000)).toBe(0);
  });
  it("heure à la française", () => {
    expect(heureFr("21:40")).toBe("21 h 40");
    expect(heureFr("05:05")).toBe("5 h 05");
  });
  const ok = { date: "2026-11-30", heure: "21:40", vu: "Rien à l'œil nu", ciel: "Dégagé", remarque: "" };
  it("accepte une observation valide, aujourd'hui compris", () => {
    expect(validerObservation(ok, "2026-12-01")).toEqual({});
    expect(validerObservation({ ...ok, date: "2026-12-01" }, "2026-12-01")).toEqual({});
  });
  it("refuse une date future, des champs vides et une remarque trop longue", () => {
    expect(validerObservation({ ...ok, date: "2026-12-02" }, "2026-12-01").date)
      .toBe("* Choisissez une date passée ou celle d'aujourd'hui.");
    const e = validerObservation({ date: "", heure: "", vu: "", ciel: "", remarque: "x".repeat(201) }, "2026-12-01");
    expect(Object.keys(e).sort()).toEqual(["ciel", "date", "heure", "remarque", "vu"]);
  });
  it("date d'il y a n jours, à cheval sur le mois", () => {
    expect(dateIlYa(2, new Date(2026, 11, 1))).toBe("2026-11-29");
    expect(dateIlYa(9, new Date(2026, 0, 3))).toBe("2025-12-25");
  });
});
