"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  acquitter, alarmeMajeure, annuler, armer, basculerDiesel, decompte, etatInitial, executer, panneReseau,
  reglerSimulation, reinitialiser, selectionner, avance,
} from "./logique";
import type { Etat } from "./logique";
import { BandeauAlarmes } from "./BandeauAlarmes";
import { BarreTouches } from "./BarreTouches";

type Action =
  | { t: "tick"; dtReel: number; vitesse: number }
  | { t: "selection"; disj: string | null }
  | { t: "armer" } | { t: "executer" } | { t: "annuler" }
  | { t: "acquitter"; ids: string[] }
  | { t: "alarmesSel"; ids: string[] }
  | { t: "regler"; r: Parameters<typeof reglerSimulation>[1] }
  | { t: "panne" } | { t: "diesel" } | { t: "reinit" };

export type Poste = {
  etat: Etat;
  vitesse: number;
  pause: boolean;
  refus: string | null;
  dispatch: (a: Action) => void;
  setVitesse: (v: number) => void;
  setPause: (p: boolean) => void;
};

const Ctx = createContext<Poste | null>(null);
export const usePoste = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("usePoste hors du Poste");
  return c;
};

type Interne = { etat: Etat; refus: string | null };

function reducteur(s: Interne, a: Action): Interne {
  switch (a.t) {
    case "tick": return { etat: avance(decompte(s.etat, a.dtReel), a.dtReel * a.vitesse), refus: s.refus };
    case "selection": return { etat: selectionner(s.etat, a.disj), refus: null };
    case "armer": { const r = armer(s.etat); return { etat: r.etat, refus: r.refus }; }
    case "executer": { const r = executer(s.etat); return { etat: r.etat, refus: r.refus }; }
    case "annuler": return { etat: annuler(s.etat), refus: null };
    case "acquitter": return { etat: acquitter(s.etat, a.ids), refus: s.refus };
    case "alarmesSel": return { etat: { ...s.etat, alarmesSel: a.ids }, refus: s.refus };
    case "regler": return { etat: reglerSimulation(s.etat, a.r), refus: s.refus };
    case "panne": return { etat: panneReseau(s.etat), refus: s.refus };
    case "diesel": return { etat: basculerDiesel(s.etat), refus: s.refus };
    case "reinit": return { etat: reinitialiser(s.etat), refus: null };
  }
}

const ECRANS = ["/modele-2", "/modele-2/unifilaire", "/modele-2/alarmes", "/modele-2/tendances", "/modele-2/journal"];
const TICK_MS = 250;

function champ(cible: EventTarget | null): boolean {
  const el = cible as HTMLElement | null;
  return !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);
}

export function PosteProvider({ children }: { children: ReactNode }) {
  const [s, dispatch] = useReducer(reducteur, undefined, () => ({ etat: etatInitial(), refus: null }));
  const [vitesse, setVitesse] = useState(1);
  const [pause, setPause] = useState(false);
  const router = useRouter();
  const chemin = usePathname();
  const ref = useRef({ s, vitesse, pause });
  ref.current = { s, vitesse, pause };

  useEffect(() => {
    if (pause) return;
    const id = window.setInterval(() => dispatch({ t: "tick", dtReel: TICK_MS / 1000, vitesse }), TICK_MS);
    return () => window.clearInterval(id);
  }, [pause, vitesse]);

  const aller = useCallback((n: number) => router.push(ECRANS[n]!), [router]);

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const { s: cur } = ref.current;
      if (e.key === "Escape" && cur.etat.commande) {
        e.preventDefault();
        dispatch({ t: "annuler" });
        return;
      }
      if (champ(e.target)) return;
      if (/^[1-5]$/.test(e.key)) {
        e.preventDefault();
        aller(Number(e.key) - 1);
      } else if (e.key === "a" || e.key === "A") {
        const sel = cur.etat.alarmesSel.length ? cur.etat.alarmesSel : [alarmeMajeure(cur.etat)?.id].filter(Boolean) as string[];
        if (sel.length) {
          e.preventDefault();
          dispatch({ t: "acquitter", ids: sel });
        }
      } else if (e.key === "Enter" && cur.etat.commande) {
        e.preventDefault();
        dispatch({ t: "executer" });
      }
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [aller]);

  const valeur = useMemo<Poste>(
    () => ({ etat: s.etat, refus: s.refus, vitesse, pause, dispatch, setVitesse, setPause }),
    [s, vitesse, pause],
  );
  const ecran = Math.max(0, ECRANS.indexOf(chemin.replace(/\/$/, "")));

  return (
    <Ctx.Provider value={valeur}>
      <div className="p2-app">
        <BandeauAlarmes />
        <main id="contenu" tabIndex={-1} className="p2-ecran">
          {children}
        </main>
        <BarreTouches ecran={ecran} />
      </div>
    </Ctx.Provider>
  );
}
