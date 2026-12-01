import { B612, B612_Mono } from "next/font/google";

/** Polices réservées au Modèle 2 (licence OFL) : dessinées pour les écrans de poste de pilotage. */
export const b612 = B612({ subsets: ["latin"], weight: ["400", "700"], display: "swap", variable: "--m2-texte" });
export const b612mono = B612_Mono({ subsets: ["latin"], weight: ["400", "700"], display: "swap", variable: "--m2-mono" });
