"use client";
import { useEffect } from "react";

/**
 * Charge la couche de comportement du kit (navigation, mouvement, moments) une fois la page hydratée :
 * les scripts du kit ajoutent des nœuds et des attributs, ce qui ferait échouer l'hydratation s'ils passaient avant.
 */
export function Kit() {
  useEffect(() => {
    const w = window as unknown as { __m4Kit?: boolean };
    if (w.__m4Kit) return;
    w.__m4Kit = true;
    for (const src of ["system.js", "motion/motion.js", "layout/layout.js"]) {
      const s = document.createElement("script");
      s.type = "module";
      s.src = `/m4/assets/${src}`;
      document.body.appendChild(s);
    }
  }, []);
  return null;
}

/** Entrée du héros : posée avant la première peinture, comme le fait le kit (motion.md). */
export const SCRIPT_ENTREE =
  "document.documentElement.classList.add('m-enter');setTimeout(function(){document.documentElement.classList.add('m-enter-done')},700);document.documentElement.classList.add('mo-js');setTimeout(function(){document.documentElement.classList.add('mo-safe')},2500)";
