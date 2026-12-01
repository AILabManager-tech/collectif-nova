"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import {
  CLE_MESURES, FILTRES_VIDES, MESURES_EXEMPLE, filtrer, lireLocales, prochainId, trier,
  type Filtres, type Mesure, type Tri, type Validation,
} from "./logique";
import { copierTexte } from "./ui/Copier";

export type Calcul = { modele: string; quant: string; contexte: number; machine: string };
export const CALCUL_DEPART: Calcul = { modele: "llama-3.1-8b", quant: "Q4_K_M", contexte: 8192, machine: "rtx3060" };

const CLE_BARRE = "nova-m5-barre";
const CLE_VOLET = "nova-m5-volet";
export const VOLET_MIN = 360;
export const VOLET_MAX = 560;
export const VOLET_DEPART = 420;

type Etat = {
  locales: Mesure[];
  toutes: Mesure[];
  visibles: Mesure[];
  tri: Tri;
  trier: (col: Tri["col"]) => void;
  filtres: Filtres;
  filtrer: (f: Partial<Filtres>) => void;
  effacerFiltres: () => void;
  selId: number | null;
  ouvrir: (id: number | null) => void;
  mesureOuverte: Mesure | null;
  coches: number[];
  basculerCoche: (id: number, v?: boolean) => void;
  viderCoches: () => void;
  calcul: Calcul;
  regler: (c: Partial<Calcul>) => void;
  barreReduite: boolean;
  basculerBarre: () => void;
  tiroir: boolean;
  setTiroir: (v: boolean) => void;
  palette: boolean;
  setPalette: (v: boolean) => void;
  confirmerVidage: boolean;
  setConfirmerVidage: (v: boolean) => void;
  message: string;
  annoncer: (m: string) => void;
  ajouter: (v: NonNullable<Validation["valeur"]>) => Mesure;
  viderLocales: () => void;
  copier: (texte: string, message?: string) => Promise<void>;
  voletLargeur: number;
  setVoletLargeur: (n: number) => void;
};

const Ctx = createContext<Etat | null>(null);
export function useEtalon(): Etat {
  const c = useContext(Ctx);
  if (!c) throw new Error("useEtalon hors du fournisseur Étalon");
  return c;
}

function lire(cle: string): string | null {
  try { return window.localStorage.getItem(cle); } catch { return null; }
}
function ecrire(cle: string, v: string | null) {
  try { if (v === null) window.localStorage.removeItem(cle); else window.localStorage.setItem(cle, v); } catch { /* stockage refusé : l'appli reste utilisable */ }
}

export function EtalonProvider({ children }: { children: ReactNode }) {
  const [locales, setLocales] = useState<Mesure[]>([]);
  const [charge, setCharge] = useState(false);
  const [maintenant, setMaintenant] = useState(0);
  const [tri, setTri] = useState<Tri>({ col: "jetons", dir: "desc" });
  const [filtres, setFiltres] = useState<Filtres>(FILTRES_VIDES);
  const [selId, setSelId] = useState<number | null>(null);
  const [coches, setCoches] = useState<number[]>([]);
  const [calcul, setCalcul] = useState<Calcul>(CALCUL_DEPART);
  const [barreReduite, setBarreReduite] = useState(false);
  const [tiroir, setTiroir] = useState(false);
  const [palette, setPalette] = useState(false);
  const [confirmerVidage, setConfirmerVidage] = useState(false);
  const [message, setMessage] = useState("");
  const [voletLargeur, setVoletLargeurBrut] = useState(VOLET_DEPART);
  const minuterie = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    setLocales(lireLocales(lire(CLE_MESURES)));
    setBarreReduite(lire(CLE_BARRE) === "1");
    const v = Number(lire(CLE_VOLET));
    if (v >= VOLET_MIN && v <= VOLET_MAX) setVoletLargeurBrut(v);
    setMaintenant(Date.now());
    setCharge(true);
  }, []);
  useEffect(() => {
    if (charge) ecrire(CLE_MESURES, locales.length ? JSON.stringify(locales) : null);
  }, [locales, charge]);

  const toutes = useMemo(() => [...locales, ...MESURES_EXEMPLE], [locales]);
  const visibles = useMemo(() => trier(filtrer(toutes, filtres), tri, maintenant), [toutes, filtres, tri, maintenant]);
  const mesureOuverte = useMemo(() => toutes.find((m) => m.id === selId) ?? null, [toutes, selId]);

  const annoncer = useCallback((m: string) => {
    setMessage("");
    // Remet la région vivante à zéro pour qu'un même message soit relu.
    requestAnimationFrame(() => setMessage(m));
    clearTimeout(minuterie.current);
    minuterie.current = setTimeout(() => setMessage(""), 6000);
  }, []);

  const valeur = useMemo<Etat>(
    () => ({
      locales, toutes, visibles, tri, filtres, selId, mesureOuverte, coches, calcul, barreReduite, tiroir, palette, confirmerVidage, message, voletLargeur,
      trier: (col) => setTri((t) => (t.col === col ? { col, dir: t.dir === "asc" ? "desc" : "asc" } : { col, dir: "asc" })),
      filtrer: (f) => setFiltres((x) => ({ ...x, ...f })),
      effacerFiltres: () => setFiltres(FILTRES_VIDES),
      ouvrir: setSelId,
      basculerCoche: (id, v) => {
        const dedans = coches.includes(id);
        const veut = v ?? !dedans;
        if (veut === dedans) return;
        if (!veut) setCoches(coches.filter((x) => x !== id));
        else if (coches.length >= 3) annoncer("Trois mesures au plus : retirer l'une d'elles avant d'en ajouter.");
        else setCoches([...coches, id]);
      },
      viderCoches: () => setCoches([]),
      regler: (c) => setCalcul((x) => ({ ...x, ...c })),
      basculerBarre: () =>
        setBarreReduite((r) => {
          ecrire(CLE_BARRE, r ? "0" : "1");
          return !r;
        }),
      setTiroir, setPalette, setConfirmerVidage, annoncer,
      ajouter: (v) => {
        const m: Mesure = { ...v, id: prochainId(locales), ts: Date.now(), locale: true };
        setLocales((l) => [m, ...l]);
        setMaintenant(Date.now());
        setTri({ col: "quand", dir: "asc" });
        setFiltres(FILTRES_VIDES);
        setSelId(m.id);
        annoncer("Mesure ajoutée. Elle reste dans ce navigateur.");
        return m;
      },
      viderLocales: () => {
        setLocales([]);
        setCoches((c) => c.filter((id) => !locales.some((m) => m.id === id)));
        setSelId((s) => (s !== null && locales.some((m) => m.id === s) ? null : s));
        annoncer("Vos mesures locales ont été effacées.");
      },
      copier: async (texte, msg = "Commande copiée.") => {
        const ok = await copierTexte(texte);
        annoncer(ok ? msg : "Copie refusée par le navigateur : sélectionner la commande à la main.");
      },
      setVoletLargeur: (n) => {
        const v = Math.round(Math.min(VOLET_MAX, Math.max(VOLET_MIN, n)));
        setVoletLargeurBrut(v);
        ecrire(CLE_VOLET, String(v));
      },
    }),
    [locales, toutes, visibles, tri, filtres, selId, mesureOuverte, coches, calcul, barreReduite, tiroir, palette, confirmerVidage, message, voletLargeur, annoncer],
  );

  return (
    <MotionConfig reducedMotion="user">
      <Ctx.Provider value={valeur}>{children}</Ctx.Provider>
    </MotionConfig>
  );
}
