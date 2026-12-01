"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { TAUX_ATTENDU, coupTombe, decimale, duree, quatreChiffres, tauxGlissant } from "./logique";

/** Écran de l'appareil, en HTML : un compteur de coups tirés au hasard (Poisson, 25 par minute en moyenne). */
const DEPART = { coups: 42, secondes: 102 };

export function Compteur() {
  const [coups, setCoups] = useState(DEPART.coups);
  const [taux, setTaux] = useState<number | null>(null);
  const [secondes, setSecondes] = useState(DEPART.secondes);
  const [voyant, setVoyant] = useState(false);
  const historique = useRef<number[]>([]);
  const debut = useRef(0);
  const total = useRef(DEPART.coups);
  const calme = useRef(false);

  const remettre = useCallback(() => {
    historique.current = [];
    total.current = 0;
    debut.current = performance.now();
    setCoups(0);
    setSecondes(0);
    setTaux(0);
    setVoyant(false);
  }, []);

  useEffect(() => {
    calme.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    debut.current = t0 - DEPART.secondes * 1000;
    // 25 coups déjà tombés dans la dernière minute, pour que l'écran parte d'un état crédible
    historique.current = Array.from({ length: 25 }, (_, i) => t0 - 59_000 + i * 2_300);
    let off: ReturnType<typeof setTimeout> | undefined;
    const id = setInterval(() => {
      const maintenant = performance.now();
      if (coupTombe(TAUX_ATTENDU, Math.random)) {
        historique.current.push(maintenant);
        total.current += 1;
        setCoups(total.current);
        if (!calme.current) {
          setVoyant(true);
          clearTimeout(off);
          off = setTimeout(() => setVoyant(false), 140);
        }
      }
      historique.current = historique.current.filter((t) => t > maintenant - 60_000);
      setTaux(tauxGlissant(historique.current, maintenant));
      setSecondes((maintenant - debut.current) / 1000);
    }, 100);
    return () => { clearInterval(id); clearTimeout(off); };
  }, []);

  return (
    <div className="m4-ecran">
      <div className="m4-ecran__cadre" role="group" aria-label="Écran du détecteur : coups, taux et durée">
        <p className="m4-ecran__ligne"><span>COUPS</span><b>{quatreChiffres(coups)}</b></p>
        <p className="m4-ecran__ligne"><span>TAUX</span><b>{taux === null ? "24,6" : decimale(taux)} /min</b></p>
        <p className="m4-ecran__ligne"><span>DURÉE</span><b>{duree(secondes)}</b></p>
        <p className="m4-ecran__note">Écran simulé : 25 coups par minute en moyenne, au hasard.</p>
        <span className={`m4-voyant${voyant ? " is-on" : ""}`} aria-hidden="true" />
      </div>
      <button className="btn btn--secondary" type="button" onClick={remettre}>
        Remettre le compteur à zéro
      </button>
    </div>
  );
}
