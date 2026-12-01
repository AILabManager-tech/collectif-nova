import { Bodoni_Moda, Literata } from "next/font/google";

/** Polices réservées au Modèle 1 (licence OFL). */
export const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["500"],
  style: ["normal"],
  display: "swap",
  variable: "--m1-titre",
});

export const literata = Literata({
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--m1-texte",
});
