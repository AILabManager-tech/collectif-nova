import { Figtree, Martian_Mono, Sora } from "next/font/google";

/** Polices réservées au Modèle 4 (licence OFL) : Sora pour les titres, Figtree pour le texte, Martian Mono pour les cotes. */
export const sora = Sora({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap", variable: "--m4-titre" });
export const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap", variable: "--m4-texte" });
export const martian = Martian_Mono({ subsets: ["latin"], weight: ["400", "500"], display: "swap", variable: "--m4-mono" });
