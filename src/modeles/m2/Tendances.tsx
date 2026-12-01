"use client";
import { useState } from "react";
import { ToggleGroup } from "radix-ui";
import { usePoste } from "./Poste";
import { Escalier } from "./Graphes";
import type { Serie } from "./Graphes";
import { REGL } from "./logique";
import type { Echantillon } from "./logique";

const PLAGES = [["2", "2 H"], ["8", "8 H"], ["24", "24 H"]] as const;

const PUISSANCES: Serie[] = [
  { cle: "charge", nom: "CHARGE", trait: "0", epais: 3 },
  { cle: "pv", nom: "PV", trait: "6 3" },
  { cle: "hydro", nom: "HYDRO", trait: "1 3" },
  { cle: "bat", nom: "BATT.", trait: "10 3 2 3" },
  { cle: "reseau", nom: "RÉSEAU", trait: "2 2" },
  { cle: "diesel", nom: "DIESEL", trait: "14 4" },
];

const fmt = (n: number, d = 0) => n.toFixed(d).replace(".", ",");

export function Tendances() {
  const { etat: e } = usePoste();
  const [h, setH] = useState<string>("24");
  const [idx, setIdx] = useState<number | null>(null);
  const n = Number(h) * 12;
  const d: Echantillon[] = e.historique.slice(-n);
  const i = idx !== null && idx < d.length ? idx : d.length - 1;
  const s = d[i]!;
  return (
    <section className="p2-plein p2-tend" aria-label="Tendances">
      <div className="p2-barre-outils">
        <ToggleGroup.Root type="single" value={h} onValueChange={(v) => v && setH(v)} className="p2-filtres" aria-label="Durée affichée">
          {PLAGES.map(([v, nom]) => <ToggleGroup.Item key={v} value={v} className="p2-touche">{nom}</ToggleGroup.Item>)}
        </ToggleGroup.Root>
        <span className="p2-compteur-droite">{idx !== null ? "RÉTICULE À " : "DERNIÈRE VALEUR À "}<b className="p2-mono">{new Date(s.t * 1000).toISOString().slice(11, 16)}</b></span>
      </div>
      <div className="p2-tend-grille">
        <div className="p2-tend-graphes">
          <div className="p2-graphe grand"><span className="p2-graphe-titre">PUISSANCES kW</span>
            <Escalier donnees={d} series={PUISSANCES} syncId="tend" onSurvol={setIdx} afficherAxeX={false} unite="kW" etiquetteFin margeDroite={62} /></div>
          <div className="p2-graphe"><span className="p2-graphe-titre">CHARGE DE LA BATTERIE %</span>
            <Escalier donnees={d} series={[{ cle: "soc", nom: "CHARGE", trait: "0", epais: 2 }]} syncId="tend" onSurvol={setIdx} afficherAxeX={false} margeDroite={62} domaine={[0, 100]} plage={REGL.plages.batterie_pct as [number, number]} unite="%" /></div>
          <div className="p2-graphe"><span className="p2-graphe-titre">FRÉQUENCE Hz</span>
            <Escalier donnees={d} series={[{ cle: "f", nom: "FRÉQ.", trait: "0", epais: 2 }]} syncId="tend" onSurvol={setIdx} afficherAxeX={false} margeDroite={62} domaine={[59, 61]} plage={REGL.plages.frequence_Hz as [number, number]} decimales={1} unite="Hz" /></div>
          <div className="p2-graphe"><span className="p2-graphe-titre">TENSION p.u.</span>
            <Escalier donnees={d} series={[{ cle: "v", nom: "TENSION", trait: "0", epais: 2 }]} syncId="tend" onSurvol={setIdx} margeDroite={62} domaine={[0.9, 1.1]} plage={REGL.plages.tension_pu as [number, number]} decimales={2} unite="p.u." /></div>
        </div>
        <aside className="p2-tend-valeurs" aria-label="Valeurs au réticule">
          <h2>VALEURS</h2>
          <dl className="p2-liste-val compact">
            {PUISSANCES.map((p) => <div key={p.cle}><dt>{p.nom}</dt><dd className="p2-mono">{fmt(s[p.cle] as number)} kW</dd></div>)}
            <div><dt>BATTERIE</dt><dd className="p2-mono">{fmt(s.soc)} %</dd></div>
            <div><dt>FRÉQUENCE</dt><dd className="p2-mono">{fmt(s.f, 2)} Hz</dd></div>
            <div><dt>TENSION</dt><dd className="p2-mono">{fmt(s.v, 3)} p.u.</dd></div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
