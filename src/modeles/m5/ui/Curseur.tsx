"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { spring } from "./springs";

export type Cran = { valeur: number; libelle: string; court: string; inactif?: boolean };

/** Curseur à crans : rail, un repère par cran, pouce qui glisse. Les crans inactifs sont sautés. */
export function Curseur({ crans, valeur, onChange, etiquette, texteValeur }: {
  crans: Cran[]; valeur: number; onChange: (v: number) => void; etiquette: string; texteValeur: string;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const reduit = useReducedMotion();
  const idx = Math.max(0, crans.findIndex((c) => c.valeur === valeur));
  const pas = crans.length - 1;
  const permis = crans.map((c, i) => (c.inactif ? -1 : i)).filter((i) => i >= 0);

  const versPointeur = (e: PointerEvent) => {
    const r = rail.current?.getBoundingClientRect();
    if (!r) return;
    const t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const cible = Math.round(t * pas);
    const proche = permis.reduce((a, b) => (Math.abs(b - cible) < Math.abs(a - cible) ? b : a), permis[0] ?? 0);
    const c = crans[proche];
    if (c && c.valeur !== valeur) onChange(c.valeur);
  };
  const touches = (e: KeyboardEvent) => {
    const pos = permis.indexOf(idx);
    let n = pos;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") n = Math.min(permis.length - 1, pos + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") n = Math.max(0, pos - 1);
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = permis.length - 1;
    else return;
    e.preventDefault();
    const c = crans[permis[n] ?? 0];
    if (c) onChange(c.valeur);
  };

  return (
    <div className="m5-curseur">
      <div
        ref={rail}
        className="m5-curseur-zone"
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          versPointeur(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons) versPointeur(e);
        }}
      >
        <div className="m5-curseur-rail" aria-hidden="true">
          <div className="m5-curseur-plein" style={{ width: `${(idx / pas) * 100}%` }} />
          {crans.map((c, i) => (
            <span key={c.valeur} className="m5-cran" data-inactif={c.inactif || undefined} style={{ left: `${(i / pas) * 100}%` }} />
          ))}
        </div>
        <motion.div
          role="slider"
          tabIndex={0}
          aria-label={etiquette}
          aria-valuemin={crans[0]?.valeur}
          aria-valuemax={permis.length ? crans[permis[permis.length - 1] ?? 0]?.valeur : crans[0]?.valeur}
          aria-valuenow={valeur}
          aria-valuetext={texteValeur}
          className="m5-curseur-pouce"
          initial={false}
          animate={{ left: `${(idx / pas) * 100}%` }}
          transition={reduit ? { duration: 0 } : spring.moderate}
          onKeyDown={touches}
        />
      </div>
      <div className="m5-curseur-libelles" aria-hidden="true">
        {crans.map((c, i) => (
          <span key={c.valeur} className="m5-curseur-libelle" data-actif={i === idx} data-inactif={c.inactif || undefined} style={{ left: `${(i / pas) * 100}%` }}>
            <span className="m5-long">{c.libelle}</span>
            <span className="m5-court">{c.court}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
