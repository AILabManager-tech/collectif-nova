"use client";
import { useEffect, useState } from "react";

/** Vrai quand le visiteur demande moins de mouvement. Faux au premier rendu, corrigé au montage. */
export function useMouvementReduit(): boolean {
  const [reduit, setReduit] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduit(m.matches);
    const f = () => setReduit(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return reduit;
}

/** Lecture immédiate de la préférence (pour les effets : pas d'attente du rendu suivant). */
export function reduitMaintenant(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
