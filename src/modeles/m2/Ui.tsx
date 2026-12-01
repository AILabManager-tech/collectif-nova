"use client";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Prio } from "./logique";

/** Pastille d'alarme : forme + chiffre + contour, lisible en niveaux de gris. */
export function Pastille({ prio, taille = 20 }: { prio: Prio; taille?: number }) {
  const fond = { 1: "#B00020", 2: "#FFD400", 3: "#E8730C", D: "#A3157A" }[prio];
  const texte = prio === 1 || prio === "D" ? "#FFFFFF" : "#0F1419";
  const forme =
    prio === 1 ? <rect x="2" y="2" width="20" height="20" /> :
    prio === 2 ? <polygon points="12,2 23,22 1,22" /> :
    prio === 3 ? <polygon points="12,1 23,12 12,23 1,12" /> :
    <circle cx="12" cy="12" r="10.5" />;
  return (
    <svg className="p2-pastille" width={taille} height={taille} viewBox="0 0 24 24" role="img" aria-label={prio === "D" ? "Diagnostic" : `Priorité ${prio}`}>
      <g fill={fond} stroke="#0F1419" strokeWidth="1.4" strokeLinejoin="miter">{forme}</g>
      <text x="12" y={prio === 2 ? 19 : 16.5} textAnchor="middle" fontSize="12" fontWeight="700" fill={texte} fontFamily="var(--m2-mono), monospace">
        {prio === "D" ? "D" : prio}
      </text>
    </svg>
  );
}

export function Tuile({ titre, droite, children, className = "", hachure = false }: { titre: string; droite?: ReactNode; children: ReactNode; className?: string; hachure?: boolean }) {
  return (
    <section className={`p2-tuile ${className}`} aria-label={titre}>
      <header className={`p2-tuile-tete${hachure ? " hachure" : ""}`}>
        <h2>{titre}</h2>
        {droite !== undefined && <span className="p2-tuile-droite">{droite}</span>}
      </header>
      <div className="p2-tuile-corps">{children}</div>
    </section>
  );
}

/** Valeur qui change : simple liseré bleu acier de 300 ms, aucun défilement de chiffres. */
export function Val({ v, className = "" }: { v: string; className?: string }) {
  const [flash, setFlash] = useState(false);
  const prec = useRef(v);
  useEffect(() => {
    if (prec.current === v) return;
    prec.current = v;
    setFlash(true);
    const id = window.setTimeout(() => setFlash(false), 300);
    return () => window.clearTimeout(id);
  }, [v]);
  return <span className={`p2-val ${className}${flash ? " flash" : ""}`}>{v}</span>;
}

export const kW = (n: number) => `${Math.round(n).toLocaleString("fr-CA").replace(/ /g, " ")}`;
export const hz = (n: number) => n.toFixed(2).replace(".", ",");
export const pu = (n: number) => n.toFixed(3).replace(".", ",");

/** Champ numérique : valeur à droite, unité dans une case grise, touches − et + attenantes. */
export function ChampNumerique({ id, etiquette, valeur, min, max, pas = 1, unite, onChange }: { id: string; etiquette: string; valeur: number; min: number; max: number; pas?: number; unite: string; onChange: (n: number) => void }) {
  const borne = (n: number) => Math.min(max, Math.max(min, n));
  return (
    <div className="p2-champ">
      <label htmlFor={id}>{etiquette}</label>
      <div className="p2-champ-ligne">
        <button type="button" className="p2-champ-pm" aria-label={`Diminuer ${etiquette}`} onClick={() => onChange(borne(valeur - pas))}>−</button>
        <input
          id={id}
          inputMode="numeric"
          value={valeur}
          onChange={(e) => {
            const n = Number(e.target.value.replace(/[^\d-]/g, ""));
            if (Number.isFinite(n)) onChange(borne(n));
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              onChange(borne(valeur + (e.key === "ArrowUp" ? pas : -pas)));
            }
          }}
        />
        <span className="p2-unite">{unite}</span>
        <button type="button" className="p2-champ-pm" aria-label={`Augmenter ${etiquette}`} onClick={() => onChange(borne(valeur + pas))}>+</button>
      </div>
    </div>
  );
}
