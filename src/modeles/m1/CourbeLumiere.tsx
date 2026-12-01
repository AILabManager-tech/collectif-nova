"use client";
import { useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";
import donnees from "./donnees/m1-etoile.json";
import { CH4 } from "./contenu";
import { reduitMaintenant, useMouvementReduit } from "./hooks";
import { magnitudeAuJour, nombreFr, phraseRapport, phraseVisibilite } from "./logique";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, useGSAP);

const { courbe, visibilite, repos } = donnees;
const L = 900, H = 440, G = 64, D = 20, HAUT = 20, BAS = 52;
const J0 = -20, J1 = 200, M0 = 2, M1 = 11;
const x = (j: number) => G + ((j - J0) / (J1 - J0)) * (L - G - D);
const y = (m: number) => HAUT + ((m - M0) / (M1 - M0)) * (H - HAUT - BAS);
const f1 = (n: number) => n.toFixed(1);

const SEUILS = [
  { m: 3.5, nom: "œil nu, en ville" },
  { m: 6, nom: "œil nu, à la campagne" },
  { m: 9, nom: "jumelles" },
];

export function CourbeLumiere() {
  const reduit = useMouvementReduit();
  const [jour, setJour] = useState(0);
  const [trace, setTrace] = useState(false);
  const bloc = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const chemin = useRef<SVGPathElement>(null);

  const d = useMemo(() => courbe.map((p, i) => `${i ? "L" : "M"} ${f1(x(p.jour))} ${f1(y(p.mag))}`).join(" "), []);
  const mag = magnitudeAuJour(courbe, jour);
  const actif = trace || reduit;

  useGSAP(
    () => {
      if (reduit || reduitMaintenant() || !figure.current || !chemin.current) return;
      const mm = gsap.matchMedia();
      mm.add(
        {
          epingle: "(min-width: 900px) and (min-height: 720px)",
          libre: "(max-width: 899px), (max-height: 719px)",
        },
        (ctx) => {
          const epingle = Boolean(ctx.conditions?.epingle);
          const t = gsap.fromTo(
            chemin.current,
            { drawSVG: "0%" },
            {
              drawSVG: "100%",
              ease: "none",
              scrollTrigger: {
                trigger: figure.current,
                start: epingle ? "top 110px" : "top 80%",
                end: epingle ? "+=1400" : "bottom 55%",
                pin: epingle,
                scrub: true,
                anticipatePin: 1,
                onUpdate: (self) => {
                  if (self.progress >= 0.995) setTrace(true);
                },
                onLeave: () => setTrace(true),
              },
            },
          );
          if ((t.scrollTrigger?.progress ?? 0) >= 0.995) setTrace(true);
        },
      );
      return () => mm.revert();
    },
    { scope: bloc, dependencies: [reduit] },
  );

  const touche = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!e.shiftKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
    e.preventDefault();
    const pas = e.key === "ArrowLeft" || e.key === "ArrowDown" ? -10 : 10;
    setJour((j) => Math.max(J0, Math.min(J1, j + pas)));
  };

  const visible = phraseVisibilite(mag, visibilite);
  const jourTxt = `Jour ${nombreFr(jour)} · magnitude ${nombreFr(mag, 1)}`;

  return (
    <div className="m1-plein-largeur" ref={bloc}>
      <div className="m1-courbe" ref={figure}>
        <figure className="m1-courbe-fig">
          <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label="Courbe de lumière schématique de T Coronae Borealis, éruption de 1946">
            {[2, 4, 6, 8, 10].map((m) => (
              <g key={m}>
                <line className="m1-grille" x1={G} x2={L - D} y1={y(m)} y2={y(m)} />
                <text className="m1-axe" x={G - 10} y={y(m) + 5} textAnchor="end">{m}</text>
              </g>
            ))}
            {SEUILS.map((s) => (
              <g key={s.m}>
                <line className="m1-seuil" x1={G} x2={L - D} y1={y(s.m)} y2={y(s.m)} />
                <text className="m1-axe it" x={x(26)} y={y(s.m) - 6}>{s.nom}</text>
              </g>
            ))}
            {[-20, 0, 50, 100, 150, 200].map((j) => (
              <text key={j} className="m1-axe" x={x(j)} y={H - 26} textAnchor="middle">{nombreFr(j)}</text>
            ))}
            <text className="m1-axe" x={(G + L - D) / 2} y={H - 4} textAnchor="middle">jours depuis le maximum</text>
            <text className="m1-axe" x="0" y="12">magnitude</text>
            <path ref={chemin} className="m1-courbe-trait" d={d} fill="none" />
            {actif && (
              <g>
                <line className="m1-repere" x1={x(jour)} x2={x(jour)} y1={HAUT} y2={H - BAS} />
                <circle className="m1-point" cx={x(jour)} cy={y(mag)} r="6" />
              </g>
            )}
          </svg>
          <label className="m1-champ-curseur">
            <span className="m1-etiquette">Jour depuis le maximum</span>
            <input
              type="range"
              min={J0}
              max={J1}
              step={1}
              value={jour}
              disabled={!actif}
              onChange={(e) => setJour(Number(e.target.value))}
              onKeyDown={touche}
              aria-valuetext={`${jourTxt}. ${visible}`}
            />
          </label>
        </figure>
        <div className="m1-lecture">
          {actif ? (
            <>
              <p className="m1-etiquette">{jourTxt}</p>
              <p className="m1-lecture-phrase">{visible}</p>
              <p className="m1-lecture-rapport">{phraseRapport(mag, repos)}</p>
            </>
          ) : (
            <>
              <p className="m1-etiquette">Courbe en cours de tracé</p>
              <p className="m1-lecture-rapport">Faites défiler : la courbe se trace avec la page. Le curseur s&apos;active ensuite.</p>
            </>
          )}
        </div>
      </div>
      <p className="m1-legende">{CH4.legende}</p>
    </div>
  );
}
