import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BandeauNova } from "@/coquille/BandeauNova";
import { hanken } from "@/coquille/police";
import { ROBOTS } from "@/lib/meta";
import "./accueil.css";

export const metadata: Metadata = {
  title: "Collectif Nova",
  description: "Site d'essai : cinq modèles complets, cinq façons de faire de la science à plusieurs.",
  robots: ROBOTS,
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr-CA" data-modele="coquille">
      <body className={hanken.className}>
        <BandeauNova />
        <main id="contenu" tabIndex={-1}>
          {children}
        </main>
      </body>
    </html>
  );
}
