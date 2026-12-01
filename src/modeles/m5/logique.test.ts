import { describe, expect, it } from "vitest";
import {
  CONTEXTES, FILTRES_VIDES, MACHINES, MESURES_EXEMPLE, MODELES, QUANTS, SAISIE_VIDE, TEMOINS,
  comparer, couchesSurCarte, ecart, filtrer, formaterEcart, lireLocales, lireNombre, machineDe, mediane, memoire,
  modeleDe, nombre, phraseSuggestion, phraseVerdict, prochainId, quantDe, suggestion, trier, valider, verdict, commandeMesure,
  type Machine, type Mesure, type Saisie,
} from "./logique";

const M = (id: string) => modeleDe(id)!;
const Q = (id: string) => quantDe(id)!;
const MAC = (id: string) => machineDe(id)!;
const arrondi = (x: number) => Math.round(x * 100) / 100;

describe("mémoire : les 3 cas témoins", () => {
  for (const t of TEMOINS) {
    it(`${t.modele} ${t.quant} à ${t.contexte} jetons : total ${t.total} Go`, () => {
      const m = memoire(M(t.modele), Q(t.quant), t.contexte);
      expect(arrondi(m.poids)).toBe(t.poids);
      expect(arrondi(m.cache)).toBe(t.cache);
      expect(arrondi(m.surcharge)).toBe(t.surcharge);
      expect(arrondi(m.total)).toBe(t.total);
    });
  }
  it("les verdicts attendus : tient sur 12 Go ; en partie (63 couches sur 64) sur 24 Go ; entier à 4 096", () => {
    const a = memoire(M("llama-3.1-8b"), Q("Q4_K_M"), 8192);
    expect(verdict(a, M("llama-3.1-8b"), MAC("rtx3060")).type).toBe("entier");
    const b = memoire(M("qwen2.5-32b"), Q("Q4_K_M"), 8192);
    expect(verdict(b, M("qwen2.5-32b"), MAC("rtx3090"))).toEqual({ type: "partie", couches: 63, sur: 64 });
    const c = memoire(M("qwen2.5-32b"), Q("Q4_K_M"), 4096);
    expect(verdict(c, M("qwen2.5-32b"), MAC("rtx3090")).type).toBe("entier");
  });
  it("la formule du cache et du poids est celle de la fiche (8,03 G x 4,89 bits / 8)", () => {
    const m = memoire(M("llama-3.1-8b"), Q("Q4_K_M"), 8192);
    expect(m.poids).toBeCloseTo((8.03 * 4.89) / 8, 10);
    expect(m.cache).toBeCloseTo((2 * 32 * 8192 * 8 * 128 * 2) / 1e9, 10);
    expect(m.surcharge).toBeCloseTo(0.5 + 0.02 * m.poids, 10);
  });
});

describe("verdict aux bornes", () => {
  const modele = M("llama-3.1-8b");
  const mem = memoire(modele, Q("Q4_K_M"), 8192);
  const carte = (utile: number, sys: number): Machine => ({ id: "x", nom: "X", carte_Go: utile, carteUtile_Go: utile, systemeUtile_Go: sys });
  it("total exactement égal à la carte utile : entier, marge nulle", () => {
    expect(verdict(mem, modele, carte(mem.total, 0))).toEqual({ type: "entier", marge: 0 });
  });
  it("un cheveu en dessous : en partie", () => {
    expect(verdict(mem, modele, carte(mem.total - 0.001, 10)).type).toBe("partie");
  });
  it("total exactement égal à carte + système : en partie ; un cheveu au-dessus : ne tient pas", () => {
    expect(verdict(mem, modele, carte(mem.total - 5, 5)).type).toBe("partie");
    const v = verdict(mem, modele, carte(mem.total - 5.001, 5));
    expect(v.type).toBe("non");
    if (v.type === "non") expect(v.manque).toBeCloseTo(0.001, 6);
  });
  it("sans carte (Raspberry Pi) : jamais entier ; 0 couche sur la carte quand ça tient en partie", () => {
    const pi = MAC("rpi5");
    const petit = memoire(M("phi-3.5-mini"), Q("Q4_K_M"), 2048);
    expect(verdict(petit, M("phi-3.5-mini"), pi)).toEqual({ type: "partie", couches: 0, sur: 32 });
    expect(verdict(mem, modele, pi).type).toBe("non");
  });
  it("les phrases sont celles de la fiche", () => {
    expect(phraseVerdict({ type: "entier", marge: 4.86 })).toBe("Tient en entier sur la carte. Marge : 4,86 Go.");
    expect(phraseVerdict({ type: "partie", couches: 63, sur: 64 })).toContain("63 couches sur 64 sur la carte");
    expect(phraseVerdict({ type: "non", manque: 1.5 })).toBe("Ne tient pas. Il manque 1,50 Go.");
  });
});

describe("couches sur la carte", () => {
  it("63 sur 64 pour le témoin, bornées entre 0 et le nombre de couches", () => {
    const m = M("qwen2.5-32b");
    const mem = memoire(m, Q("Q4_K_M"), 8192);
    expect(couchesSurCarte(mem, m, MAC("rtx3090"))).toBe(63);
    expect(couchesSurCarte(mem, m, { ...MAC("rtx3090"), carteUtile_Go: 1 })).toBe(0);
    expect(couchesSurCarte(mem, m, { ...MAC("rtx3090"), carteUtile_Go: 500 })).toBe(64);
  });
  it("proportionnel à la carte : plus de carte donne au moins autant de couches", () => {
    const m = M("llama-3.3-70b");
    const mem = memoire(m, Q("Q4_K_M"), 4096);
    let avant = -1;
    for (let c = 5; c <= 45; c += 5) {
      const n = couchesSurCarte(mem, m, { ...MAC("rtx3090"), carteUtile_Go: c });
      expect(n).toBeGreaterThanOrEqual(avant);
      avant = n;
    }
  });
});

describe("suggestion : elle fait réellement tenir le modèle", () => {
  it("contexte plus court d'abord, jamais sur un modèle qui tient déjà", () => {
    const m = M("qwen2.5-32b");
    expect(suggestion(m, Q("Q4_K_M"), 4096, MAC("rtx3090"))).toBeNull();
    const s = suggestion(m, Q("Q4_K_M"), 8192, MAC("rtx3090"));
    expect(s).toEqual({ type: "contexte", contexte: 4096 });
    expect(phraseSuggestion(s)).toBe(`Avec un contexte de ${nombre(4096)} jetons, le modèle tient en entier.`);
  });
  it("sinon quantification plus légère", () => {
    const m = M("llama-3.1-8b");
    const s = suggestion(m, Q("F16"), 2048, MAC("rtx3060"));
    expect(s?.type).toBe("quant");
  });
  it("pour chaque combinaison qui ne tient pas, la suggestion proposée tient vraiment", () => {
    let essais = 0;
    for (const m of MODELES)
      for (const q of QUANTS)
        for (const c of CONTEXTES.filter((x) => x <= m.contexteMax))
          for (const mac of MACHINES) {
            const s = suggestion(m, q, c, mac);
            if (!s) continue;
            essais++;
            const q2 = s.type === "quant" ? Q(s.quant) : q;
            const c2 = s.type === "contexte" ? s.contexte : c;
            expect(verdict(memoire(m, q2, c2), m, mac).type, `${m.id} ${q.id} ${c} ${mac.id}`).toBe("entier");
            if (s.type === "contexte") expect(c2).toBeLessThan(c);
            else expect(q2.bitsParPoids).toBeLessThan(q.bitsParPoids);
          }
    expect(essais).toBeGreaterThan(50);
  });
  it("aucune suggestion quand rien ne marche", () => {
    expect(suggestion(M("llama-3.3-70b"), Q("F16"), 131072, MAC("rpi5"))).toBeNull();
    expect(phraseSuggestion(null)).toMatch(/Aucun/);
  });
});

describe("médiane et écart", () => {
  it("médiane = la valeur du milieu, pas la meilleure", () => {
    expect(mediane([44.1, 45.3, 44.8])).toBe(44.8);
    expect(mediane([3, 1, 2])).toBe(2);
  });
  it("écart = (max - min) / médiane : 2,7 % pour l'exemple de la fiche", () => {
    expect(ecart([44.1, 45.3, 44.8])).toBeCloseTo(1.2 / 44.8, 10);
    expect(nombre(ecart([44.1, 45.3, 44.8]) * 100, 1)).toBe("2,7");
  });
});

describe("tri et filtres", () => {
  const now = Date.now();
  it("tri de départ : jetons par seconde décroissant ; clic inverse", () => {
    const d = trier(MESURES_EXEMPLE, { col: "jetons", dir: "desc" }, now).map((m) => mediane(m.passes));
    expect(d).toEqual([...d].sort((a, b) => b - a));
    const a = trier(MESURES_EXEMPLE, { col: "jetons", dir: "asc" }, now).map((m) => mediane(m.passes));
    expect(a).toEqual([...a].sort((x, y) => x - y));
  });
  it("chaque colonne trie sans perdre ni dupliquer de ligne", () => {
    for (const col of ["modele", "quant", "machine", "contexte", "jetons", "premier", "memoire", "par", "quand"] as const)
      for (const dir of ["asc", "desc"] as const) {
        const t = trier(MESURES_EXEMPLE, { col, dir }, now);
        expect(t.length).toBe(MESURES_EXEMPLE.length);
        expect(new Set(t.map((m) => m.id)).size).toBe(MESURES_EXEMPLE.length);
      }
    const q = trier(MESURES_EXEMPLE, { col: "quand", dir: "asc" }, now);
    expect(q[0]?.ilYaJours).toBe(1);
    const nom = trier(MESURES_EXEMPLE, { col: "modele", dir: "asc" }, now).map((m) => M(m.modele).nom);
    expect(nom).toEqual([...nom].sort((a, b) => a.localeCompare(b, "fr-CA")));
  });
  it("les trois filtres se cumulent", () => {
    const tous = MESURES_EXEMPLE.length;
    expect(tous).toBe(20);
    const a = filtrer(MESURES_EXEMPLE, { ...FILTRES_VIDES, modele: "llama-3.1-8b" });
    expect(a.length).toBe(6);
    const b = filtrer(MESURES_EXEMPLE, { ...FILTRES_VIDES, modele: "llama-3.1-8b", machine: "rtx3090" });
    expect(b.map((m) => m.id)).toEqual([2, 3]);
    const c = filtrer(MESURES_EXEMPLE, { ...FILTRES_VIDES, modele: "llama-3.1-8b", machine: "rtx3090", q: "q8" });
    expect(c.map((m) => m.id)).toEqual([3]);
    expect(filtrer(MESURES_EXEMPLE, { ...FILTRES_VIDES, q: "zzz" })).toEqual([]);
  });
  it("la recherche ignore la casse et les accents", () => {
    expect(filtrer(MESURES_EXEMPLE, { ...FILTRES_VIDES, q: "levesque" }).length).toBe(filtrer(MESURES_EXEMPLE, { ...FILTRES_VIDES, q: "LÉVESQUE" }).length);
    expect(filtrer(MESURES_EXEMPLE, { ...FILTRES_VIDES, q: "levesque" }).length).toBeGreaterThan(0);
  });
  it("seulement ce qui tient en entier sur la carte", () => {
    const t = filtrer(MESURES_EXEMPLE, { ...FILTRES_VIDES, tient: true });
    expect(t.length).toBeGreaterThan(0);
    expect(t.length).toBeLessThan(MESURES_EXEMPLE.length);
    for (const m of t) expect(verdict(memoire(M(m.modele), Q(m.quant), m.contexte), M(m.modele), MAC(m.machine)).type).toBe("entier");
    expect(t.some((m) => m.machine === "rpi5")).toBe(false);
  });
});

describe("comparer", () => {
  const trois = [1, 2, 4].map((id) => MESURES_EXEMPLE.find((m) => m.id === id)!);
  const lignes = comparer(trois);
  const ligne = (k: string) => lignes.find((l) => l.cle === k)!;
  it("huit grandeurs en lignes, une valeur par colonne", () => {
    expect(lignes.map((l) => l.libelle)).toEqual(["Modèle", "Quantification", "Machine", "Contexte", "Jetons par seconde", "Premier jeton", "Mémoire", "Mesuré par"]);
    for (const l of lignes) expect(l.valeurs.length).toBe(3);
  });
  it("écarts justes avec la première colonne", () => {
    // 44,8 / 109,5 / 141 jetons par seconde
    expect(ligne("jetons").ecarts).toEqual(["", formaterEcart(109.5 / 44.8 - 1), formaterEcart(141 / 44.8 - 1)]);
    expect(ligne("jetons").ecarts[1]).toBe("+ 144 %");
    expect(ligne("premier").ecarts[1]).toBe("− 55 %");
    expect(ligne("modele").ecarts).toEqual(["", "", ""]);
  });
  it("meilleure valeur : la plus haute pour la vitesse, la plus basse pour le délai et la mémoire", () => {
    expect(ligne("jetons").meilleures).toEqual([2]);
    expect(ligne("premier").meilleures).toEqual([2]);
    expect(ligne("memoire").meilleures).toEqual([0, 2]);
    expect(ligne("quant").meilleures).toEqual([]);
  });
  it("deux colonnes aussi", () => {
    expect(comparer(trois.slice(0, 2)).find((l) => l.cle === "jetons")!.meilleures).toEqual([1]);
  });
});

describe("soumettre : validation", () => {
  const bonne: Saisie = {
    modele: "llama-3.1-8b", quant: "Q4_K_M", machine: "rtx3060", contexte: "8192",
    p1: "44,1", p2: "45,3", p3: "44,8", premier: "210", memoire: "6,5", par: "Camille Tremblay",
  };
  it("une saisie complète donne une valeur, la médiane et l'écart", () => {
    const v = valider(bonne);
    expect(v.erreurs).toEqual({});
    expect(v.mediane).toBe(44.8);
    expect(nombre((v.ecart ?? 0) * 100, 1)).toBe("2,7");
    expect(v.valeur?.passes).toEqual([44.1, 45.3, 44.8]);
    expect(v.avertissements).toEqual([]);
  });
  it("formulaire vide : toutes les erreurs de la fiche", () => {
    const v = valider(SAISIE_VIDE);
    expect(v.valeur).toBeNull();
    expect(v.erreurs.passes).toBe("Les trois passes sont requises.");
    expect(v.erreurs.contexte).toBe("Entrer un nombre plus grand que zéro.");
    expect(v.erreurs.premier).toBe("Entrer un nombre plus grand que zéro.");
    expect(v.erreurs.memoire).toBe("Entrer un nombre plus grand que zéro.");
    expect(v.erreurs.par).toBe("Indiquer qui a mesuré.");
  });
  it("zéro, négatif et texte sont refusés", () => {
    for (const mauvais of ["0", "-3", "abc", "1,2,3"]) expect(valider({ ...bonne, premier: mauvais }).erreurs.premier).toBe("Entrer un nombre plus grand que zéro.");
    expect(valider({ ...bonne, p2: "0" }).erreurs.passes).toBe("Entrer un nombre plus grand que zéro.");
    expect(valider({ ...bonne, p3: "" }).erreurs.passes).toBe("Les trois passes sont requises.");
    expect(valider({ ...bonne, par: "   " }).erreurs.par).toBe("Indiquer qui a mesuré.");
  });
  it("contexte au-delà du maximum du modèle : refusé", () => {
    expect(valider({ ...bonne, modele: "gemma-2-9b", contexte: "16384" }).erreurs.contexte).toMatch(/ne dépasse pas/);
  });
  it("avertissement non bloquant quand l'écart dépasse 15 %", () => {
    const v = valider({ ...bonne, p1: "30", p2: "45", p3: "44" });
    expect(v.avertissements).toContain("Passes trop dispersées. Refaire la mesure machine au repos.");
    expect(v.valeur).not.toBeNull();
  });
  it("avertissement non bloquant quand la mémoire s'écarte de plus de 25 % du calcul", () => {
    const v = valider({ ...bonne, memoire: "12" });
    expect(v.avertissements.some((a) => a.startsWith("Mémoire loin de l'estimation (6,6 Go calculés)."))).toBe(true);
    expect(v.valeur).not.toBeNull();
    expect(valider({ ...bonne, memoire: "7,5" }).avertissements).toEqual([]);
  });
  it("lireNombre accepte virgule et point, refuse le reste", () => {
    expect(lireNombre("44,8")).toBe(44.8);
    expect(lireNombre(" 1 024 ")).toBe(1024);
    expect(Number.isNaN(lireNombre("4,4,4"))).toBe(true);
    expect(Number.isNaN(lireNombre(""))).toBe(true);
  });
});

describe("mesures locales", () => {
  const exemple: Mesure = {
    id: 101, modele: "llama-3.1-8b", quant: "Q4_K_M", machine: "rtx3060", contexte: 8192, passes: [1, 2, 3],
    premierJeton_ms: 100, memoire_Go: 6.5, par: "Camille Tremblay", ts: 5, locale: true,
  };
  it("relit ce qui a été stocké, ignore le reste", () => {
    expect(lireLocales(JSON.stringify([exemple]))).toEqual([exemple]);
    expect(lireLocales("pas du json")).toEqual([]);
    expect(lireLocales(null)).toEqual([]);
    expect(lireLocales(JSON.stringify([{ id: 1 }, exemple]))).toEqual([exemple]);
    expect(lireLocales(JSON.stringify([{ ...exemple, modele: "inconnu" }]))).toEqual([]);
  });
  it("l'identifiant suivant ne rencontre jamais ceux de l'exemple", () => {
    expect(prochainId([])).toBe(101);
    expect(prochainId([exemple])).toBe(102);
  });
  it("une mesure locale récente est en tête du tri par date", () => {
    const maintenant = 1_000_000_000_000;
    const nouvelle: Mesure = { ...exemple, ts: maintenant - 1000 };
    const t = trier([...MESURES_EXEMPLE, nouvelle], { col: "quand", dir: "asc" }, maintenant);
    expect(t[0]?.id).toBe(101);
  });
  it("la commande à copier reprend le contexte de la mesure", () => {
    expect(commandeMesure(exemple)).toBe("llama-bench -m llama-3.1-8b-Q4_K_M.gguf -c 8192 -ngl 99 -r 3 -p 512 -n 128");
  });
});

describe("données", () => {
  it("20 mesures d'exemple, 3 passes chacune, modèles et machines connus", () => {
    expect(MESURES_EXEMPLE.length).toBe(20);
    for (const m of MESURES_EXEMPLE) {
      expect(m.passes.length).toBe(3);
      expect(modeleDe(m.modele)).toBeTruthy();
      expect(machineDe(m.machine)).toBeTruthy();
      expect(quantDe(m.quant)).toBeTruthy();
      expect(m.contexte).toBeLessThanOrEqual(M(m.modele).contexteMax);
    }
  });
  it("bits par poids conformes au tableau de llama-quantize", () => {
    expect(QUANTS.map((q) => q.bitsParPoids)).toEqual([4, 4.89, 5.7, 6.56, 8.5, 16]);
  });
});
