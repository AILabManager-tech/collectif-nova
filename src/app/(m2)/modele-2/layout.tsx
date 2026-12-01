import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BandeauNova } from "@/coquille/BandeauNova";
import { ROBOTS } from "@/lib/meta";
import { b612, b612mono } from "@/modeles/m2/polices";
import { PosteProvider } from "@/modeles/m2/Poste";
import "@/modeles/m2/styles.css";

export const metadata: Metadata = {
  title: "Poste Nova · Microréseau",
  description: "Poste de conduite d'un microréseau électrique : surveiller, manœuvrer, acquitter, relire le journal.",
  robots: ROBOTS,
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr-CA" data-modele="m2" className={`${b612.variable} ${b612mono.variable}`}>
      <body>
        <BandeauNova actif={2} />
        <PosteProvider>{children}</PosteProvider>
      </body>
    </html>
  );
}
