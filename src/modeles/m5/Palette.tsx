"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { IconCommand, IconSearch } from "@tabler/icons-react";
import { useEtalon } from "./Etat";
import { MACHINES, MODELES, commandeMesure, filtresActifs, plier } from "./logique";
import { Dialogue } from "./ui/Dialogue";
import { FluidHoverHighlight } from "./ui/fluid-hover-highlight";
import { useFluidHover, useRegisterFluidHoverItem } from "./ui/use-fluid-hover";
import { Touches } from "./ui/Touche";

type Commande = { id: string; nom: string; groupe: string; touches?: string; inactive?: boolean; indice?: string; action: () => void; suite?: boolean };

function Ligne({ c, index, reg, id, actif }: { c: Commande; index: number; reg: (i: number, el: HTMLElement | null) => void; id: string; actif: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  useRegisterFluidHoverItem(reg, index, ref);
  return (
    <li ref={ref} id={id} role="option" aria-selected={actif} aria-disabled={c.inactive || undefined} className="m5-option m5-cmd" data-inactive={c.inactive || undefined} onMouseDown={(e) => e.preventDefault()} onClick={() => !c.inactive && c.action()}>
      <span className="m5-option-nom">{c.nom}</span>
      {c.indice ? <span className="m5-option-indice">{c.indice}</span> : null}
      {c.touches ? <Touches combo={c.touches} /> : null}
    </li>
  );
}

/** Palette de commandes (Ctrl K) : on tape, on parcourt aux flèches, Entrée lance. */
export function Palette() {
  const e = useEtalon();
  const router = useRouter();
  const [mode, setMode] = useState<"commandes" | "machine" | "modele">("commandes");
  const [texte, setTexte] = useState("");
  const liste = useRef<HTMLUListElement>(null);
  const hover = useFluidHover<HTMLUListElement>(liste);
  const { setActiveIndex, activeIndex, remeasure } = hover;
  const fermer = () => e.setPalette(false);

  const commandes = useMemo<Commande[]>(() => {
    const aller = (nom: string, href: string): Commande => ({ id: href, nom, groupe: "Aller", action: () => { router.push(href); fermer(); } });
    if (mode === "machine")
      return MACHINES.map((m) => ({ id: m.id, nom: m.nom, groupe: "Machine", action: () => { e.filtrer({ machine: m.id }); router.push("/modele-5"); fermer(); } }));
    if (mode === "modele")
      return MODELES.map((m) => ({ id: m.id, nom: m.nom, groupe: "Modèle", action: () => { e.filtrer({ modele: m.id }); router.push("/modele-5"); fermer(); } }));
    const ouverte = e.mesureOuverte;
    return [
      aller("Aller à Mesures", "/modele-5"),
      aller("Aller au Calculateur", "/modele-5/calculateur"),
      aller("Aller à Comparer", "/modele-5/comparer"),
      aller("Aller à Soumettre", "/modele-5/soumettre"),
      aller("Aller au Protocole", "/modele-5/protocole"),
      { id: "f-machine", nom: "Filtrer par machine…", groupe: "Filtres", suite: true, action: () => { setMode("machine"); setTexte(""); } },
      { id: "f-modele", nom: "Filtrer par modèle…", groupe: "Filtres", suite: true, action: () => { setMode("modele"); setTexte(""); } },
      { id: "effacer", nom: "Effacer les filtres", groupe: "Filtres", inactive: !filtresActifs(e.filtres), indice: filtresActifs(e.filtres) ? undefined : "aucun filtre", action: () => { e.effacerFiltres(); e.annoncer("Filtres effacés."); fermer(); } },
      { id: "copier", nom: "Copier la commande de la mesure ouverte", groupe: "Mesure", inactive: !ouverte, indice: ouverte ? undefined : "aucune mesure ouverte", action: () => { if (ouverte) void e.copier(commandeMesure(ouverte)); fermer(); } },
      { id: "vider", nom: "Vider mes mesures locales", groupe: "Mesure", action: () => { fermer(); e.setConfirmerVidage(true); } },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, e.mesureOuverte, e.filtres, router]);

  const visibles = useMemo(() => {
    const q = plier(texte.trim());
    return q ? commandes.filter((c) => plier(c.nom).includes(q)) : commandes;
  }, [commandes, texte]);

  useEffect(() => { setActiveIndex(0); }, [texte, mode, setActiveIndex]);
  useEffect(() => { remeasure(); }, [visibles.length, remeasure]);
  useEffect(() => {
    if (activeIndex !== null) document.getElementById(`m5-cmd-${activeIndex}`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const touches = (ev: KeyboardEvent) => {
    const n = visibles.length;
    if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
      ev.preventDefault();
      if (!n) return;
      const d = ev.key === "ArrowDown" ? 1 : -1;
      setActiveIndex(((activeIndex ?? (d > 0 ? -1 : 0)) + d + n) % n);
    } else if (ev.key === "Enter") {
      ev.preventDefault();
      const c = activeIndex !== null ? visibles[activeIndex] : undefined;
      if (c && !c.inactive) c.action();
    } else if (ev.key === "Backspace" && texte === "" && mode !== "commandes") {
      setMode("commandes");
    }
  };

  return (
    <Dialogue titre="Palette de commandes" onFermer={fermer} large>
      <div className="m5-palette-saisie m5-saisie">
        <span className="m5-saisie-pre" aria-hidden="true"><IconSearch size={16} stroke={1.5} /></span>
        <input
          data-focus-initial
          className="m5-champ"
          role="combobox"
          aria-expanded="true"
          aria-controls="m5-palette-liste"
          aria-activedescendant={activeIndex !== null && visibles[activeIndex] ? `m5-cmd-${activeIndex}` : undefined}
          aria-label={mode === "commandes" ? "Chercher ou lancer une commande" : mode === "machine" ? "Choisir une machine" : "Choisir un modèle"}
          placeholder={mode === "commandes" ? "Chercher ou lancer une commande" : mode === "machine" ? "Quelle machine ?" : "Quel modèle ?"}
          autoComplete="off"
          spellCheck={false}
          value={texte}
          onChange={(ev) => setTexte(ev.target.value)}
          onKeyDown={touches}
        />
        <span className="m5-saisie-suf"><IconCommand size={16} stroke={1.5} aria-hidden="true" /></span>
      </div>
      <ul ref={liste} id="m5-palette-liste" role="listbox" aria-label="Commandes" className="m5-palette-liste" {...hover.handlers}>
        <FluidHoverHighlight hover={hover} />
        {visibles.length === 0 ? <li className="m5-menu-vide" role="presentation">Aucune commande ne correspond.</li> : null}
        {visibles.map((c, i) => (
          <Ligne key={c.id} c={c} index={i} reg={hover.registerItem} id={`m5-cmd-${i}`} actif={i === activeIndex} />
        ))}
      </ul>
      <p className="m5-palette-pied"><Touches combo="↑ ↓" /> parcourir <Touches combo="Entrée" /> lancer <Touches combo="Échap" /> fermer</p>
    </Dialogue>
  );
}
