"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  IconBook2, IconCalculator, IconColumns3, IconLayoutSidebarLeftCollapse, IconLayoutSidebarLeftExpand,
  IconMenu2, IconPlus, IconRuler2, IconSearch, IconTable, IconX,
} from "@tabler/icons-react";
import { useEtalon } from "./Etat";
import { Palette } from "./Palette";
import { Dialogue } from "./ui/Dialogue";
import { Bouton, GroupeBoutons } from "./ui/Bouton";
import { Touches } from "./ui/Touche";
import { FluidHoverHighlight } from "./ui/fluid-hover-highlight";
import { useFluidHover, useRegisterFluidHoverItem } from "./ui/use-fluid-hover";
import { MESURES_EXEMPLE } from "./logique";
import { spring } from "./ui/springs";

export const ECRANS = [
  { href: "/modele-5", nom: "Mesures", titre: "Mesures", icone: IconTable },
  { href: "/modele-5/calculateur", nom: "Calculateur", titre: "Calculateur de mémoire", icone: IconCalculator },
  { href: "/modele-5/comparer", nom: "Comparer", titre: "Comparer", icone: IconColumns3 },
  { href: "/modele-5/soumettre", nom: "Soumettre", titre: "Soumettre une mesure", icone: IconPlus },
  { href: "/modele-5/protocole", nom: "Protocole", titre: "Protocole de mesure", icone: IconBook2 },
] as const;

function ItemNav({ ecran, index, reg, actif, reduite, compte }: {
  ecran: (typeof ECRANS)[number]; index: number; reg: (i: number, el: HTMLElement | null) => void; actif: boolean; reduite: boolean; compte?: number;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  useRegisterFluidHoverItem(reg, index, ref);
  const Icone = ecran.icone;
  const { setTiroir } = useEtalon();
  return (
    <li>
      <Link
        ref={ref}
        href={ecran.href}
        className="m5-nav-lien"
        data-actif={actif}
        aria-current={actif ? "page" : undefined}
        aria-label={compte !== undefined && reduite ? `${ecran.nom}, ${compte}` : undefined}
        title={reduite ? ecran.nom : undefined}
        onClick={() => setTiroir(false)}
      >
        <Icone size={16} stroke={1.5} aria-hidden="true" />
        <span className="m5-nav-nom">{ecran.nom}</span>
        {compte !== undefined && compte > 0 ? <span className="m5-nav-compte" aria-hidden={reduite || undefined}>{compte}</span> : null}
      </Link>
    </li>
  );
}

function BarreLaterale({ tiroir }: { tiroir: boolean }) {
  const chemin = usePathname();
  const e = useEtalon();
  const reduite = e.barreReduite && !tiroir;
  const liste = useRef<HTMLUListElement>(null);
  const hover = useFluidHover<HTMLUListElement>(liste);
  const Pli = reduite ? IconLayoutSidebarLeftExpand : IconLayoutSidebarLeftCollapse;
  useEffect(() => hover.remeasure(), [reduite]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <aside className="m5-barre" data-reduite={reduite} data-tiroir={tiroir} aria-label="Navigation d'Étalon" id={tiroir ? "m5-tiroir" : "m5-barre"}>
      <div className="m5-barre-tete">
        <div className="m5-marque">
          <span className="m5-marque-nom">Étalon</span>
          <span className="m5-marque-sous">banc de mesure</span>
        </div>
        <button
          type="button"
          className="m5-icone-bouton m5-pli"
          aria-label={reduite ? "Déplier la barre latérale" : "Replier la barre latérale"}
          aria-keyshortcuts="Control+B"
          aria-expanded={!reduite}
          aria-controls={tiroir ? "m5-tiroir" : "m5-barre"}
          title="Ctrl B"
          onClick={e.basculerBarre}
        >
          <Pli size={16} stroke={1.5} aria-hidden="true" />
        </button>
        <button type="button" className="m5-icone-bouton m5-ferme" aria-label="Fermer le menu" onClick={() => e.setTiroir(false)}>
          <IconX size={16} stroke={1.5} aria-hidden="true" />
        </button>
      </div>
      <button type="button" className="m5-recherche" aria-keyshortcuts="Control+K" onClick={() => { e.setTiroir(false); e.setPalette(true); }} title={reduite ? "Chercher ou lancer une commande (Ctrl K)" : undefined}>
        <IconSearch size={16} stroke={1.5} aria-hidden="true" />
        <span className="m5-recherche-texte">Chercher ou lancer une commande</span>
        <Touches combo="Ctrl K" />
      </button>
      <nav aria-label="Écrans">
        <ul ref={liste} className="m5-nav" {...hover.handlers}>
          <FluidHoverHighlight hover={hover} className="m5-survol--nav" />
          {ECRANS.map((s, i) => (
            <ItemNav
              key={s.href}
              ecran={s}
              index={i}
              reg={hover.registerItem}
              actif={chemin === s.href}
              reduite={reduite}
              compte={s.href === "/modele-5" ? e.toutes.length : s.href.endsWith("comparer") ? e.coches.length : undefined}
            />
          ))}
        </ul>
      </nav>
      <p className="m5-barre-pied">{MESURES_EXEMPLE.length} mesures d&apos;exemple · {e.locales.length} à vous</p>
    </aside>
  );
}

export function Cartouche({ index }: { index: number }) {
  const s = ECRANS[index];
  return (
    <table className="m5-cartouche" aria-label="Cartouche du plan">
      <tbody>
        <tr>
          <th scope="row" className="m5-cart-marque">ÉTALON</th>
          <td>Feuille {index + 1}/5</td>
          <td className="m5-cart-titre">{s?.titre}</td>
          <td className="m5-cart-ex">Données d&apos;exemple</td>
          <td className="m5-cart-col">Collectif Nova</td>
        </tr>
      </tbody>
    </table>
  );
}

export function Coque({ children }: { children: ReactNode }) {
  const chemin = usePathname();
  const router = useRouter();
  const e = useEtalon();
  const reduit = useReducedMotion();
  const index = Math.max(0, ECRANS.findIndex((s) => s.href === chemin));
  const { setPalette, setTiroir, basculerBarre, palette, tiroir } = e;
  const principal = useRef<HTMLElement>(null);

  useEffect(() => {
    const touche = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && k === "k") {
        ev.preventDefault();
        setPalette(!palette);
      } else if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && k === "b") {
        ev.preventDefault();
        if (window.matchMedia("(max-width: 860px)").matches) setTiroir(!tiroir);
        else basculerBarre();
      } else if (ev.key === "Escape" && tiroir && !palette) setTiroir(false);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [palette, tiroir, setPalette, setTiroir, basculerBarre]);

  useEffect(() => {
    principal.current?.scrollTo?.({ top: 0 });
  }, [chemin]);

  return (
    <div className="m5-app" data-reduite={e.barreReduite}>
      <BarreLaterale tiroir={false} />
      {tiroir ? (
        <>
          <div className="m5-scrim" onClick={() => setTiroir(false)} />
          <motion.div className="m5-tiroir" initial={reduit ? false : { x: -24, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={reduit ? { duration: 0 } : spring.moderate}>
            <BarreLaterale tiroir />
          </motion.div>
        </>
      ) : null}
      <div className="m5-colonne">
        <div className="m5-barre-mobile">
          <button type="button" className="m5-icone-bouton" aria-label="Ouvrir le menu" aria-expanded={tiroir} aria-controls="m5-tiroir" onClick={() => setTiroir(true)}>
            <IconMenu2 size={20} stroke={1.5} aria-hidden="true" />
          </button>
          <span className="m5-barre-mobile-titre"><IconRuler2 size={16} stroke={1.5} aria-hidden="true" /> Étalon</span>
          <button type="button" className="m5-icone-bouton" aria-label="Chercher ou lancer une commande" onClick={() => setPalette(true)}>
            <IconSearch size={20} stroke={1.5} aria-hidden="true" />
          </button>
        </div>
        <main id="contenu" tabIndex={-1} ref={principal} className="m5-principal">
          {children}
        </main>
        <Cartouche index={index} />
      </div>
      <div className="m5-toast" role="status" aria-live="polite" data-visible={Boolean(e.message)}>{e.message}</div>
      {palette ? <Palette /> : null}
      {e.confirmerVidage ? (
        <Dialogue titre="Vider mes mesures locales ?" onFermer={() => e.setConfirmerVidage(false)}>
          <p className="m5-dialogue-texte">
            {e.locales.length === 0
              ? "Aucune mesure locale à effacer : seules les mesures d'exemple sont présentes."
              : `${e.locales.length} mesure${e.locales.length > 1 ? "s" : ""} saisie${e.locales.length > 1 ? "s" : ""} dans ce navigateur seront effacées. Les mesures d'exemple restent. Sans retour possible.`}
          </p>
          <GroupeBoutons className="m5-dialogue-actions" label="Confirmation">
            <Bouton data-focus-initial onClick={() => e.setConfirmerVidage(false)}>Annuler</Bouton>
            <Bouton
              variante="principal"
              disabled={e.locales.length === 0}
              onClick={() => {
                e.viderLocales();
                e.setConfirmerVidage(false);
                router.refresh();
              }}
            >
              Vider
            </Bouton>
          </GroupeBoutons>
        </Dialogue>
      ) : null}
    </div>
  );
}
