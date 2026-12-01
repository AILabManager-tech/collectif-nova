import { describe, expect, it } from "vitest";
import {
  acquitter, alarmeMajeure, armer, autonomie, avance, basculerDiesel, compteurs, dansFenetre, decompte, etatInitial,
  executer, journalCsv, panneReseau, pas, refusManoeuvre, reglerSimulation, selectionner, annuler,
} from "./logique";
import type { Etat } from "./logique";
import D from "./donnees/m2-reseau.json";

const bilan = (e: Etat) => e.mes.pv + e.mes.hydro + e.mes.bat + e.mes.diesel + e.mes.reseau + e.mes.deficit - e.mes.charge;

function manoeuvre(e: Etat, disj: string): Etat {
  const a = armer(selectionner(e, disj));
  expect(a.refus).toBeNull();
  const x = executer(a.etat);
  expect(x.refus).toBeNull();
  return x.etat;
}

describe("état initial", () => {
  const e = etatInitial();
  it("reproduit les valeurs attendues du jeu de données", () => {
    const att = D.etatInitial.attendu;
    expect(Math.round(e.mes.charge)).toBe(att.charge_kW);
    expect(Math.round(e.mes.pv)).toBe(att.pv_kW);
    expect(Math.round(e.mes.reseau)).toBe(att.reseau_kW);
    expect(Math.round(e.mes.departs.d1!)).toBe(att.d1_kW);
    expect(Math.round(e.mes.departs.d2!)).toBe(att.d2_kW);
    expect(Math.round(e.mes.departs.d3!)).toBe(att.d3_kW);
    expect(Math.round(e.mes.departs.d4!)).toBe(att.d4_kW);
    expect(e.f).toBe(60);
  });
  it("autonomie en îlot de 3 h 28", () => expect(autonomie(e)).toBe(D.etatInitial.attendu.autonomie));
  it("une seule alarme au départ : le diagnostic acquitté", () => {
    expect(e.alarmes).toHaveLength(1);
    expect(e.alarmes[0]!.prio).toBe("D");
    expect(alarmeMajeure(e)).toBeNull();
  });
});

describe("bilan de puissance", () => {
  it("production = charge à 1 kW près, à chaque pas, raccordé", () => {
    let e = etatInitial();
    for (let i = 0; i < 200; i++) {
      e = avance(e, 600);
      expect(Math.abs(bilan(e))).toBeLessThan(1);
    }
  });
  it("raccordé à 14 h avec 80 % de soleil : le réseau importe", () => {
    const e = etatInitial();
    expect(e.mes.reseau).toBeGreaterThan(0);
  });
  it("îloté en douceur : bilan nul et batterie qui couvre l'écart", () => {
    let e = manoeuvre(etatInitial(), "52-R");
    expect(e.dj["52-R"]).toBe("ouvert");
    e = avance(e, 5);
    expect(e.mes.bat).toBeGreaterThan(300);
    expect(e.mes.deficit).toBe(0);
    expect(Math.abs(bilan(e))).toBeLessThan(1);
    expect(e.f).toBeLessThan(60);
  });
});

describe("îlotage à 19 h, sans soleil, sans diesel", () => {
  const prepare = () => {
    let e = reglerSimulation(etatInitial(), { heure: 19, ensoleillement: 0 });
    e = manoeuvre(e, "52-R");
    return e;
  };
  it("déleste un départ de priorité 3, jamais D4", () => {
    let e = prepare();
    for (let i = 0; i < 20; i++) e = avance(e, 1);
    const ouverts = ["52-D1", "52-D2", "52-D3", "52-D4"].filter((d) => e.dj[d] === "ouvert");
    expect(ouverts.length).toBeGreaterThanOrEqual(1);
    expect(ouverts).toContain("52-D3");
    expect(ouverts).not.toContain("52-D4");
    expect(e.alarmes.some((a) => a.prio === 1 && a.message.includes("DÉLESTAGE"))).toBe(true);
  });
  it("D4 reste fermé même après une heure d'îlotage", () => {
    let e = prepare();
    for (let i = 0; i < 360; i++) e = avance(e, 10);
    expect(e.dj["52-D4"]).toBe("fermé");
  });
  it("le diesel démarre tout seul, puis prend la charge", () => {
    let e = prepare();
    for (let i = 0; i < 60; i++) e = avance(e, 1);
    expect(e.diesel.marche).toBe(true);
    expect(e.dj["52-G"]).toBe("fermé");
    expect(e.mes.diesel).toBeGreaterThan(0);
  });
});

describe("batterie", () => {
  it("jamais sous 10 % ni au-dessus de 95 %", () => {
    let e = reglerSimulation(etatInitial(), { heure: 19, ensoleillement: 0, hydroKW: 0 });
    e = manoeuvre(e, "52-R");
    for (let i = 0; i < 400; i++) {
      e = avance(e, 30);
      expect(e.soc).toBeGreaterThanOrEqual(9.999);
      expect(e.soc).toBeLessThanOrEqual(95.001);
    }
    // recharge : midi, plein soleil, charge légère
    let f = reglerSimulation(etatInitial(), { heure: 12, ensoleillement: 100, hydroKW: 600 });
    f = manoeuvre(f, "52-R");
    for (let i = 0; i < 600; i++) {
      f = avance(f, 30);
      expect(f.soc).toBeLessThanOrEqual(95.001);
    }
  });
});

describe("interverrouillages", () => {
  it("fermeture de 52-R refusée hors fenêtre de synchronisme", () => {
    let e = manoeuvre(etatInitial(), "52-R");
    e = avance(e, 3);
    expect(dansFenetre(e.sync)).toBe(false);
    expect(refusManoeuvre(e, "52-R", "FERMER")).toBe("FERMETURE REFUSÉE : HORS SYNCHRONISME (25)");
    expect(armer(selectionner(e, "52-R")).refus).toBe("FERMETURE REFUSÉE : HORS SYNCHRONISME (25)");
  });
  it("fermeture de 52-R permise quand la fréquence est dans la fenêtre", () => {
    let e = reglerSimulation(etatInitial(), { hydroKW: 600 });
    e = manoeuvre(e, "52-R");
    e = avance(e, 2);
    expect(e.sync.dF).toBeLessThan(0.1);
    let tries = 0;
    while (!dansFenetre(e.sync) && tries++ < 200) e = avance(e, 1);
    expect(refusManoeuvre(e, "52-R", "FERMER")).toBeNull();
    e = manoeuvre(e, "52-R");
    expect(e.dj["52-R"]).toBe("fermé");
    expect(e.f).toBe(60);
  });
  it("ouvrir 52-B en îlot est refusé", () => {
    const e = manoeuvre(etatInitial(), "52-R");
    expect(refusManoeuvre(e, "52-B", "OUVRIR")).toBe("OUVERTURE REFUSÉE : LA BATTERIE FORME LE RÉSEAU EN ÎLOT");
    expect(refusManoeuvre(etatInitial(), "52-B", "OUVRIR")).toBeNull();
  });
  it("fermer 52-G avec le groupe à l'arrêt est refusé", () => {
    expect(refusManoeuvre(etatInitial(), "52-G", "FERMER")).toBe("FERMETURE REFUSÉE : GROUPE À L'ARRÊT");
  });
  it("fermer un départ délesté sous 59,8 Hz est refusé", () => {
    let e = reglerSimulation(etatInitial(), { heure: 19, ensoleillement: 0 });
    e = manoeuvre(e, "52-R");
    for (let i = 0; i < 12; i++) e = avance(e, 1);
    const ouvert = ["52-D2", "52-D3"].find((d) => e.dj[d] === "ouvert")!;
    expect(ouvert).toBeTruthy();
    e = { ...e, f: 59.5 };
    expect(refusManoeuvre(e, ouvert, "FERMER")).toBe("FERMETURE REFUSÉE : FRÉQUENCE BASSE");
  });
});

describe("commande en deux temps", () => {
  it("arme, exécute et consigne au journal", () => {
    let e = selectionner(etatInitial(), "52-D2");
    e = armer(e).etat;
    expect(e.commande).toMatchObject({ disj: "52-D2", action: "OUVRIR", restant: 10 });
    e = executer(e).etat;
    expect(e.dj["52-D2"]).toBe("ouvert");
    expect(e.commande).toBeNull();
    const l = e.journal.find((j) => j.evenement === "52-D2 OUVERT SUR COMMANDE");
    expect(l).toBeTruthy();
    expect(l!.type).toBe("MANŒUVRE");
    expect(l!.operateur).toBe("Mathieu Côté");
  });
  it("annulation par l'opérateur et par délai de 10 s", () => {
    let e = armer(selectionner(etatInitial(), "52-D2")).etat;
    expect(annuler(e).journal[0]!.evenement).toBe("COMMANDE ANNULÉE PAR L'OPÉRATEUR");
    e = decompte(e, 9.5);
    expect(e.commande).not.toBeNull();
    e = decompte(e, 1);
    expect(e.commande).toBeNull();
    expect(e.journal[0]!.evenement).toBe("COMMANDE ANNULÉE (DÉLAI DÉPASSÉ)");
    expect(e.dj["52-D2"]).toBe("fermé");
  });
});

describe("alarmes", () => {
  it("apparition, acquittement, retour à la normale", () => {
    let e = manoeuvre(etatInitial(), "52-R");
    expect(compteurs(e).nonAcq).toBeGreaterThanOrEqual(1);
    expect(alarmeMajeure(e)!.message).toBe("MICRORÉSEAU ÎLOTÉ");
    const ids = e.alarmes.filter((a) => a.etat === "NON ACQUITTÉE").map((a) => a.id);
    e = acquitter(e, ids);
    expect(compteurs(e).nonAcq).toBe(0);
    e = reglerSimulation(e, { hydroKW: 600 });
    let n = 0;
    while (n++ < 300 && !dansFenetre(e.sync)) e = avance(e, 1);
    e = manoeuvre(e, "52-R");
    expect(e.alarmes.some((a) => a.id === "ilotage")).toBe(false); // acquittée puis revenue : disparue
  });
  it("une alarme revenue à la normale reste affichée jusqu'à acquittement", () => {
    let e = panneReseau(etatInitial());
    expect(e.alarmes.find((a) => a.id === "perteReseau")!.prio).toBe(1);
    e = panneReseau(e);
    const a = e.alarmes.find((x) => x.id === "perteReseau")!;
    expect(a.etat).toBe("RETOUR À LA NORMALE");
    e = acquitter(e, ["perteReseau"]);
    expect(e.alarmes.some((x) => x.id === "perteReseau")).toBe(false);
  });
  it("le compteur ne compte pas le retour à la normale", () => {
    let e = panneReseau(etatInitial());
    e = panneReseau(e);
    expect(compteurs(e).actives).toBe(compteurs(e).p1 + compteurs(e).p2 + compteurs(e).p3 + e.alarmes.filter((a) => a.prio === "D").length);
  });
});

describe("diesel et journal", () => {
  it("démarrage manuel puis arrêt", () => {
    let e = basculerDiesel(etatInitial());
    expect(e.diesel.ordre).toBe(true);
    e = avance(e, 31);
    expect(e.diesel.marche).toBe(true);
    e = basculerDiesel(e);
    expect(e.diesel.marche).toBe(false);
  });
  it("export CSV : en-tête, guillemets doublés, BOM", () => {
    const csv = journalCsv([{ id: 1, heure: "14:00:00", type: "SYSTÈME", evenement: 'TEST "A"', operateur: "" }]);
    expect(csv.startsWith("﻿HEURE,TYPE,ÉVÉNEMENT,OPÉRATEUR\r\n")).toBe(true);
    expect(csv).toContain('"TEST ""A"""');
  });
  it("pas() ne modifie jamais l'état reçu", () => {
    const e = etatInitial();
    const avant = JSON.stringify(e);
    pas(e, 1);
    expect(JSON.stringify(e)).toBe(avant);
  });
});
