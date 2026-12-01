import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { BandeauNova } from "@/coquille/BandeauNova";
import { ROBOTS } from "@/lib/meta";
import { Kit, SCRIPT_ENTREE } from "@/modeles/m4/Kit";
import { figtree, martian, sora } from "@/modeles/m4/polices";
import "@/modeles/m4/styles.css";

export const metadata: Metadata = {
  title: "Nova-µ : détecteur de muons à souder pour l'établi et la classe de physique",
  description: "Trousse de 43 pièces à souder en trois heures, puis un appareil qui compte les particules cosmiques de votre table. Réservation d'essai, rien n'est envoyé.",
  robots: ROBOTS,
  openGraph: { type: "website", title: "Nova-µ : un détecteur de muons à souder soi-même", description: "Trousse de 43 pièces, trois heures de soudure, environ 25 muons comptés par minute.", locale: "fr_CA", images: ["/m4/share.jpg"] },
  twitter: { card: "summary_large_image" },
  other: { "site-kind": "tech", "page-type": "product" },
};

export const viewport: Viewport = { themeColor: "#114A37", width: "device-width", initialScale: 1, viewportFit: "cover" };

const FEUILLES = ["system.css", "ui/cards.css", "motion/motion.css", "backgrounds/backgrounds.css", "layout/layout.css", "icons/icon.css"];

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="fr-CA"
      data-modele="m4"
      data-type="product"
      data-radius="soft"
      data-buttons="arrow"
      data-motion="on"
      className={`${sora.variable} ${figtree.variable} ${martian.variable}`}
      suppressHydrationWarning
    >
      <head>
        {FEUILLES.map((f) => (
          <link key={f} rel="stylesheet" href={`/m4/assets/${f}`} />
        ))}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_ENTREE }} />
      </head>
      <body suppressHydrationWarning>
        <BandeauNova actif={4} />
        {children}
        <Kit />
      </body>
    </html>
  );
}
