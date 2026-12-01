import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BandeauNova } from "@/coquille/BandeauNova";
import { ROBOTS } from "@/lib/meta";
import { azeret } from "@/modeles/m5/polices";
import { EtalonProvider } from "@/modeles/m5/Etat";
import { Coque } from "@/modeles/m5/Coque";
import "@/modeles/m5/styles.css";

export const metadata: Metadata = {
  title: { default: "Étalon · Mesures", template: "%s · Étalon" },
  description: "Banc de mesure des modèles de langage qui tournent sur sa propre machine : table de mesures, calculateur de mémoire, comparaison, protocole.",
  robots: ROBOTS,
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr-CA" data-modele="m5" className={azeret.variable}>
      <body>
        <BandeauNova actif={5} />
        <EtalonProvider>
          <Coque>{children}</Coque>
        </EtalonProvider>
      </body>
    </html>
  );
}
