"use client";

import { motion, useReducedMotion } from "motion/react";
import { spring } from "./springs";

/** Case à cocher : un carré à trait fin, la coche se dessine. Zone de contact de 44 px. */
export function Case({ coche, onChange, label, disabled, ...rest }: {
  coche: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; "data-m5-coche"?: string;
}) {
  const reduit = useReducedMotion();
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={coche}
      aria-label={label}
      disabled={disabled}
      className="m5-case"
      onClick={(e) => {
        e.stopPropagation();
        onChange(!coche);
      }}
      {...rest}
    >
      <span className="m5-case-boite" data-coche={coche}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <motion.path
            d="M3 8.5 6.5 12 13 4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: coche ? 1 : 0, opacity: coche ? 1 : 0 }}
            transition={reduit ? { duration: 0 } : spring.fast}
          />
        </svg>
      </span>
    </button>
  );
}
