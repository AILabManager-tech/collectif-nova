import { describe, expect, it, vi } from "vitest";
import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { render, screen } from "@testing-library/react";
import { BandeauNova } from "@/coquille/BandeauNova";
import { MODELES } from "@/coquille/modeles";
import nextConfig from "../../next.config.mjs";
import { RACINE, SRC, fichiers, lire, prod } from "./utils";

vi.mock("next/font/google", () => ({
  Hanken_Grotesk: () => ({ className: "hanken" }),
}));

describe("francais", () => {
  const brut = [...prod(), join(RACINE, "package.json"), join(RACINE, "next.config.mjs")]
    .map(lire).join("\n");
  it("aucune trace de next-intl, de l'anglais ou de /en", () => {
    expect(brut).not.toMatch(/next-intl/);
    expect(brut).not.toMatch(/lang="en/);
    expect(brut).not.toMatch(/locale: ?"en"/);
    expect(existsSync(join(RACINE, "messages"))).toBe(false);
    expect(existsSync(join(SRC, "i18n"))).toBe(false);
    expect(existsSync(join(SRC, "middleware.ts"))).toBe(false);
    expect(existsSync(join(SRC, "app", "[locale]"))).toBe(false);
  });
  it("toutes les mises en page racines sont fr-CA", () => {
    const layouts = prod().filter((f) => /layout\.tsx$/.test(f));
    expect(layouts.length).toBe(6);
    for (const l of layouts) expect(lire(l)).toContain('lang="fr-CA"');
  });
});

describe("hors-sujet", () => {
  it("aucun mot d'Auxo, Loi 25, CRM ou cookies sous src/", () => {
    for (const f of prod()) expect(lire(f), f).not.toMatch(/auxo|loi 25|\bcrm\b|cookie/i);
  });
});

describe("donnees-exemple", () => {
  it("courriels en example.com, téléphones en 555-01xx", () => {
    for (const f of prod()) {
      const t = lire(f);
      for (const m of t.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) ?? [])
        if (!/^@/.test(m) && !/\.(css|svg|png)$/.test(m)) expect(m, f).toMatch(/@example\.com$/);
      for (const m of t.match(/\b\d{3}[-. ]\d{4}\b/g) ?? []) expect(m, f).toMatch(/^555[-. ]01\d\d$/);
    }
  });
});

describe("cloisons", () => {
  it("aucun fichier sous src/components", () => {
    expect(existsSync(join(SRC, "components"))).toBe(false);
  });
  it("un modèle n'importe rien d'un autre modèle", () => {
    const fichiersModele = (n: number) => [
      ...fichiers(join(SRC, "modeles", `m${n}`)),
      ...fichiers(join(SRC, "app", `(m${n})`)),
    ];
    for (let n = 1; n <= 5; n++)
      for (const f of fichiersModele(n))
        for (const [, num] of lire(f).matchAll(/modeles\/m(\d)/g))
          expect(Number(num), f).toBe(n);
  });
  it("un modèle n'importe de la coquille que BandeauNova (et meta)", () => {
    for (let n = 1; n <= 5; n++)
      for (const f of fichiers(join(SRC, "modeles", `m${n}`))) {
        expect(lire(f), f).not.toMatch(/@\/coquille/);
      }
  });
});

describe("polices", () => {
  it("chaque famille next/font n'apparaît que dans un seul dossier", () => {
    const vues = new Map<string, Set<string>>();
    for (const f of prod()) {
      const t = lire(f);
      if (!t.includes("next/font")) continue;
      for (const [, nom] of t.matchAll(/import \{([^}]+)\} from "next\/font\/google"/g))
        for (const fam of nom!.split(",").map((s) => s.trim()).filter(Boolean)) {
          const zone = f.replace(SRC, "").split("/")[2] ?? "";
          vues.set(fam, (vues.get(fam) ?? new Set()).add(f.includes("coquille") ? "coquille" : zone));
        }
    }
    for (const [fam, z] of vues) expect(z.size, fam).toBe(1);
  });
});

describe("contraste", () => {
  const lum = (h: string) => {
    const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
  };
  const ratio = (a: string, b: string) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x! + 0.05) / (y! + 0.05);
  };
  const jetons = JSON.parse(
    readFileSync(join(RACINE, "docs/refonte-2026-12/donnees/jetons.json"), "utf8"),
  );
  for (const th of ["coquille", "m1", "m2", "m3", "m4", "m5"]) {
    it(`thème ${th}`, () => {
      const t = jetons[th];
      for (const couche of ["fond", "surface", "sureleve"]) {
        expect(ratio(t.texte, t[couche]), `${th} texte/${couche}`).toBeGreaterThanOrEqual(7);
        expect(ratio(t.secondaire, t[couche]), `${th} sec/${couche}`).toBeGreaterThanOrEqual(4.5);
        expect(ratio(t.bordure, t[couche]), `${th} bordure/${couche}`).toBeGreaterThanOrEqual(3);
      }
      if (th === "m2") expect(lum(t.fond)).toBeLessThanOrEqual(lum("#E7EAED"));
    });
  }
});

describe("routes", () => {
  it("l'accueil et les 5 modèles ont leur page", () => {
    expect(existsSync(join(SRC, "app", "(accueil)", "page.tsx"))).toBe(true);
    for (let n = 1; n <= 5; n++) {
      expect(existsSync(join(SRC, "app", `(m${n})`, `modele-${n}`, "page.tsx"))).toBe(true);
      expect(existsSync(join(SRC, "modeles", `m${n}`))).toBe(true);
    }
  });
  it("les anciennes adresses redirigent vers /", async () => {
    const r = await nextConfig.redirects!();
    const sources = r.map((x: { source: string }) => x.source);
    for (const s of ["/fr", "/en", "/fr/:chemin*", "/en/:chemin*", "/a-propos", "/services", "/contact"])
      expect(sources).toContain(s);
    for (const x of r) expect(x.destination).toBe("/");
  });
  it("noindex sur tout le site", () => {
    for (const f of prod().filter((p) => /layout\.tsx$/.test(p))) expect(lire(f)).toContain("ROBOTS");
    expect(lire(join(SRC, "lib", "meta.ts"))).toContain("index: false");
  });
});

describe("bandeau", () => {
  it("5 liens Modèle 1 à 5, aria-current sur l'actif, lien d'évitement en premier", () => {
    const { container } = render(<BandeauNova actif={3} />);
    expect(container.querySelector("a")!.textContent).toBe("Aller au contenu");
    const liens = screen.getAllByRole("link", { name: /^Modèle \d$/ });
    expect(liens).toHaveLength(5);
    expect(liens.map((l) => l.getAttribute("href"))).toEqual(MODELES.map((m) => m.chemin));
    expect(liens.filter((l) => l.getAttribute("aria-current") === "page")).toHaveLength(1);
    expect(liens[2]!.getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("navigation", { name: "Modèles" })).toBeTruthy();
  });
  it("aucun actif sur l'accueil", () => {
    const { container } = render(<BandeauNova />);
    expect(container.querySelector("[aria-current]")).toBeNull();
  });
});
