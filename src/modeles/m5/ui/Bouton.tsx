"use client";

import { cloneElement, isValidElement, useRef, type ButtonHTMLAttributes, type ReactElement, type ReactNode } from "react";
import { FluidHoverHighlight } from "./fluid-hover-highlight";
import { useFluidHover, useRegisterFluidHoverItem } from "./use-fluid-hover";
import { Touches } from "./Touche";

type Reg = { registerItem: (i: number, el: HTMLElement | null) => void; index: number };

export type BoutonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  variante?: "principal" | "secondaire";
  icone?: ReactNode;
  raccourci?: string;
  children: ReactNode;
  /** Injecté par <GroupeBoutons> : le surlignage glisse d'un bouton au voisin. */
  reg?: Reg;
};

/** Pilule de 32 px : l'étiquette passe de 500 à 700 au survol, le raccourci s'affiche dans une touche. */
export function Bouton({ variante = "secondaire", icone, raccourci, children, reg, className, type = "button", ...rest }: BoutonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  useRegisterFluidHoverItem(reg?.registerItem, reg?.index, ref);
  return (
    <button
      ref={ref}
      type={type}
      className={`m5-bouton m5-bouton--${variante}${className ? " " + className : ""}`}
      aria-keyshortcuts={raccourci ? raccourci.replace("Ctrl", "Control").replace(/ /g, "+") : undefined}
      {...rest}
    >
      {icone}
      <span className="m5-etiquette">{children}</span>
      {raccourci ? <Touches combo={raccourci} /> : null}
    </button>
  );
}

/** Rangée de pilules avec un seul surlignage qui glisse de l'une à l'autre. */
export function GroupeBoutons({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  const conteneur = useRef<HTMLDivElement>(null);
  const hover = useFluidHover<HTMLDivElement>(conteneur);
  let i = 0;
  const enfants = (Array.isArray(children) ? children : [children]).flat().map((c) => {
    if (!isValidElement(c)) return c;
    const el = c as ReactElement<{ reg?: Reg }>;
    const index = i++;
    return cloneElement(el, { key: el.key ?? index, reg: { registerItem: hover.registerItem, index } });
  });
  return (
    <div ref={conteneur} className={`m5-groupe${className ? " " + className : ""}`} role="group" aria-label={label} {...hover.handlers}>
      <FluidHoverHighlight hover={hover} className="m5-survol--pilule" />
      {enfants}
    </div>
  );
}
