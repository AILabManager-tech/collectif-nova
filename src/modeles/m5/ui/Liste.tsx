"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { IconChevronDown } from "@tabler/icons-react";
import { FluidHoverHighlight } from "./fluid-hover-highlight";
import { useFluidHover, useRegisterFluidHoverItem } from "./use-fluid-hover";

export type Option = { valeur: string; etiquette: string; indice?: string; inactive?: boolean };

const plier = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function Ligne({ option, index, reg, choisie, onChoisir, id }: {
  option: Option; index: number; reg: (i: number, el: HTMLElement | null) => void; choisie: boolean; onChoisir: () => void; id: string;
}) {
  const ref = useRef<HTMLLIElement>(null);
  useRegisterFluidHoverItem(reg, index, ref);
  return (
    <li
      ref={ref}
      id={id}
      role="option"
      aria-selected={choisie}
      aria-disabled={option.inactive || undefined}
      className="m5-option"
      data-choisie={choisie}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => !option.inactive && onChoisir()}
    >
      <span className="m5-option-nom">{option.etiquette}</span>
      {option.indice ? <span className="m5-option-indice">{option.indice}</span> : null}
    </li>
  );
}

/** Liste à recherche : champ de saisie qui filtre, flèches pour parcourir, Entrée pour choisir. */
export function Liste({ options, valeur, onChange, etiquette, placeholder = "Chercher…", toutes, id, invalide, decrit }: {
  options: Option[];
  valeur: string;
  onChange: (v: string) => void;
  etiquette: string;
  placeholder?: string;
  /** Libellé de l'entrée "aucun choix" (filtres). */
  toutes?: string;
  id?: string;
  invalide?: boolean;
  decrit?: string;
}) {
  const auto = useId();
  const idChamp = id ?? auto;
  const idListe = `${idChamp}-liste`;
  const [ouverte, setOuverte] = useState(false);
  const [texte, setTexte] = useState("");
  const [recherche, setRecherche] = useState(false);
  const champ = useRef<HTMLInputElement>(null);
  const liste = useRef<HTMLUListElement>(null);
  const hover = useFluidHover<HTMLUListElement>(liste);
  const actuelle = options.find((o) => o.valeur === valeur);
  const tous: Option[] = useMemo(() => (toutes ? [{ valeur: "", etiquette: toutes }, ...options] : options), [options, toutes]);
  const visibles = useMemo(() => {
    const q = plier(texte.trim());
    if (!recherche || !q) return tous;
    return tous.filter((o) => plier(o.etiquette + " " + (o.indice ?? "")).includes(q));
  }, [tous, texte, recherche]);
  const { setActiveIndex, activeIndex, remeasure } = hover;

  useEffect(() => {
    if (!ouverte) return;
    const i = visibles.findIndex((o) => o.valeur === valeur);
    setActiveIndex(i >= 0 ? i : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouverte, texte]);
  useEffect(() => {
    if (ouverte) remeasure();
  }, [ouverte, remeasure]);
  useEffect(() => {
    if (!ouverte || activeIndex === null) return;
    document.getElementById(`${idListe}-${activeIndex}`)?.scrollIntoView({ block: "nearest" });
  }, [ouverte, activeIndex, idListe]);

  const fermer = () => {
    setOuverte(false);
    setRecherche(false);
    setTexte("");
  };
  const choisir = (o: Option) => {
    if (o.inactive) return;
    onChange(o.valeur);
    fermer();
  };
  const touches = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!ouverte) return setOuverte(true);
      const n = visibles.length;
      if (!n) return;
      const d = e.key === "ArrowDown" ? 1 : -1;
      setActiveIndex(((activeIndex ?? (d > 0 ? -1 : 0)) + d + n) % n);
    } else if (e.key === "Enter" && ouverte) {
      e.preventDefault();
      e.stopPropagation();
      const o = activeIndex !== null ? visibles[activeIndex] : undefined;
      if (o) choisir(o);
    } else if (e.key === "Escape" && ouverte) {
      e.preventDefault();
      e.stopPropagation();
      fermer();
    } else if (e.key === "Home" && ouverte) {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End" && ouverte) {
      e.preventDefault();
      setActiveIndex(visibles.length - 1);
    }
  };

  return (
    <div className="m5-liste" data-ouverte={ouverte}>
      <div className="m5-saisie" data-invalide={invalide || undefined}>
        <input
          ref={champ}
          id={idChamp}
          role="combobox"
          aria-label={etiquette}
          aria-expanded={ouverte}
          aria-controls={idListe}
          aria-autocomplete="list"
          aria-invalid={invalide || undefined}
          aria-describedby={decrit}
          aria-activedescendant={ouverte && activeIndex !== null ? `${idListe}-${activeIndex}` : undefined}
          autoComplete="off"
          spellCheck={false}
          className="m5-champ"
          placeholder={actuelle ? undefined : placeholder}
          value={recherche ? texte : (actuelle?.etiquette ?? (toutes && !valeur ? toutes : ""))}
          onChange={(e) => {
            setTexte(e.target.value);
            setRecherche(true);
            setOuverte(true);
          }}
          onFocus={(ev) => { ev.currentTarget.select(); setOuverte(true); }}
          onClick={(ev) => { if (!recherche) ev.currentTarget.select(); setOuverte(true); }}
          onBlur={fermer}
          onKeyDown={touches}
        />
        <button type="button" tabIndex={-1} aria-label={`Ouvrir la liste : ${etiquette}`} className="m5-saisie-fin" onMouseDown={(e) => { e.preventDefault(); if (ouverte) fermer(); else { champ.current?.focus(); setOuverte(true); } }}>
          <IconChevronDown size={16} stroke={1.5} aria-hidden="true" />
        </button>
      </div>
      {ouverte ? (
        <ul ref={liste} id={idListe} role="listbox" aria-label={etiquette} className="m5-menu" {...hover.handlers}>
          <FluidHoverHighlight hover={hover} />
          {visibles.length === 0 ? <li className="m5-menu-vide" role="presentation">Aucun résultat.</li> : null}
          {visibles.map((o, i) => (
            <Ligne key={o.valeur || "toutes"} id={`${idListe}-${i}`} option={o} index={i} reg={hover.registerItem} choisie={o.valeur === valeur} onChoisir={() => choisir(o)} />
          ))}
        </ul>
      ) : null}
    </div>
  );
}
