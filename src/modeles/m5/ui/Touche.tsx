import type { ReactNode } from "react";

/** Une touche du clavier. */
export function Touche({ children }: { children: ReactNode }) {
  return <kbd className="m5-touche">{children}</kbd>;
}

/** Un raccourci : "Ctrl K" donne deux touches. Masqué pour les lecteurs d'écran (le contrôle porte aria-keyshortcuts). */
export function Touches({ combo }: { combo: string }) {
  return (
    <span className="m5-touches" aria-hidden="true">
      {combo.split(" ").map((k, i) => (
        <Touche key={i}>{k}</Touche>
      ))}
    </span>
  );
}
