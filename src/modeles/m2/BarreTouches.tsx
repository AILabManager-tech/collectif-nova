"use client";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { usePoste } from "./Poste";

const TOUCHES = [
  { n: 1, href: "/modele-2", nom: "VUE D'ENSEMBLE" },
  { n: 2, href: "/modele-2/unifilaire", nom: "UNIFILAIRE" },
  { n: 3, href: "/modele-2/alarmes", nom: "ALARMES" },
  { n: 4, href: "/modele-2/tendances", nom: "TENDANCES" },
  { n: 5, href: "/modele-2/journal", nom: "JOURNAL" },
];

export function BarreTouches({ ecran }: { ecran: number }) {
  const { vitesse, setVitesse, pause, setPause } = usePoste();
  return (
    <footer className="p2-touches">
      <nav aria-label="Écrans du poste">
        {TOUCHES.map((t, i) => (
          <Link key={t.n} href={t.href} className="p2-touche" aria-current={ecran === i ? "page" : undefined} aria-label={`${t.n} ${t.nom}`}>
            <b>{t.n}</b><span className="p2-touche-nom"> {t.nom}</span>
          </Link>
        ))}
      </nav>
      <div className="p2-commandes-temps" role="group" aria-label="Simulation du temps">
        <button type="button" className="p2-touche" aria-pressed={pause} onClick={() => setPause(!pause)}>
          {pause ? <Play size={16} strokeWidth={1.5} aria-hidden="true" /> : <Pause size={16} strokeWidth={1.5} aria-hidden="true" />}
          <span className="p2-touche-nom"> {pause ? "REPRISE" : "PAUSE"}</span>
        </button>
        {[1, 60, 600].map((v) => (
          <button key={v} type="button" className="p2-touche" aria-pressed={vitesse === v} aria-label={`Vitesse fois ${v}`} onClick={() => setVitesse(v)}>×{v}</button>
        ))}
      </div>
      <span className="p2-pied">SITE D&apos;ESSAI · RÉSEAU ET DONNÉES INVENTÉS</span>
    </footer>
  );
}
