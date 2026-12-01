"use client";
import { useMemo, useState } from "react";
import { ToggleGroup } from "radix-ui";
import { usePoste } from "./Poste";
import { journalCsv } from "./logique";

const TYPES = ["TOUS", "MANŒUVRE", "ALARME", "SYSTÈME"];

export function Journal() {
  const { etat: e } = usePoste();
  const [texte, setTexte] = useState("");
  const [type, setType] = useState("TOUS");
  const liste = useMemo(() => {
    const t = texte.trim().toLowerCase();
    return e.journal.filter((j) => (type === "TOUS" || j.type === type) && (!t || `${j.heure} ${j.type} ${j.evenement} ${j.operateur}`.toLowerCase().includes(t)));
  }, [e.journal, texte, type]);
  const exporter = () => {
    const blob = new Blob([journalCsv(liste)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "journal-poste-nova.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };
  return (
    <section className="p2-plein" aria-label="Journal">
      <div className="p2-barre-outils">
        <label className="p2-filtre-texte">
          <span>FILTRER</span>
          <input type="search" value={texte} onChange={(ev) => setTexte(ev.target.value)} placeholder="HEURE, ÉVÉNEMENT, OPÉRATEUR" />
        </label>
        <ToggleGroup.Root type="single" value={type} onValueChange={(v) => v && setType(v)} className="p2-filtres" aria-label="Filtrer par type">
          {TYPES.map((t) => <ToggleGroup.Item key={t} value={t} className="p2-touche">{t}</ToggleGroup.Item>)}
        </ToggleGroup.Root>
        <button type="button" className="p2-touche" onClick={exporter} disabled={!liste.length}>EXPORTER EN CSV</button>
        <span className="p2-compteur-droite">{liste.length} / {e.journal.length} LIGNES</span>
      </div>
      <div className="p2-table-zone">
        {liste.length === 0 ? <p className="p2-vide grand">AUCUNE LIGNE POUR CE FILTRE.</p> : (
          <table className="p2-table">
            <thead><tr><th>HEURE</th><th>TYPE</th><th>ÉVÉNEMENT</th><th>OPÉRATEUR</th></tr></thead>
            <tbody>{liste.map((j) => <tr key={j.id}><td className="p2-mono">{j.heure}</td><td>{j.type}</td><td>{j.evenement}</td><td>{j.operateur}</td></tr>)}</tbody>
          </table>
        )}
      </div>
    </section>
  );
}
