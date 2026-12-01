"use client";

import { motion, useReducedMotion } from "motion/react";
import { spring } from "./springs";

/** Interrupteur à étiquette qui s'épaissit quand il est actif. */
export function Bascule({ actif, onChange, children }: { actif: boolean; onChange: (v: boolean) => void; children: string }) {
  const reduit = useReducedMotion();
  return (
    <button type="button" role="switch" aria-checked={actif} className="m5-bascule" onClick={() => onChange(!actif)}>
      <span className="m5-bascule-rail" data-actif={actif}>
        <motion.span
          className="m5-bascule-pouce"
          initial={false}
          animate={{ x: actif ? 14 : 0 }}
          transition={reduit ? { duration: 0 } : spring.moderate}
        />
      </span>
      <span className="m5-etiquette" data-actif={actif}>{children}</span>
    </button>
  );
}
