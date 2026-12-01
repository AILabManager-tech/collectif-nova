"use client";
/** Petits composants du Modèle 3, écrits ici : pastille ronde, curseur élastique, compteur, pas-à-pas, étincelles. */
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react";
import type { KeyboardEvent, PointerEvent as RPointerEvent, ReactNode } from "react";
import { animate, motion, useMotionValue, useSpring, useTransform } from "motion/react";

export const fr = (n: number, d = 2) => n.toFixed(d).replace(".", ",");

/** Pastille ronde de 48 px, icône seule. Ressort au survol (52 px) et à l'appui (44 px). */
export function Pastille({ nom, touche, actif = false, onClick, children, mis = false, reduit = false }: {
  nom: string; touche?: string; actif?: boolean; onClick: () => void; children: ReactNode; mis?: boolean; reduit?: boolean;
}) {
  const t = reduit ? { duration: 0 } : { type: "spring" as const, stiffness: 520, damping: 22 };
  return (
    <motion.button
      type="button"
      className={`m3-pastille${actif ? " actif" : ""}${mis ? " mis" : ""}`}
      aria-label={touche ? `${nom} (${touche})` : nom}
      aria-pressed={actif}
      data-tip={touche ? `${nom} · ${touche}` : nom}
      onClick={onClick}
      whileHover={{ width: 52, height: 52 }}
      whileTap={{ width: 44, height: 44 }}
      transition={t}
    >
      {children}
    </motion.button>
  );
}

/** Curseur élastique : la piste s'étire quand on tire au-delà des bornes, puis revient. */
export function Curseur({ id, nom, valeur, min, max, pas, aide, format, onChange }: {
  id: string; nom: string; valeur: number; min: number; max: number; pas: number; aide?: string; format?: (n: number) => string; onChange: (n: number) => void;
}) {
  const piste = useRef<HTMLDivElement>(null);
  const etire = useMotionValue(0);
  const echelle = useTransform(etire, (v) => 1 + Math.abs(v) / 260);
  const origine = useTransform(etire, (v) => (v < 0 ? "100% 50%" : "0% 50%"));
  const ratio = (valeur - min) / (max - min);
  const borne = useCallback((v: number) => Math.min(max, Math.max(min, Math.round(v / pas) * pas)), [min, max, pas]);
  const depuis = (x: number) => {
    const r = piste.current!.getBoundingClientRect();
    const t = (x - r.left) / r.width;
    const hors = t < 0 ? x - r.left : t > 1 ? x - r.right : 0;
    etire.set(Math.max(-36, Math.min(36, hors * 0.35)));
    onChange(borne(min + Math.min(1, Math.max(0, t)) * (max - min)));
  };
  const bas = (e: RPointerEvent) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); depuis(e.clientX); (e.currentTarget as HTMLElement).focus(); };
  const haut = () => { animate(etire, 0, { type: "spring", stiffness: 420, damping: 13 }); };
  const touche = (e: KeyboardEvent) => {
    const k = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (k) { e.preventDefault(); e.stopPropagation(); onChange(borne(valeur + k * pas * (e.shiftKey ? 5 : 1))); }
    else if (e.key === "Home") { e.preventDefault(); onChange(min); }
    else if (e.key === "End") { e.preventDefault(); onChange(max); }
  };
  return (
    <div className="m3-curseur">
      <div className="m3-curseur-tete"><label id={`${id}-n`}>{nom}</label><output className="m3-chiffre">{(format ?? ((n) => fr(n)))(valeur)}</output></div>
      <div
        id={id} className="m3-curseur-zone" role="slider" tabIndex={0} aria-labelledby={`${id}-n`}
        aria-valuemin={min} aria-valuemax={max} aria-valuenow={valeur} aria-valuetext={(format ?? ((n) => fr(n)))(valeur)}
        onPointerDown={bas} onPointerMove={(e) => { if (e.buttons) depuis(e.clientX); }} onPointerUp={haut} onPointerCancel={haut} onKeyDown={touche}
      >
        <motion.div ref={piste} className="m3-piste" style={{ scaleX: echelle, transformOrigin: origine }}>
          <div className="m3-piste-plein" style={{ width: `${ratio * 100}%` }} />
          <div className="m3-poignee" style={{ left: `${ratio * 100}%` }} />
        </motion.div>
      </div>
      {aide && <p className="m3-aide">{aide}</p>}
    </div>
  );
}

/** Compteur : la valeur glisse vers sa cible par un ressort. */
export function Compteur({ valeur, decimales = 0, grand = false }: { valeur: number; decimales?: number; grand?: boolean }) {
  const ressort = useSpring(valeur, { stiffness: 140, damping: 22 });
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => { ressort.set(valeur); }, [valeur, ressort]);
  useEffect(() => ressort.on("change", (v) => { if (ref.current) ref.current.textContent = fr(v, decimales); }), [ressort, decimales]);
  return <span ref={ref} className={`m3-chiffre${grand ? " grand" : ""}`}>{fr(valeur, decimales)}</span>;
}

/** Pas-à-pas : trois ronds reliés, une étape à la fois. */
export function Pas({ etapes, actuel, reussies, onChoisir, children }: {
  etapes: string[]; actuel: number; reussies: boolean[]; onChoisir: (i: number) => void; children: ReactNode;
}) {
  return (
    <div className="m3-pas">
      <ol className="m3-pas-rail" aria-label="Étapes">
        {etapes.map((e, i) => (
          <li key={e}>
            <button type="button" className={`m3-rond${i === actuel ? " courant" : ""}${reussies[i] ? " fait" : ""}`} aria-current={i === actuel ? "step" : undefined} aria-label={`Expérience ${i + 1} : ${e}${reussies[i] ? ", réussie" : ""}`} onClick={() => onChoisir(i)}>{i + 1}</button>
          </li>
        ))}
      </ol>
      <div className="m3-pas-corps">{children}</div>
    </div>
  );
}

export type Etincelles = { eclat: (x: number, y: number) => void };

/** Étincelles lime au clic (canvas superposé, nul si mouvement réduit). */
export const ClickSpark = forwardRef<Etincelles, { reduit: boolean }>(function ClickSpark({ reduit }, ref) {
  const cv = useRef<HTMLCanvasElement>(null);
  const sparks = useRef<{ x: number; y: number; a: number; t: number }[]>([]);
  const actif = useRef(false);
  const boucle = useCallback((now: number) => {
    const c = cv.current; if (!c) { actif.current = false; return; }
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#C6F432"; ctx.lineWidth = 2;
    sparks.current = sparks.current.filter((s) => now - s.t < 450);
    for (const s of sparks.current) {
      const k = (now - s.t) / 450;
      const d0 = 6 + k * 22, d1 = d0 + 10 * (1 - k);
      ctx.globalAlpha = 1 - k;
      ctx.beginPath(); ctx.moveTo(s.x + Math.cos(s.a) * d0, s.y + Math.sin(s.a) * d0); ctx.lineTo(s.x + Math.cos(s.a) * d1, s.y + Math.sin(s.a) * d1); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (sparks.current.length) requestAnimationFrame(boucle); else actif.current = false;
  }, []);
  useImperativeHandle(ref, () => ({
    eclat: (x, y) => {
      if (reduit || !cv.current) return;
      const c = cv.current;
      if (c.width !== c.clientWidth) { c.width = c.clientWidth; c.height = c.clientHeight; }
      const t = performance.now();
      for (let i = 0; i < 8; i++) sparks.current.push({ x, y, a: (i / 8) * Math.PI * 2, t });
      if (!actif.current) { actif.current = true; requestAnimationFrame(boucle); }
    },
  }), [reduit, boucle]);
  return <canvas ref={cv} className="m3-etincelles" aria-hidden="true" />;
});
