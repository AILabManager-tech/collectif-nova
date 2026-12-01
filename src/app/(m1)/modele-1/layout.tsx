import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BandeauNova } from "@/coquille/BandeauNova";
import { ROBOTS } from "@/lib/meta";
import { bodoni, literata } from "@/modeles/m1/polices";
import "@/modeles/m1/styles.css";

export const metadata: Metadata = {
  title: "L'Étoile invitée · Collectif Nova",
  description: "Dans la Couronne boréale, une étoile se prépare à se rallumer. Un récit à lire, avec courbe de lumière, carte du ciel et carnet d'observation.",
  robots: ROBOTS,
};

/** Pose la vision nocturne avant la première peinture, pour éviter un éclair de la mauvaise couleur. */
const AVANT_PEINTURE = `try{if(localStorage.getItem("nova-m1-nuit")==="1")document.documentElement.dataset.nuit="true"}catch(e){}`;

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr-CA" data-modele="m1" className={`${bodoni.variable} ${literata.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: AVANT_PEINTURE }} />
      </head>
      <body>
        <BandeauNova actif={1} />
        <main id="contenu" tabIndex={-1}>
          {children}
        </main>
      </body>
    </html>
  );
}
