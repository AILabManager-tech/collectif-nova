import { describe, expect, it } from "vitest";
import {
  ETAPES, FAMILLES, NOMENCLATURE, TOTAL_GESTES, cle, coupTombe, devis, duree, etapeTerminee, filtrer, gestesFaits,
  lireCases, minutesRestantes, premiereEtapeOuverte, quantiteValide, recapitulatif, tauxGlissant, tauxIncline,
  totalQuantites, trier, valider, type Cases,
} from "./logique";

describe("prix de la trousse", () => {
  it("1 trousse + boîtier = 140 $", () => expect(devis(1, ["boitier"]).total).toBe(140));
  it("5 trousses nues = 600 $ - 60 $ = 540 $", () => {
    const d = devis(5, []);
    expect([d.brut, d.rabais, d.total]).toEqual([600, 60, 540]);
  });
  it("6 trousses + boîtier = 840 $ - 84 $ = 756 $", () => {
    const d = devis(6, ["boitier"]);
    expect([d.brut, d.rabais, d.total]).toEqual([840, 84, 756]);
  });
  it("pas de rabais sous 5 trousses", () => expect(devis(4, ["outils"]).remise).toBe(false));
  it("toutes les options : 120 + 20 + 100 + 40 = 280 $", () => expect(devis(1, ["boitier", "second", "outils"]).total).toBe(280));
  it("quantité valide entre 1 et 10", () => {
    expect([0, 1, 10, 11, 2.5, NaN].map(quantiteValide)).toEqual([false, true, true, false, false, false]);
  });
});

describe("taux incliné", () => {
  it("lecture juste aux 4 angles témoins", () => {
    expect(tauxIncline(0)).toBe(25);
    expect(tauxIncline(45)).toBe(12.5);
    expect(tauxIncline(60)).toBe(6.3);
    expect(tauxIncline(90)).toBe(0);
  });
  it("décroît avec l'angle", () => {
    for (let a = 1; a <= 90; a++) expect(tauxIncline(a)).toBeLessThanOrEqual(tauxIncline(a - 1));
  });
});

describe("compteur de coups", () => {
  it("un coup tombe avec la probabilité taux / 600", () => {
    expect(coupTombe(25, () => 0.04)).toBe(true);
    expect(coupTombe(25, () => 0.0417)).toBe(false);
    expect(coupTombe(0, () => 0)).toBe(false);
  });
  it("sur beaucoup de tranches, la moyenne approche 25 par minute", () => {
    let s = 1;
    const hasard = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    let coups = 0;
    const minutes = 200;
    for (let i = 0; i < minutes * 600; i++) if (coupTombe(25, hasard)) coups++;
    expect(coups / minutes).toBeGreaterThan(23.5);
    expect(coups / minutes).toBeLessThan(26.5);
  });
  it("le taux affiché compte les 60 dernières secondes", () => {
    const t = [1_000, 30_000, 61_500, 70_000];
    expect(tauxGlissant(t, 70_000)).toBe(3);
    expect(tauxGlissant(t, 100_000)).toBe(2);
    expect(tauxGlissant(t, 140_000)).toBe(0);
  });
  it("durée en hh:mm:ss", () => {
    expect(duree(102)).toBe("00:01:42");
    expect(duree(3725)).toBe("01:02:05");
  });
});

describe("guide d'assemblage", () => {
  it("24 gestes au total (3 + 4 + 5 + 3 + 5 + 4)", () => {
    expect(ETAPES.map((e) => e.gestes.length)).toEqual([3, 4, 5, 3, 5, 4]);
    expect(TOTAL_GESTES).toBe(24);
  });
  it("minutes restantes = somme des durées des étapes non terminées", () => {
    expect(minutesRestantes({})).toBe(180);
    const tout1: Cases = {};
    ETAPES[0]!.gestes.forEach((_, i) => (tout1[cle(1, i)] = true));
    expect(etapeTerminee(tout1, 1)).toBe(true);
    expect(gestesFaits(tout1)).toBe(3);
    expect(minutesRestantes(tout1)).toBe(170);
    expect(premiereEtapeOuverte(tout1)).toBe(2);
  });
  it("une étape à moitié cochée compte encore tout son temps", () => {
    expect(minutesRestantes({ [cle(2, 0)]: true })).toBe(180);
  });
  it("tout coché : zéro minute", () => {
    const c: Cases = {};
    ETAPES.forEach((e) => e.gestes.forEach((_, i) => (c[cle(e.n, i)] = true)));
    expect(gestesFaits(c)).toBe(24);
    expect(minutesRestantes(c)).toBe(0);
  });
  it("relit un état enregistré, rejette le reste", () => {
    expect(lireCases(JSON.stringify({ "1-0": true, "9-9": true, "2-1": "oui" }))).toEqual({ "1-0": true });
    expect(lireCases("pas du json")).toEqual({});
    expect(lireCases(null)).toEqual({});
  });
});

describe("nomenclature", () => {
  it("total des quantités = 43", () => expect(totalQuantites()).toBe(43));
  it("chaque famille du filtre existe, chaque pièce a une famille connue", () => {
    for (const p of NOMENCLATURE) expect(FAMILLES).toContain(p.categorie);
  });
  it("filtre par famille", () => {
    expect(filtrer(NOMENCLATURE, "", "Alimentation").every((p) => p.categorie === "Alimentation")).toBe(true);
    expect(filtrer(NOMENCLATURE, "", "Toutes")).toHaveLength(NOMENCLATURE.length);
  });
  it("recherche sans accent ni casse, sur le repère et la pièce", () => {
    expect(filtrer(NOMENCLATURE, "ecran", "Toutes").map((p) => p.rep)).toEqual(["M3"]);
    expect(filtrer(NOMENCLATURE, "u3", "Toutes").map((p) => p.rep)).toContain("U3");
    expect(filtrer(NOMENCLATURE, "zzz", "Toutes")).toHaveLength(0);
  });
  it("tri par quantité, par étape, par pièce, sens inversé", () => {
    expect(trier(NOMENCLATURE, "qte")[0]!.qte).toBe(1);
    expect(trier(NOMENCLATURE, "qte", true)[0]!.qte).toBe(3);
    expect(trier(NOMENCLATURE, "etape")[0]!.etape).toBe(1);
    const noms = trier(NOMENCLATURE, "piece").map((p) => p.piece);
    expect([...noms].sort((a, b) => a.localeCompare(b, "fr"))).toEqual(noms);
  });
  it("le tri ne modifie pas la liste d'origine", () => {
    const avant = NOMENCLATURE.map((p) => p.rep).join();
    trier(NOMENCLATURE, "qte", true);
    expect(NOMENCLATURE.map((p) => p.rep).join()).toBe(avant);
  });
});

describe("formulaire de réservation", () => {
  it("erreurs sous les champs, textes de la fiche", () => {
    expect(valider({ nom: " ", courriel: "x", quantite: 0 })).toEqual({
      nom: "Indiquez votre nom.",
      courriel: "Cette adresse de courriel n'est pas valide.",
      quantite: "Choisissez une quantité entre 1 et 10.",
    });
  });
  it("valide sans erreur", () => {
    expect(valider({ nom: "Félix Pelletier", courriel: "felix.pelletier@example.com", quantite: 1 })).toEqual({});
  });
  it("récapitulatif", () => {
    expect(recapitulatif("Josiane Morin", 6, ["boitier"])).toBe(
      "C'est noté, Josiane. 6 trousses, boîtier imprimé, total 756 $.");
    expect(recapitulatif("Félix Pelletier", 1, [])).toBe("C'est noté, Félix. 1 trousse, sans option, total 120 $.");
  });
});
