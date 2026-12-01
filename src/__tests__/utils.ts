import { readdirSync, readFileSync, statSync } from "fs";
import { join } from "path";

export const RACINE = join(__dirname, "..", "..");
export const SRC = join(RACINE, "src");

export function fichiers(dir: string, ext = /\.(tsx?|css|json|mjs)$/): string[] {
  const sortie: string[] = [];
  for (const nom of readdirSync(dir)) {
    const p = join(dir, nom);
    if (statSync(p).isDirectory()) sortie.push(...fichiers(p, ext));
    else if (ext.test(nom)) sortie.push(p);
  }
  return sortie;
}

export const lire = (p: string) => readFileSync(p, "utf8");

/** Fichiers de production : tout src/ sauf les tests eux-mêmes. */
export const prod = () => fichiers(SRC).filter((f) => !f.includes("__tests__"));
