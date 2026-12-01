"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { spring } from "./springs";

const FOCALISABLE = 'button:not([disabled]), [href], input, [tabindex]:not([tabindex="-1"])';

/** Fenêtre modale : fond voilé, focus piégé, Échap ferme, le focus revient à l'élément d'origine. */
export function Dialogue({ titre, onFermer, children, large }: { titre: string; onFermer: () => void; children: ReactNode; large?: boolean }) {
  const id = useId();
  const boite = useRef<HTMLDivElement>(null);
  const reduit = useReducedMotion();
  useEffect(() => {
    const origine = document.activeElement as HTMLElement | null;
    const premier = boite.current?.querySelector<HTMLElement>("[data-focus-initial]") ?? boite.current?.querySelector<HTMLElement>(FOCALISABLE);
    premier?.focus();
    return () => origine?.focus?.();
  }, []);
  return (
    <div className="m5-voile" onMouseDown={(e) => e.target === e.currentTarget && onFermer()}>
      <motion.div
        ref={boite}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={`m5-dialogue${large ? " m5-dialogue--large" : ""}`}
        initial={reduit ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reduit ? { duration: 0 } : spring.moderate}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            onFermer();
          } else if (e.key === "Tab") {
            const f = Array.from(boite.current?.querySelectorAll<HTMLElement>(FOCALISABLE) ?? []);
            const premier = f[0];
            const dernier = f[f.length - 1];
            if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier?.focus(); }
            else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier?.focus(); }
          }
        }}
      >
        <h2 id={id} className="m5-dialogue-titre">{titre}</h2>
        {children}
      </motion.div>
    </div>
  );
}
