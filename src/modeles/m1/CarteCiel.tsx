"use client";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";
import donnees from "./donnees/m1-etoile.json";
import { reduitMaintenant, useMouvementReduit } from "./hooks";
import { projeter, rayonEtoile } from "./logique";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin, useGSAP);

const { carte } = donnees;
const L = 1000, H = 560, DEG = 36, ORIGINE = { x: 330, y: 205 };
const pos = (ad: number, dec: number) => projeter(ad, dec, carte.centre, DEG, ORIGINE);
const f = (n: number) => n.toFixed(1);

type Etoile = (typeof carte.etoiles)[number];
const etoile = (nom: string) => carte.etoiles.find((e) => e.nom === nom)!;
const p = (e: Etoile) => pos(e.ad_h, e.dec_deg);

/** Décalage des étiquettes pour éviter les collisions : [dx, dy, ancre]. */
const DECALAGE: Record<string, [number, number, "start" | "end" | "middle"]> = {
  Arcturus: [-18, 6, "end"],
  Alphecca: [4, 36, "middle"],
  Epsilon: [-18, -12, "end"],
  "T CrB": [-20, 32, "end"],
};

export function CarteCiel() {
  const reduit = useMouvementReduit();
  const bloc = useRef<HTMLDivElement>(null);

  const couronne = carte.etoiles
    .filter((e) => "couronne" in e)
    .sort((a, b) => ((a as { couronne: number }).couronne) - ((b as { couronne: number }).couronne));
  const arc = couronne.map((e, i) => `${i ? "L" : "M"} ${f(p(e).x)} ${f(p(e).y)}`).join(" ");
  const arcturus = p(etoile("Arcturus"));
  const alphecca = p(etoile("Alphecca"));
  const epsilon = p(etoile("Epsilon"));
  const nova = p(etoile("T CrB"));
  const ourse = { x: L - 20, y: 28 };
  const route = `M ${ourse.x} ${ourse.y} L ${f(arcturus.x)} ${f(arcturus.y)} L ${f(alphecca.x)} ${f(alphecca.y)} L ${f(epsilon.x)} ${f(epsilon.y)} L ${f(nova.x)} ${f(nova.y)}`;

  useGSAP(
    () => {
      if (reduit || reduitMaintenant() || !bloc.current) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set([".c-ourse", ".c-arcturus", ".c-couronne", ".c-nova"], { opacity: 0 });
        gsap.set(".c-route", { drawSVG: "0%" });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: bloc.current, start: "top 80%", end: "top 22%", scrub: true },
        });
        tl.to(".c-ourse", { opacity: 1, duration: 0.5 }, 0)
          .to(".c-route", { drawSVG: "100%", duration: 4 }, 0.3)
          .to(".c-arcturus", { opacity: 1, duration: 0.5 }, 1.1)
          .to(".c-couronne", { opacity: 1, duration: 0.5 }, 2.4)
          .to(".c-nova", { opacity: 1, duration: 0.5 }, 3.9);
      });
      return () => mm.revert();
    },
    { scope: bloc, dependencies: [reduit] },
  );

  return (
    <div className="m1-plein-largeur" ref={bloc}>
      <figure className="m1-carte">
        <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label="Carte du ciel : de la Grande Ourse à Arcturus, puis à la Couronne boréale et à T CrB, nord en haut, est à gauche">
          <path className="m1-route c-route" d={route} fill="none" />
          <g className="c-ourse">
            <text className="m1-nom-astre" x={ourse.x - 12} y={ourse.y + 26} textAnchor="end">Grande Ourse</text>
            <text className="m1-nom-astre fin" x={ourse.x - 12} y={ourse.y + 50} textAnchor="end">(hors carte)</text>
          </g>
          <g className="c-arcturus">
            <circle className="m1-etoile" cx={arcturus.x} cy={arcturus.y} r={rayonEtoile(-0.05)} />
            <text className="m1-nom-astre" x={arcturus.x + DECALAGE.Arcturus![0]} y={arcturus.y + DECALAGE.Arcturus![1]} textAnchor="end">Arcturus</text>
            <circle className="m1-etoile" cx={p(etoile("Izar")).x} cy={p(etoile("Izar")).y} r={rayonEtoile(2.4)} />
          </g>
          <g className="c-couronne">
            <path className="m1-arc" d={arc} fill="none" />
            {couronne.map((e) => (
              <circle key={e.nom} className="m1-etoile" cx={p(e).x} cy={p(e).y} r={rayonEtoile(e.mag)} />
            ))}
            {(["Alphecca", "Epsilon"] as const).map((nom) => (
              <text key={nom} className="m1-nom-astre" x={p(etoile(nom)).x + DECALAGE[nom]![0]} y={p(etoile(nom)).y + DECALAGE[nom]![1]} textAnchor={DECALAGE[nom]![2]}>{nom}</text>
            ))}
            <text className="m1-nom-astre" x={p(etoile("Thêta CrB")).x + 28} y={p(etoile("Thêta CrB")).y - 4} textAnchor="start">Couronne boréale</text>
          </g>
          <g className="c-nova">
            <circle className="m1-nova" cx={nova.x} cy={nova.y} r="13" />
            <circle className="m1-nova-coeur" cx={nova.x} cy={nova.y} r="3" />
            <text className="m1-nom-astre nova" x={nova.x + DECALAGE["T CrB"]![0]} y={nova.y + DECALAGE["T CrB"]![1]} textAnchor="end">T CrB</text>
          </g>
          <g transform={`translate(20 ${H - 12})`}>
            <text className="m1-axe" x="0" y="0">nord ↑ · est ←</text>
          </g>
        </svg>
        <figcaption className="m1-legende">
          Carte schématique centrée sur la Couronne boréale. Chemin : Grande Ourse, Arcturus, Alphecca, Epsilon, T CrB. L&apos;anneau marque l&apos;étoile invisible.
        </figcaption>
      </figure>
    </div>
  );
}
