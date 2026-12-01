"use client";
import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { LEGENDES_SCHEMA } from "./contenu";
import { reduitMaintenant, useMouvementReduit } from "./hooks";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const GEANTE = { x: 190, y: 190 };
const NAINE = { x: 610, y: 190 };

/** Un état du schéma : la géante et la naine sont toujours là, le reste s'ajoute selon n. */
function Etat({ n }: { n: 1 | 2 | 3 | 4 }) {
  const rayons = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2;
    return {
      x1: NAINE.x + Math.cos(a) * 34,
      y1: NAINE.y + Math.sin(a) * 34,
      x2: NAINE.x + Math.cos(a) * (i % 2 ? 78 : 96),
      y2: NAINE.y + Math.sin(a) * (i % 2 ? 78 : 96),
    };
  });
  return (
    <g>
      <circle className="m1-trait" cx={GEANTE.x} cy={GEANTE.y} r="104" />
      <circle className="m1-trait fin" cx={GEANTE.x} cy={GEANTE.y} r="84" />
      <text className="m1-sv-nom" x={GEANTE.x} y={GEANTE.y + 150} textAnchor="middle">géante rouge</text>
      <circle className="m1-plein" cx={NAINE.x} cy={NAINE.y} r="13" />
      <text className="m1-sv-nom" x={NAINE.x} y={NAINE.y + 150} textAnchor="middle">naine blanche</text>
      {n !== 3 && (
        <path
          className="m1-trait accent"
          d={`M ${GEANTE.x + 100} ${GEANTE.y - 20} C 330 ${GEANTE.y - 90}, 470 ${GEANTE.y - 70}, ${NAINE.x - 22} ${NAINE.y - 8}`}
          strokeDasharray="3 7"
        />
      )}
      {n === 2 && <circle className="m1-trait accent epais" cx={NAINE.x} cy={NAINE.y} r="26" />}
      {n === 3 && (
        <>
          <circle className="m1-plein accent" cx={NAINE.x} cy={NAINE.y} r="34" />
          {rayons.map((r, i) => (
            <line key={i} className="m1-trait accent epais" {...r} />
          ))}
        </>
      )}
      {n === 4 && <circle className="m1-trait accent" cx={NAINE.x} cy={NAINE.y} r="150" strokeDasharray="10 8" />}
    </g>
  );
}

export function SchemaSysteme() {
  const reduit = useMouvementReduit();
  const [etat, setEtat] = useState(1);
  const bloc = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (reduit || reduitMaintenant() || !figure.current) return;
      const mm = gsap.matchMedia();
      mm.add(
        {
          epingle: "(min-width: 900px) and (min-height: 720px)",
          libre: "(max-width: 899px), (max-height: 719px)",
        },
        (ctx) => {
          const epingle = Boolean(ctx.conditions?.epingle);
          gsap.set([".e2", ".e3", ".e4"], { opacity: 0 });
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: figure.current,
              start: epingle ? "top 110px" : "top 85%",
              end: epingle ? "+=1200" : "bottom 40%",
              pin: epingle,
              scrub: true,
              anticipatePin: 1,
              onUpdate: (self) => setEtat(1 + Math.min(3, Math.floor(self.progress * 4))),
            },
          });
          tl.to(".e2", { opacity: 1, duration: 0.25 }, 1)
            .to(".e2", { opacity: 0, duration: 0.25 }, 2)
            .to(".e3", { opacity: 1, duration: 0.25 }, 2)
            .to(".e3", { opacity: 0, duration: 0.25 }, 3)
            .to(".e4", { opacity: 1, duration: 0.25 }, 3)
            .to({}, { duration: 0.75 }, 3.25);
        },
      );
      return () => mm.revert();
    },
    { scope: bloc, dependencies: [reduit] },
  );

  return (
    <div className="m1-plein-largeur" ref={bloc}>
      {reduit ? (
        <div className="m1-schema-quatre">
          {([1, 2, 3, 4] as const).map((n) => (
            <figure key={n}>
              <svg viewBox="0 0 800 380" role="img" aria-label={LEGENDES_SCHEMA[n - 1]}>
                <Etat n={n} />
              </svg>
              <figcaption>{LEGENDES_SCHEMA[n - 1]}</figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <figure className="m1-schema" ref={figure}>
          <svg viewBox="0 0 800 380" role="img" aria-label={`Schéma du système double. ${LEGENDES_SCHEMA[etat - 1]}`}>
            <g className="e1"><Etat n={1} /></g>
            <g className="e2"><Etat n={2} /></g>
            <g className="e3"><Etat n={3} /></g>
            <g className="e4"><Etat n={4} /></g>
          </svg>
          <figcaption>
            <ol className="m1-legendes">
              {LEGENDES_SCHEMA.map((l, i) => (
                <li key={l} aria-current={etat === i + 1 ? "step" : undefined}>{l}</li>
              ))}
            </ol>
          </figcaption>
        </figure>
      )}
    </div>
  );
}
