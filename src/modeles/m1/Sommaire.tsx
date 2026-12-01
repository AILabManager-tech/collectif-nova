"use client";
import { useEffect, useRef } from "react";
import { CHAPITRES } from "./contenu";

type Props = {
  ouvert: boolean;
  courant: number;
  nuit: boolean;
  onFermer: () => void;
  onAller: (id: string) => void;
  onNuit: () => void;
};

const FOCALISABLES = 'a[href], button:not([disabled])';

/** Surimpression plein écran : les six chapitres, la vision nocturne, le carnet. Le focus y reste piégé. */
export function Sommaire({ ouvert, courant, nuit, onFermer, onAller, onNuit }: Props) {
  const racine = useRef<HTMLDivElement>(null);
  const retour = useRef<Element | null>(null);

  useEffect(() => {
    if (!ouvert) return;
    retour.current = document.activeElement;
    racine.current?.querySelector<HTMLElement>(FOCALISABLES)?.focus();
    const bloque = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = bloque;
      (retour.current as HTMLElement | null)?.focus?.();
    };
  }, [ouvert]);

  const touche = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onFermer();
      return;
    }
    if (e.key !== "Tab" || !racine.current) return;
    const liste = Array.from(racine.current.querySelectorAll<HTMLElement>(FOCALISABLES));
    const premier = liste[0];
    const dernier = liste[liste.length - 1];
    if (!premier || !dernier) return;
    if (e.shiftKey && document.activeElement === premier) {
      e.preventDefault();
      dernier.focus();
    } else if (!e.shiftKey && document.activeElement === dernier) {
      e.preventDefault();
      premier.focus();
    }
  };

  return (
    <div
      className="m1-sommaire"
      ref={racine}
      role="dialog"
      aria-modal="true"
      aria-label="Sommaire"
      hidden={!ouvert}
      onKeyDown={touche}
    >
      <div className="m1-sommaire-tete">
        <button type="button" className="m1-lien" onClick={onFermer}>Fermer</button>
      </div>
      <ol className="m1-sommaire-liste">
        {CHAPITRES.map((c, i) => (
          <li key={c.id}>
            <a
              href={`#${c.id}`}
              aria-current={courant === i + 1 ? "location" : undefined}
              onClick={(e) => {
                e.preventDefault();
                onAller(c.id);
              }}
            >
              <span className="m1-sommaire-num" aria-hidden="true">{i + 1}</span>
              {c.titre}
            </a>
          </li>
        ))}
      </ol>
      <p className="m1-sommaire-pied">
        <button type="button" className="m1-lien" aria-pressed={nuit} onClick={onNuit}>
          Vision nocturne
        </button>
        <a
          className="m1-lien"
          href="#carnet"
          onClick={(e) => {
            e.preventDefault();
            onAller("carnet");
          }}
        >
          Carnet d&apos;observation
        </a>
      </p>
    </div>
  );
}
