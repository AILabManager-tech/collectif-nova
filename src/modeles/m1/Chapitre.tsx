import type { ReactNode } from "react";

export function Chapitre({
  id,
  numero,
  titre,
  children,
}: {
  id: string;
  numero: number;
  titre: string;
  children: ReactNode;
}) {
  return (
    <section className="m1-chapitre" id={id} aria-labelledby={`${id}-t`}>
      <header className="m1-ch-tete">
        <span className="m1-ch-num" aria-hidden="true">{numero}</span>
        <h2 id={`${id}-t`} tabIndex={-1}>
          <span className="m1-sr">Chapitre {numero} : </span>
          {titre}
        </h2>
      </header>
      {children}
    </section>
  );
}
