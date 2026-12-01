"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Carnet } from "./Carnet";
import { CarteCiel } from "./CarteCiel";
import { Chapitre } from "./Chapitre";
import { CourbeLumiere } from "./CourbeLumiere";
import { Rang } from "./Rang";
import { SchemaSysteme } from "./SchemaSysteme";
import { Sommaire } from "./Sommaire";
import { TitreCompose } from "./TitreCompose";
import { CH1, CH2_AVANT, CH3, CH4, CH5, CH6, CHAPITRES, COLOPHON, ENTETE } from "./contenu";
import { useMouvementReduit } from "./hooks";
import { fractionLecture } from "./logique";

const CLE_NUIT = "nova-m1-nuit";
const ORDRE = ["debut", ...CHAPITRES.map((c) => c.id), "carnet"];

function champDeSaisie(cible: EventTarget | null): boolean {
  const el = cible as HTMLElement | null;
  if (!el) return false;
  return /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable;
}

export function Recit() {
  const reduit = useMouvementReduit();
  const [nuit, setNuit] = useState(false);
  const [ouvert, setOuvert] = useState(false);
  const [courant, setCourant] = useState(0);
  const barre = useRef<HTMLDivElement>(null);
  const piste = useRef<HTMLDivElement>(null);
  const cible = useRef({ idx: 0, t: 0 });
  const etat = useRef({ ouvert: false, courant: 0, reduit: false });
  etat.current = { ouvert, courant, reduit };

  /* Vision nocturne : état lu sur <html>, posé avant la peinture par le script de la mise en page. */
  useEffect(() => {
    setNuit(document.documentElement.dataset.nuit === "true");
  }, []);

  const basculerNuit = useCallback(() => {
    setNuit((n) => {
      const v = !n;
      document.documentElement.dataset.nuit = String(v);
      try {
        window.localStorage.setItem(CLE_NUIT, v ? "1" : "0");
      } catch {
        /* mémoire refusée : la bascule vaut pour cette visite */
      }
      return v;
    });
  }, []);

  /* Barre de progression et chapitre courant. */
  useEffect(() => {
    let image = 0;
    const maj = () => {
      image = 0;
      const doc = document.documentElement;
      const f = fractionLecture(window.scrollY, doc.scrollHeight, window.innerHeight);
      if (barre.current) barre.current.style.transform = `scaleX(${f})`;
      piste.current?.setAttribute("aria-valuenow", String(Math.round(f * 100)));
      let idx = 0;
      ORDRE.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.45) idx = i;
      });
      setCourant((c) => (c === idx ? c : idx));
    };
    const demande = () => {
      if (!image) image = requestAnimationFrame(maj);
    };
    maj();
    window.addEventListener("scroll", demande, { passive: true });
    window.addEventListener("resize", demande);
    return () => {
      window.removeEventListener("scroll", demande);
      window.removeEventListener("resize", demande);
      if (image) cancelAnimationFrame(image);
    };
  }, []);

  const aller = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const spacer = el.closest(".pin-spacer") as HTMLElement | null;
    const cible = spacer ?? el;
    const top = cible.getBoundingClientRect().top + window.scrollY - (id === "debut" ? 0 : window.innerWidth < 900 ? 90 : 56);
    window.scrollTo({ top: Math.max(0, top), behavior: etat.current.reduit ? "auto" : "smooth" });
    const titre = el.querySelector<HTMLElement>("h1, h2") ?? el;
    window.setTimeout(() => titre.focus({ preventScroll: true }), etat.current.reduit ? 0 : 450);
    setOuvert(false);
  }, []);

  /* Clavier : flèches = chapitre, N = vision nocturne, S = sommaire. */
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      if (etat.current.ouvert) {
        if (e.key === "Escape") setOuvert(false);
        return;
      }
      if (champDeSaisie(e.target)) return;
      const k = e.key;
      if (k === "ArrowRight" || k === "ArrowLeft") {
        const recent = Date.now() - cible.current.t < 1500;
        const base = recent ? cible.current.idx : etat.current.courant;
        const i = base + (k === "ArrowRight" ? 1 : -1);
        const id = ORDRE[Math.max(0, Math.min(ORDRE.length - 1, i))];
        if (id) {
          e.preventDefault();
          cible.current = { idx: ORDRE.indexOf(id), t: Date.now() };
          aller(id);
        }
      } else if (k === "n" || k === "N") {
        basculerNuit();
      } else if (k === "s" || k === "S") {
        setOuvert(true);
      }
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [aller, basculerNuit]);

  return (
    <div className="m1-page">
      <div
        ref={piste}
        className="m1-progression"
        role="progressbar"
        aria-label="Progression de la lecture"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
      >
        <div ref={barre} className="m1-progression-trait" />
      </div>
      <button type="button" className="m1-lien m1-lien-sommaire" onClick={() => setOuvert(true)} aria-haspopup="dialog">
        <span>Sommaire</span>
      </button>
      <Sommaire
        ouvert={ouvert}
        courant={courant}
        nuit={nuit}
        onFermer={() => setOuvert(false)}
        onAller={aller}
        onNuit={basculerNuit}
      />

      <header className="m1-debut" id="debut" tabIndex={-1}>
        <p className="m1-etiquette m1-mention">{ENTETE.mention}</p>
        <TitreCompose texte={ENTETE.titre} />
        <p className="m1-chapeau">{ENTETE.chapeau}</p>
        <p className="m1-signature">{ENTETE.signature}</p>
        <p className="m1-essai">
          <span aria-hidden="true">☞ </span>À essayer : lisez de haut en bas, ou appuyez sur N pour la vision nocturne.
        </p>
        <p className="m1-essai-action">
          <button type="button" className="m1-lien" aria-pressed={nuit} onClick={basculerNuit}>
            Vision nocturne
          </button>
        </p>
      </header>

      <div className="m1-recit">
        <Chapitre id="chapitre-1" numero={1} titre="Une étoile de trop">
          {CH1.map((p, i) => (
            <Rang key={i} {...p} n={1} lettrine={i === 0} />
          ))}
        </Chapitre>

        <Chapitre id="chapitre-2" numero={2} titre="Ce qui se rallume">
          {CH2_AVANT.map((p, i) => (
            <Rang key={i} {...p} n={2} lettrine={i === 0} />
          ))}
          <SchemaSysteme />
        </Chapitre>

        <Chapitre id="chapitre-3" numero={3} titre="Fiche d'identité">
          <p className="m1-colonne">{CH3.entree}</p>
          <table className="m1-fiche">
            <caption className="m1-sr">Fiche d&apos;identité de T Coronae Borealis</caption>
            <tbody>
              {CH3.table.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="m1-colonne">{CH3.sortie}</p>
        </Chapitre>

        <Chapitre id="chapitre-4" numero={4} titre="La courbe de lumière">
          <p className="m1-colonne m1-lettrine">{CH4.intro}</p>
          <p className="m1-colonne m1-consigne">
            <span aria-hidden="true">☞ </span>{CH4.essai}
          </p>
          <CourbeLumiere />
        </Chapitre>

        <Chapitre id="chapitre-5" numero={5} titre="Où regarder">
          {CH5.map((p, i) => (
            <Rang key={i} {...p} n={3} lettrine={i === 0} />
          ))}
          <CarteCiel />
        </Chapitre>

        <Chapitre id="chapitre-6" numero={6} titre="L'attente">
          {CH6.map((p, i) => (
            <Rang key={i} {...p} lettrine={i === 0} />
          ))}
          <p className="m1-asterisme" aria-hidden="true">⁂</p>
        </Chapitre>

        <Carnet />
      </div>

      <footer className="m1-colophon">
        {COLOPHON.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </footer>
    </div>
  );
}
