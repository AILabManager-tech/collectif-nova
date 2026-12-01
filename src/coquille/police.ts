import { Hanken_Grotesk } from "next/font/google";

/** Police de la coquille seulement (bandeau et accueil). Aucun modèle ne l'utilise. */
export const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});
