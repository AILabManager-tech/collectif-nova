import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BandeauNova } from "@/coquille/BandeauNova";
import { ROBOTS } from "@/lib/meta";
import "@/modeles/m5/styles.css";

export const metadata: Metadata = { title: "Modèle 5 · Collectif Nova", robots: ROBOTS };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr-CA" data-modele="m5">
      <body>
        <BandeauNova actif={5} />
        <main id="contenu" tabIndex={-1}>
          {children}
        </main>
      </body>
    </html>
  );
}
