"use client";
import { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(SplitText, useGSAP);

/** h1 dont les lettres se composent une fois au chargement (0,9 s), sauf mouvement réduit. */
export function TitreCompose({ texte }: { texte: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const coupe = SplitText.create(el, { type: "words,chars", charsClass: "m1-lettre" });
        gsap.from(coupe.chars, { opacity: 0, y: 28, duration: 0.5, ease: "power2.out", stagger: 0.4 / Math.max(1, coupe.chars.length) });
        return () => coupe.revert();
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return <h1 ref={ref}>{texte}</h1>;
}
