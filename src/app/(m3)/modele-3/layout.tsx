import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BandeauNova } from "@/coquille/BandeauNova";
import { ROBOTS } from "@/lib/meta";
import { bricolage } from "@/modeles/m3/polices";
import "@/modeles/m3/styles.css";

export const metadata: Metadata = {
  title: "Murmuration · Collectif Nova",
  description: "Trois règles, aucun chef : un simulateur d'essaim pour voir l'ordre naître.",
  robots: ROBOTS,
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr-CA" data-modele="m3" className={bricolage.variable}>
      <body>
        <BandeauNova actif={3} />
        <main id="contenu" tabIndex={-1}>
          {children}
        </main>
      </body>
    </html>
  );
}
