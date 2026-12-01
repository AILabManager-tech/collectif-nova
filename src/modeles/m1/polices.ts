import { Bodoni_Moda } from "next/font/google";
import localFont from "next/font/local";

/** Polices réservées au Modèle 1 (licence OFL). */
export const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["500"],
  style: ["normal"],
  display: "swap",
  variable: "--m1-titre",
});

/**
 * Literata (OFL, Google Fonts v40, sous-ensemble latin), servie depuis le dépôt :
 * le chargement Google a échoué à la construction sur Vercel (T-1018).
 * Chaque fichier est la police variable (graisses 400 à 600).
 */
export const literata = localFont({
  src: [
    { path: "./fonts/literata-normal.woff2", weight: "400 600", style: "normal" },
    { path: "./fonts/literata-italic.woff2", weight: "400 600", style: "italic" },
  ],
  display: "swap",
  variable: "--m1-texte",
});
