"use client";

import { useEffect, useMemo, useRef, type KeyboardEvent as ClavierReact, type PointerEvent } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { IconArrowsSort, IconCalculator, IconColumns3, IconFilterOff, IconSearch, IconSortAscending, IconSortDescending, IconX } from "@tabler/icons-react";
import { VOLET_MAX, VOLET_MIN, useEtalon } from "./Etat";
import {
  MACHINES, MODELES, ageJours, commandeMesure, ecart, go, ilYa, jetonsS, machineDe, mediane, memoire, modeleDe, nombre, pct, quantDe,
  type Colonne, type Mesure,
} from "./logique";
import { Bouton, GroupeBoutons } from "./ui/Bouton";
import { Case } from "./ui/Case";
import { Bascule } from "./ui/Bascule";
import { Liste } from "./ui/Liste";
import { GroupeSaisie } from "./ui/Champ";
import { BlocCommande } from "./ui/Copier";
import { FluidHoverHighlight } from "./ui/fluid-hover-highlight";
import { useFluidHover, useRegisterFluidHoverItem } from "./ui/use-fluid-hover";
import { spring } from "./ui/springs";

const COLONNES: { col: Colonne; nom: string; num?: boolean; unite?: string; sec?: boolean }[] = [
  { col: "modele", nom: "Modèle" },
  { col: "quant", nom: "Quantif." },
  { col: "machine", nom: "Machine" },
  { col: "contexte", nom: "Contexte", num: true },
  { col: "jetons", nom: "Jetons/s", num: true },
  { col: "premier", nom: "1er jeton", num: true, unite: "ms" },
  { col: "memoire", nom: "Mémoire", num: true, unite: "Go", sec: true },
  { col: "par", nom: "Mesuré par", sec: true },
  { col: "quand", nom: "Quand", sec: true },
];

const nomModele = (m: Mesure) => modeleDe(m.modele)?.nom ?? m.modele;
const nomMachine = (m: Mesure) => machineDe(m.machine)?.nom ?? m.machine;

function Rangee({ m, index, reg, max, maintenant }: { m: Mesure; index: number; reg: (i: number, el: HTMLElement | null) => void; max: number; maintenant: number }) {
  const e = useEtalon();
  const ref = useRef<HTMLTableRowElement>(null);
  useRegisterFluidHoverItem(reg, index, ref);
  const v = jetonsS(m);
  const ouverte = e.selId === m.id;
  return (
    <tr ref={ref} data-ligne={m.id} data-sel={ouverte} aria-current={ouverte || undefined} onClick={() => e.ouvrir(m.id)}>
      <td className="m5-c-case">
        <Case coche={e.coches.includes(m.id)} onChange={() => e.basculerCoche(m.id)} label={`Comparer ${nomModele(m)} ${m.quant} sur ${nomMachine(m)}`} />
      </td>
      <th scope="row" className="m5-c-modele">
        <button type="button" className="m5-ouvrir" aria-label={`Ouvrir la mesure : ${nomModele(m)}, ${m.quant}, ${nomMachine(m)}`} aria-expanded={ouverte}>
          {nomModele(m)}
        </button>
        {m.locale ? <span className="m5-vous">à vous</span> : null}
      </th>
      <td>{m.quant}</td>
      <td>{nomMachine(m)}</td>
      <td className="m5-num">{nombre(m.contexte)}</td>
      <td className="m5-num m5-c-jet">
        <span className="m5-jet-val">{nombre(v, 1)}</span>
        <span className="m5-jet-barre" aria-hidden="true"><span style={{ width: `${Math.max(2, (v / max) * 100)}%` }} /></span>
      </td>
      <td className="m5-num">{nombre(m.premierJeton_ms)} <span className="m5-unite">ms</span></td>
      <td className="m5-num m5-sec">{go(m.memoire_Go, 1)} <span className="m5-unite">Go</span></td>
      <td className="m5-sec">{m.par}</td>
      <td className="m5-quand m5-sec">{ilYa(ageJours(m, maintenant))}</td>
    </tr>
  );
}

function Table({ max, maintenant }: { max: number; maintenant: number }) {
  const e = useEtalon();
  const conteneur = useRef<HTMLDivElement>(null);
  const hover = useFluidHover<HTMLDivElement>(conteneur);
  const { remeasure } = hover;
  useEffect(() => { remeasure(); }, [e.visibles, e.voletLargeur, e.selId, remeasure]);
  return (
    <div className="m5-table-cadre" tabIndex={-1}>
      <div ref={conteneur} className="m5-table-interne" {...hover.handlers}>
        <FluidHoverHighlight hover={hover} className="m5-survol--ligne" />
        <table className="m5-table" aria-label="Mesures">
          <thead>
            <tr>
              <th className="m5-c-case"><span className="m5-sr">Comparer</span></th>
              {COLONNES.map((c) => {
                const actif = e.tri.col === c.col;
                const Fleche = !actif ? IconArrowsSort : e.tri.dir === "asc" ? IconSortAscending : IconSortDescending;
                return (
                  <th key={c.col} scope="col" className={[c.num ? "m5-num" : "", c.sec ? "m5-sec" : ""].join(" ").trim() || undefined} aria-sort={actif ? (e.tri.dir === "asc" ? "ascending" : "descending") : "none"}>
                    <button type="button" className="m5-tri" data-actif={actif} onClick={() => e.trier(c.col)}>
                      <span>{c.nom}</span>
                      {c.unite ? <span className="m5-unite">({c.unite})</span> : null}
                      <Fleche size={14} stroke={1.5} aria-hidden="true" />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {e.visibles.map((m, i) => (
              <Rangee key={m.id} m={m} index={i} reg={hover.registerItem} max={max} maintenant={maintenant} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Fiches({ max }: { max: number }) {
  const e = useEtalon();
  return (
    <ul className="m5-fiches" aria-label="Mesures">
      {e.visibles.map((m) => (
        <li key={m.id} data-ligne={m.id} data-sel={e.selId === m.id}>
          <Case coche={e.coches.includes(m.id)} onChange={() => e.basculerCoche(m.id)} label={`Comparer ${nomModele(m)} ${m.quant} sur ${nomMachine(m)}`} />
          <button type="button" className="m5-ouvrir m5-fiche" onClick={() => e.ouvrir(m.id)} aria-label={`Ouvrir la mesure : ${nomModele(m)}, ${m.quant}, ${nomMachine(m)}`}>
            <span className="m5-fiche-titre">{nomModele(m)} · {m.quant}{m.locale ? <span className="m5-vous">à vous</span> : null}</span>
            <span className="m5-fiche-sous">{nomMachine(m)}</span>
            <span className="m5-fiche-val">
              {nombre(jetonsS(m), 1)}<span className="m5-unite"> jetons/s</span>
              <span className="m5-jet-barre" aria-hidden="true"><span style={{ width: `${Math.max(2, (jetonsS(m) / max) * 100)}%` }} /></span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Paire({ cle, children }: { cle: string; children: React.ReactNode }) {
  return (
    <>
      <dt>{cle}</dt>
      <dd>{children}</dd>
    </>
  );
}

function Detail({ m, maintenant }: { m: Mesure; maintenant: number }) {
  const e = useEtalon();
  const router = useRouter();
  const reduit = useReducedMotion();
  const fermer = useRef<HTMLButtonElement>(null);
  const mod = modeleDe(m.modele);
  const q = quantDe(m.quant);
  const calc = mod && q ? memoire(mod, q, m.contexte).total : null;
  const coche = e.coches.includes(m.id);
  useEffect(() => {
    if (window.matchMedia("(max-width: 860px)").matches) fermer.current?.focus();
  }, []);
  return (
    <motion.aside
      className="m5-detail"
      aria-label="Détail de la mesure"
      initial={reduit ? false : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={reduit ? { duration: 0 } : spring.moderate}
    >
      <header className="m5-detail-tete">
        <h2>{nomModele(m)} · {m.quant}</h2>
        <button ref={fermer} type="button" className="m5-icone-bouton" aria-label="Fermer le détail" aria-keyshortcuts="Escape" onClick={() => e.ouvrir(null)}>
          <IconX size={16} stroke={1.5} aria-hidden="true" />
        </button>
      </header>
      <dl className="m5-paires">
        <Paire cle="Machine">{nomMachine(m)}</Paire>
        <Paire cle="Contexte">{nombre(m.contexte)} jetons</Paire>
        {m.passes.map((p, i) => <Paire key={i} cle={`Passe ${i + 1}`}>{nombre(p, 1)} jetons/s</Paire>)}
        <Paire cle="Médiane"><strong>{nombre(mediane(m.passes), 1)} jetons/s</strong></Paire>
        <Paire cle="Écart entre passes">{pct(ecart(m.passes))}</Paire>
        <Paire cle="Premier jeton">{nombre(m.premierJeton_ms)} ms</Paire>
        <Paire cle="Mémoire mesurée">{go(m.memoire_Go, 1)} Go</Paire>
        <Paire cle="Mémoire calculée">{calc === null ? "—" : `${go(calc, 1)} Go`}</Paire>
        <Paire cle="Mesuré par">{m.par}{m.locale ? <span className="m5-vous">à vous</span> : null}</Paire>
        <Paire cle="Quand">{ilYa(ageJours(m, maintenant))}</Paire>
      </dl>
      <BlocCommande titre="Refaire cette mesure" commande={commandeMesure(m)} onCopie={(ok) => e.annoncer(ok ? "Commande copiée." : "Copie refusée : sélectionner la commande à la main.")} />
      <GroupeBoutons className="m5-detail-actions" label="Actions sur la mesure">
        <Bouton variante="principal" onClick={() => (coche ? e.basculerCoche(m.id, false) : e.basculerCoche(m.id, true))} icone={<IconColumns3 size={16} stroke={1.5} aria-hidden="true" />}>
          {coche ? "Retirer de la comparaison" : "Ajouter à la comparaison"}
        </Bouton>
        <Bouton
          icone={<IconCalculator size={16} stroke={1.5} aria-hidden="true" />}
          onClick={() => {
            e.regler({ modele: m.modele, quant: m.quant, contexte: m.contexte, machine: m.machine });
            router.push("/modele-5/calculateur");
          }}
        >
          Ouvrir dans le calculateur
        </Bouton>
      </GroupeBoutons>
    </motion.aside>
  );
}

function Outils() {
  const e = useEtalon();
  const options = useMemo(() => ({
    modeles: MODELES.map((m) => ({ valeur: m.id, etiquette: m.nom, indice: `${nombre(m.parametres_G, 1)} G` })),
    machines: MACHINES.map((m) => ({ valeur: m.id, etiquette: m.nom })),
  }), []);
  const actifs = Boolean(e.filtres.q.trim() || e.filtres.modele || e.filtres.machine || e.filtres.tient);
  return (
    <div className="m5-outils" role="group" aria-label="Filtres">
      <div className="m5-outil m5-outil--q">
        <GroupeSaisie
          id="m5-q"
          type="text"
          aria-label="Filtrer la table"
          aria-keyshortcuts="/"
          placeholder="Filtrer la table"
          prefixe={undefined}
          value={e.filtres.q}
          onChange={(ev) => e.filtrer({ q: ev.target.value })}
          onKeyDown={(ev: ClavierReact<HTMLInputElement>) => { if (ev.key === "Escape") { ev.currentTarget.blur(); } }}
        />
        <IconSearch className="m5-outil-icone" size={16} stroke={1.5} aria-hidden="true" />
      </div>
      <div className="m5-outil">
        <span className="m5-outil-cle" aria-hidden="true">Modèle</span>
        <Liste etiquette="Modèle" options={options.modeles} valeur={e.filtres.modele} onChange={(v) => e.filtrer({ modele: v })} toutes="Tous les modèles" />
      </div>
      <div className="m5-outil">
        <span className="m5-outil-cle" aria-hidden="true">Machine</span>
        <Liste etiquette="Machine" options={options.machines} valeur={e.filtres.machine} onChange={(v) => e.filtrer({ machine: v })} toutes="Toutes les machines" />
      </div>
      <Bascule actif={e.filtres.tient} onChange={(v) => e.filtrer({ tient: v })}>Seulement ce qui tient en entier sur la carte</Bascule>
      <Bouton icone={<IconFilterOff size={16} stroke={1.5} aria-hidden="true" />} disabled={!actifs} onClick={() => { e.effacerFiltres(); e.annoncer("Filtres effacés."); }}>Effacer les filtres</Bouton>
    </div>
  );
}

function ligneFocalisee(id: number) {
  const noeuds = Array.from(document.querySelectorAll<HTMLElement>(`[data-ligne="${id}"] .m5-ouvrir`));
  return noeuds.find((n) => n.offsetParent !== null);
}

export function EcranMesures() {
  const e = useEtalon();
  const volets = useRef<HTMLDivElement>(null);
  const maintenant = useMemo(() => Date.now(), []); // eslint-disable-line react-hooks/exhaustive-deps
  const max = useMemo(() => Math.max(1, ...e.visibles.map(jetonsS)), [e.visibles]);
  const { visibles, ouvrir, basculerCoche, selId, mesureOuverte } = e;

  useEffect(() => {
    const touche = (ev: KeyboardEvent) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      const cible = ev.target as HTMLElement | null;
      const saisie = cible?.closest('input, textarea, select, [contenteditable="true"]');
      if (ev.key === "Escape") {
        if (selId !== null && !saisie) { ouvrir(null); }
        return;
      }
      if (saisie) return;
      const courante = cible?.closest<HTMLElement>("[data-ligne]");
      const i = courante ? visibles.findIndex((m) => String(m.id) === courante.dataset.ligne) : -1;
      if (ev.key === "/") {
        ev.preventDefault();
        document.getElementById("m5-q")?.focus();
      } else if (ev.key.toLowerCase() === "j" || ev.key.toLowerCase() === "k") {
        if (!visibles.length) return;
        ev.preventDefault();
        const d = ev.key.toLowerCase() === "j" ? 1 : -1;
        const n = i < 0 ? (d > 0 ? 0 : visibles.length - 1) : Math.min(visibles.length - 1, Math.max(0, i + d));
        const m = visibles[n];
        const bouton = m ? ligneFocalisee(m.id) : undefined;
        bouton?.focus();
        bouton?.scrollIntoView({ block: "nearest" });
      } else if (ev.key.toLowerCase() === "x" && i >= 0) {
        ev.preventDefault();
        const m = visibles[i];
        if (m) basculerCoche(m.id);
      }
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [visibles, selId, ouvrir, basculerCoche]);

  const glisser = (ev: PointerEvent<HTMLDivElement>) => {
    if (!ev.buttons) return;
    const r = volets.current?.getBoundingClientRect();
    if (r) e.setVoletLargeur(r.right - ev.clientX);
  };

  return (
    <section className="m5-ecran m5-ecran--mesures" aria-labelledby="m5-titre">
      <header className="m5-entete">
        <h1 id="m5-titre">Mesures</h1>
        <p className="m5-avert" role="note">Données d&apos;exemple. Les modèles et les machines existent ; les chiffres sont inventés pour l&apos;essai.</p>
      </header>
      <Outils />
      <p className="m5-compteur" aria-live="polite">
        {e.visibles.length} mesure{e.visibles.length > 1 ? "s" : ""} sur {e.toutes.length}
      </p>
      <div className="m5-volets" ref={volets} style={{ ["--detail" as string]: `${e.voletLargeur}px` }} data-detail={Boolean(mesureOuverte)}>
        <div className="m5-maitre">
          {e.visibles.length === 0 ? (
            <div className="m5-vide">
              <p>Aucune mesure ne passe ces filtres.</p>
              <Bouton variante="principal" icone={<IconFilterOff size={16} stroke={1.5} aria-hidden="true" />} onClick={e.effacerFiltres}>Effacer les filtres</Bouton>
            </div>
          ) : (
            <>
              <Table max={max} maintenant={maintenant} />
              <Fiches max={max} />
            </>
          )}
        </div>
        {mesureOuverte ? (
          <>
            <div
              className="m5-separateur"
              role="separator"
              aria-orientation="vertical"
              aria-label="Largeur du volet de détail"
              aria-valuemin={VOLET_MIN}
              aria-valuemax={VOLET_MAX}
              aria-valuenow={e.voletLargeur}
              tabIndex={0}
              onPointerDown={(ev) => ev.currentTarget.setPointerCapture(ev.pointerId)}
              onPointerMove={glisser}
              onKeyDown={(ev) => {
                if (ev.key === "ArrowLeft") { ev.preventDefault(); e.setVoletLargeur(e.voletLargeur + 24); }
                else if (ev.key === "ArrowRight") { ev.preventDefault(); e.setVoletLargeur(e.voletLargeur - 24); }
                else if (ev.key === "Home") { ev.preventDefault(); e.setVoletLargeur(VOLET_MAX); }
                else if (ev.key === "End") { ev.preventDefault(); e.setVoletLargeur(VOLET_MIN); }
              }}
            />
            <Detail key="detail" m={mesureOuverte} maintenant={maintenant} />
          </>
        ) : null}
      </div>
    </section>
  );
}
