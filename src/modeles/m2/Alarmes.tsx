"use client";
import { useState } from "react";
import { ToggleGroup } from "radix-ui";
import { usePoste } from "./Poste";
import { Pastille } from "./Ui";
import { compteurs } from "./logique";
import type { Alarme } from "./logique";

const FILTRES = [["TOUTES", "TOUTES"], ["1", "P1"], ["2", "P2"], ["3", "P3"], ["D", "DIAGNOSTIC"]] as const;

export function Alarmes() {
  const { etat: e, dispatch } = usePoste();
  const [filtre, setFiltre] = useState<string>("TOUTES");
  const n = compteurs(e);
  const liste = e.alarmes.filter((a) => filtre === "TOUTES" || String(a.prio) === filtre);
  const sel = new Set(e.alarmesSel);
  const basculer = (a: Alarme) => dispatch({ t: "alarmesSel", ids: sel.has(a.id) ? e.alarmesSel.filter((x) => x !== a.id) : [...e.alarmesSel, a.id] });
  const acquittables = e.alarmesSel.filter((id) => e.alarmes.find((a) => a.id === id && a.etat !== "ACQUITTÉE"));
  return (
    <section className="p2-plein" aria-label="Alarmes">
      <div className="p2-barre-outils">
        <ToggleGroup.Root type="single" value={filtre} onValueChange={(v) => v && setFiltre(v)} className="p2-filtres" aria-label="Filtrer par priorité">
          {FILTRES.map(([v, nom]) => <ToggleGroup.Item key={v} value={v} className="p2-touche">{nom}</ToggleGroup.Item>)}
        </ToggleGroup.Root>
        <button type="button" className="p2-touche" disabled={!acquittables.length} onClick={() => dispatch({ t: "acquitter", ids: acquittables })}>ACQUITTER LA SÉLECTION</button>
        {!acquittables.length && <span className="p2-raison">CHOISIR UNE LIGNE NON ACQUITTÉE</span>}
        <span className="p2-legende-prio">P1 URGENTE · P2 IMPORTANTE · P3 MINEURE · D DIAGNOSTIC</span>
        <span className="p2-compteur-droite" aria-live="polite">{n.actives} ACTIVES · {n.nonAcq} NON ACQUITTÉE{n.nonAcq > 1 ? "S" : ""}</span>
      </div>
      <div className="p2-table-zone">
        {liste.length === 0 ? (
          <p className="p2-vide grand">AUCUNE ALARME ACTIVE.</p>
        ) : (
          <table className="p2-table p2-table-alarmes">
            <thead><tr><th>PRIO</th><th>HEURE</th><th>APPAREIL</th><th>MESSAGE</th><th>ÉTAT</th><th>ACTION</th></tr></thead>
            <tbody>
              {liste.map((a) => (
                <tr key={a.id} className={`${a.etat === "NON ACQUITTÉE" ? "non-acq" : a.etat === "RETOUR À LA NORMALE" ? "retour" : ""}${sel.has(a.id) ? " choisie" : ""}`} aria-selected={sel.has(a.id)} onClick={() => basculer(a)}>
                  <td><span className={a.etat === "NON ACQUITTÉE" ? "p2-clignote" : ""}><Pastille prio={a.prio} /></span></td>
                  <td className="p2-mono">{a.heure}</td>
                  <td>{a.appareil}</td>
                  <td>{a.message}</td>
                  <td>{a.etat}</td>
                  <td>
                    <button type="button" className="p2-touche petite" disabled={a.etat === "ACQUITTÉE"} onClick={(ev) => { ev.stopPropagation(); dispatch({ t: "acquitter", ids: [a.id] }); }}>
                      ACQUITTER
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
