"use client";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { motion, useDragControls } from "motion/react";
import { X } from "@phosphor-icons/react";

const lire = (id: string) => {
  try { const v = JSON.parse(window.localStorage.getItem(`nova-m3-pos-${id}`) ?? "null"); return v && typeof v.x === "number" ? v as { x: number; y: number } : { x: 0, y: 0 }; } catch { return { x: 0, y: 0 }; }
};

/** Fenêtre flottante : la barre de titre sert de poignée, la position est mémorisée, ressort d'ouverture. */
export function Panneau({ id, titre, ouvert, onFermer, depart, mobile, reduit, children, largeur = 340 }: {
  id: string; titre: string; ouvert: boolean; onFermer: () => void; depart: { left?: number; right?: number; top?: number; bottom?: number };
  mobile: boolean; reduit: boolean; children: ReactNode; largeur?: number;
}) {
  const controles = useDragControls();
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => setPos(lire(id)), [id]);
  useEffect(() => { if (ouvert && ref.current) ref.current.focus({ preventScroll: true }); }, [ouvert]);
  if (!ouvert) return null;
  return (
    <motion.section
      ref={ref} tabIndex={-1} role="dialog" aria-label={titre} className={`m3-panneau${mobile ? " tiroir" : ""}`}
      data-panneau={id}
      style={mobile ? undefined : { ...depart, width: largeur, x: pos.x, y: pos.y }}
      initial={reduit ? false : mobile ? { y: 80, opacity: 0 } : { scale: 0.9, opacity: 0 }}
      animate={reduit ? undefined : mobile ? { y: 0, opacity: 1 } : { scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 420, damping: 30 }}
      drag={!mobile} dragListener={false} dragControls={controles} dragMomentum={!reduit} dragElastic={0.1} dragTransition={{ power: 0.12, timeConstant: 200 }}
      onDragEnd={(_, info) => {
        const n = { x: pos.x + info.offset.x, y: pos.y + info.offset.y };
        setPos(n);
        try { window.localStorage.setItem(`nova-m3-pos-${id}`, JSON.stringify(n)); } catch { /* mémoire refusée */ }
      }}
    >
      <header className="m3-panneau-barre" onPointerDown={(e) => { if (!mobile && (e.target as HTMLElement).closest("button") === null) controles.start(e); }}>
        <h2>{titre}</h2>
        <button type="button" className="m3-fermer" aria-label={`Fermer ${titre}`} onClick={onFermer}><X weight="fill" size={16} /></button>
      </header>
      <div className="m3-panneau-corps">{children}</div>
    </motion.section>
  );
}
