"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as RPointerEvent } from "react";
import { motion, useDragControls } from "motion/react";
import {
  ArrowCounterClockwise, Bird, BookOpen, ChartLine, Circle, DotsSixVertical, Eraser, Flask, Pause, Play, SlidersHorizontal,
} from "@phosphor-icons/react";
import { ClickSpark, Pastille, fr } from "./bits";
import type { Etincelles } from "./bits";
import { Panneau } from "./Flottant";
import { ExperiencesPanneau, MesuresPanneau, Reglages, SavoirPanneau } from "./Panneaux";
import { ESPECES } from "./logique";
import type { Params } from "./logique";
import { Moteur } from "./moteur";
import type { Experience, Mesures } from "./moteur";

type Outil = "aucun" | "predateur" | "obstacle" | "gomme";
type Id = "reglages" | "mesures" | "experiences" | "savoir";

const PANNEAUX: Record<Id, { titre: string; touche: string; depart: { left?: number; right?: number; top?: number }; largeur: number }> = {
  reglages: { titre: "Réglages", touche: ",", depart: { left: 20, top: 20 }, largeur: 340 },
  mesures: { titre: "Mesures", touche: "M", depart: { left: 380, top: 20 }, largeur: 290 },
  experiences: { titre: "Expériences", touche: "E", depart: { right: 96, top: 20 }, largeur: 380 },
  savoir: { titre: "Ce que tu regardes", touche: "?", depart: { left: 420, top: 90 }, largeur: 440 },
};

const lireNuit = () => { try { return JSON.parse(window.localStorage.getItem("nova-m3-pos-palette") ?? "null") as { x: number; y: number } | null; } catch { return null; } };

export function Murmuration() {
  const moteur = useRef<Moteur | null>(null);
  if (!moteur.current) moteur.current = new Moteur();
  const m = moteur.current;
  const scene = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const titre = useRef<HTMLHeadingElement>(null);
  const etincelles = useRef<Etincelles>(null);
  const controlesPalette = useDragControls();

  const [params, setParams] = useState<Params>({ ...m.params });
  const [espece, setEspece] = useState("");
  const [trainees, setTrainees] = useState(false);
  const [pause, setPause] = useState(false);
  const [outil, setOutil] = useState<Outil>("aucun");
  const [ouverts, setOuverts] = useState<Id[]>([]);
  const [mes, setMes] = useState<Mesures>({ ...m.mes });
  const [histo, setHisto] = useState<number[]>([]);
  const [exp, setExp] = useState<Experience | null>(null);
  const [courantExp, setCourantExp] = useState(0);
  const [reussies, setReussies] = useState([false, false, false]);
  const [annonce, setAnnonce] = useState("");
  const [resume, setResume] = useState("");
  const [premierGeste, setPremierGeste] = useState(false);
  const [reduit, setReduit] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [posPalette, setPosPalette] = useState({ x: 0, y: 0 });
  const outilRef = useRef<Outil>("aucun");
  outilRef.current = outil;
  const annoncer = useCallback((t: string) => setAnnonce(`${t}​`.repeat(1) + (Math.random() < 0.5 ? "" : "⁣")), []);
  m.annonce = annoncer;

  /* Montage : taille, mouvement réduit, obstacle du titre, boucle. */
  useEffect(() => {
    const el = scene.current!, cv = toile.current!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const taille = () => {
      const r = el.getBoundingClientRect();
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      cv.style.width = `${r.width}px`; cv.style.height = `${r.height}px`;
      m.dimensionner(r.width, r.height);
    };
    taille();
    const ro = new ResizeObserver(taille);
    ro.observe(el);
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mq = window.matchMedia("(max-width: 720px)");
    setReduit(rm.matches); setMobile(mq.matches);
    const surMq = () => setMobile(mq.matches);
    mq.addEventListener("change", surMq);
    if (rm.matches) { m.preformer(); m.pause = true; setPause(true); setParams({ ...m.params }); setEspece("etourneaux"); }
    // le titre devient un obstacle : des disques le long de ses lettres
    const t = titre.current?.getBoundingClientRect(), s = el.getBoundingClientRect();
    if (t && !rm.matches) {
      const h = t.height, n = Math.max(2, Math.round(t.width / (h * 0.55)));
      m.titre = Array.from({ length: n }, (_, i) => ({ x: t.left - s.left + (i + 0.5) * (t.width / n), y: t.top - s.top + h * 0.55, r: h * 0.34 }));
    }
    const p = lireNuit(); if (p) setPosPalette(p);
    const ctx = cv.getContext("2d")!;
    let id = 0, dernierSnap = 0, dernierResume = 0;
    const boucle = (now: number) => {
      m.avancer(now);
      m.dessiner(ctx, dpr);
      if (now - dernierSnap > 250) {
        dernierSnap = now;
        setMes({ ...m.mes }); setHisto([...m.historique]);
        setExp(m.exp ? { ...m.exp, points: [...m.exp.points] } : null);
        if (m.exp?.etat === "reussi") setReussies((r) => { const k = m.exp!.id - 1; if (r[k]) return r; const n = [...r]; n[k] = true; return n; });
      }
      if (now - dernierResume > 5000) { dernierResume = now; setResume(`${m.mes.agents} agents, ordre ${fr(m.mes.ordre)}, ${m.mes.groupes} groupes.`); }
      id = requestAnimationFrame(boucle);
    };
    id = requestAnimationFrame(boucle);
    const vis = () => m.reprendre();
    document.addEventListener("visibilitychange", vis);
    return () => { cancelAnimationFrame(id); ro.disconnect(); mq.removeEventListener("change", surMq); document.removeEventListener("visibilitychange", vis); };
  }, [m]);

  const geste = useCallback(() => {
    setPremierGeste((g) => { if (!g) m.titre = []; return true; });
  }, [m]);

  const regler = useCallback((x: Partial<Params>) => { m.regler(x); setParams({ ...m.params }); if (!("nombre" in x)) setEspece((e) => e); }, [m]);
  const choisirEspece = useCallback((id: string) => {
    m.appliquerEspece(id); setParams({ ...m.params }); setEspece(id);
    annoncer(`Préréglage : ${ESPECES.find((e) => e.id === id)?.nom}.`);
  }, [m, annoncer]);
  const basculerPause = useCallback(() => {
    m.pause = !m.pause; if (!m.pause) m.reprendre(); setPause(m.pause); annoncer(m.pause ? "Simulation en pause." : "Simulation relancée."); geste();
  }, [m, annoncer, geste]);
  const relancer = useCallback(() => { m.relancer(); geste(); }, [m, geste]);
  const basculerOutil = useCallback((o: Outil) => { setOutil((c) => (c === o ? "aucun" : o)); geste(); }, [geste]);
  const basculerPanneau = useCallback((id: Id) => {
    setOuverts((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...(mobile ? [] : o), id])); geste();
  }, [mobile, geste]);
  const commencer = useCallback((i: 1 | 2 | 3) => {
    m.commencer(i); setCourantExp(i - 1); setParams({ ...m.params }); setPause(false); setEspece(i === 1 ? "desordre" : i === 3 ? "etourneaux" : "");
    if (i === 1 && !mobile) setOuverts((o) => Array.from(new Set([...o, "reglages", "mesures", "experiences"] as Id[])));
    geste();
  }, [m, mobile, geste]);

  /* Outils sur la toile */
  const position = (e: RPointerEvent) => { const r = toile.current!.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const origine = useRef<{ x: number; y: number } | null>(null);
  const surBas = (e: RPointerEvent<HTMLCanvasElement>) => {
    geste();
    const { x, y } = position(e);
    const o = outilRef.current;
    if (o === "predateur") { m.lacherPredateur(x, y); etincelles.current?.eclat(x, y); annoncer("Prédateur lâché."); setOutil("aucun"); }
    else if (o === "obstacle") { origine.current = { x, y }; m.apercu = { x, y, r: 14 }; e.currentTarget.setPointerCapture(e.pointerId); }
    else if (o === "gomme") { if (m.gommer(x, y)) etincelles.current?.eclat(x, y); }
  };
  const surBouge = (e: RPointerEvent<HTMLCanvasElement>) => {
    const { x, y } = position(e);
    m.survol = { x, y };
    if (origine.current && m.apercu) m.apercu = { x: origine.current.x, y: origine.current.y, r: Math.max(14, Math.hypot(x - origine.current.x, y - origine.current.y)) };
  };
  const surHaut = () => {
    if (origine.current && m.apercu) { m.poserObstacle(m.apercu.x, m.apercu.y, m.apercu.r); etincelles.current?.eclat(m.apercu.x, m.apercu.y); annoncer("Obstacle posé."); }
    origine.current = null; m.apercu = null; if (outilRef.current === "obstacle") setOutil("aucun");
  };
  const centre = () => ({ x: m.w / 2, y: m.h / 2 });
  const toucheToile = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter") return;
    const o = outilRef.current, c = centre();
    if (o === "predateur") { m.lacherPredateur(c.x, c.y); etincelles.current?.eclat(c.x, c.y); annoncer("Prédateur lâché."); setOutil("aucun"); }
    else if (o === "obstacle") { m.poserObstacle(c.x, c.y, 40); etincelles.current?.eclat(c.x, c.y); annoncer("Obstacle posé."); setOutil("aucun"); }
    else if (o === "gomme") m.gommerPres(c.x, c.y);
  };

  /* Clavier */
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const cible = e.target as HTMLElement;
      const actif = cible.closest("button, input, [role=slider]");
      if (e.key === "Escape") {
        const p = (document.activeElement as HTMLElement | null)?.closest("[data-panneau]") as HTMLElement | null;
        if (p) { e.preventDefault(); const id = p.dataset.panneau as Id; setOuverts((o) => o.filter((x) => x !== id)); (document.querySelector("canvas.m3-toile") as HTMLElement | null)?.focus(); }
        else if (outilRef.current !== "aucun") setOutil("aucun");
        return;
      }
      if (e.key === " " && !actif) { e.preventDefault(); basculerPause(); return; }
      if (cible.closest("[role=slider]") || cible.tagName === "INPUT") return;
      const k = e.key.toLowerCase();
      if (k === "r") relancer();
      else if (k === "p") basculerOutil("predateur");
      else if (k === "o") basculerOutil("obstacle");
      else if (k === "g") basculerOutil("gomme");
      else if (k === ",") basculerPanneau("reglages");
      else if (k === "m") basculerPanneau("mesures");
      else if (k === "e") basculerPanneau("experiences");
      else if (e.key === "?" || e.key === "/") basculerPanneau("savoir");
      else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        if (actif) return;
        e.preventDefault();
        const i = ESPECES.findIndex((x) => x.id === espece);
        choisirEspece(ESPECES[(i + (e.key === "ArrowDown" ? 1 : -1) + ESPECES.length) % ESPECES.length]!.id);
      }
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [basculerPause, relancer, basculerOutil, basculerPanneau, choisirEspece, espece]);

  const palette = [
    { nom: pause ? "Lecture" : "Pause", touche: "Espace", actif: false, f: basculerPause, ic: pause ? <Play weight="fill" size={22} /> : <Pause weight="fill" size={22} />, mis: pause && reduit },
    { nom: "Relancer", touche: "R", actif: false, f: relancer, ic: <ArrowCounterClockwise weight="fill" size={22} /> },
    { nom: "Prédateur", touche: "P", actif: outil === "predateur", f: () => basculerOutil("predateur"), ic: <Bird weight="fill" size={22} /> },
    { nom: "Obstacle", touche: "O", actif: outil === "obstacle", f: () => basculerOutil("obstacle"), ic: <Circle weight="fill" size={22} /> },
    { nom: "Gomme", touche: "G", actif: outil === "gomme", f: () => basculerOutil("gomme"), ic: <Eraser weight="fill" size={22} /> },
    { nom: "Réglages", touche: ",", actif: ouverts.includes("reglages"), f: () => basculerPanneau("reglages"), ic: <SlidersHorizontal weight="fill" size={22} /> },
    { nom: "Mesures", touche: "M", actif: ouverts.includes("mesures"), f: () => basculerPanneau("mesures"), ic: <ChartLine weight="fill" size={22} /> },
    { nom: "Expériences", touche: "E", actif: ouverts.includes("experiences"), f: () => basculerPanneau("experiences"), ic: <Flask weight="fill" size={22} /> },
    { nom: "Savoir", touche: "?", actif: ouverts.includes("savoir"), f: () => basculerPanneau("savoir"), ic: <BookOpen weight="fill" size={22} /> },
  ];

  const grand = typeof window === "undefined" ? 80 : Math.min(88, Math.max(40, window.innerWidth * 0.08));

  return (
    <div className="m3-scene" ref={scene} data-outil={outil}>
      <canvas
        ref={toile} className="m3-toile" tabIndex={0} role="img" aria-label={resume || "Simulation d'essaim."}
        onPointerDown={surBas} onPointerMove={surBouge} onPointerUp={surHaut} onPointerLeave={() => { m.survol = null; }} onKeyDown={toucheToile}
      />
      <ClickSpark ref={etincelles} reduit={reduit} />
      <div className="m3-titre">
        <motion.h1 ref={titre} animate={{ fontSize: premierGeste ? 15 : grand }} transition={reduit ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 20 }}>Murmuration</motion.h1>
        <motion.p animate={{ opacity: premierGeste ? 0 : 1, height: premierGeste ? 0 : "auto" }} transition={reduit ? { duration: 0 } : undefined}>Trois règles. Aucun chef. Attrape un curseur.</motion.p>
      </div>
      {outil !== "aucun" && (
        <p className="m3-indice" role="status">{outil === "predateur" ? "Clique sur la toile pour lâcher un prédateur." : outil === "obstacle" ? "Glisse sur la toile pour dessiner un obstacle." : "Clique un prédateur ou un obstacle pour l'effacer."}<span> Entrée : au centre. Échap : annuler.</span></p>
      )}

      <motion.nav
        className="m3-palette" aria-label="Outils"
        style={mobile ? undefined : { x: posPalette.x, y: posPalette.y }}
        drag={!mobile} dragListener={false} dragControls={controlesPalette} dragMomentum={!reduit} dragElastic={0.1} dragTransition={{ power: 0.12, timeConstant: 200 }}
        onDragEnd={(_, i) => { const n = { x: posPalette.x + i.offset.x, y: posPalette.y + i.offset.y }; setPosPalette(n); try { window.localStorage.setItem("nova-m3-pos-palette", JSON.stringify(n)); } catch { /* mémoire refusée */ } }}
      >
        <span className="m3-poignee-palette" onPointerDown={(e) => controlesPalette.start(e)} aria-hidden="true"><DotsSixVertical weight="fill" size={20} /></span>
        {palette.map((p) => <Pastille key={p.nom} nom={p.nom} touche={p.touche} actif={p.actif} onClick={p.f} mis={p.mis} reduit={reduit}>{p.ic}</Pastille>)}
      </motion.nav>

      {(Object.keys(PANNEAUX) as Id[]).map((id) => {
        const c = PANNEAUX[id];
        return (
          <Panneau key={id} id={id} titre={c.titre} ouvert={ouverts.includes(id)} onFermer={() => setOuverts((o) => o.filter((x) => x !== id))} depart={c.depart} largeur={c.largeur} mobile={mobile} reduit={reduit}>
            {id === "reglages" && <Reglages p={params} espece={espece} trainees={trainees} onEspece={choisirEspece} onRegler={regler} onTrainees={(b) => { m.trainees = b; setTrainees(b); }} />}
            {id === "mesures" && <MesuresPanneau m={mes} historique={histo} />}
            {id === "experiences" && <ExperiencesPanneau exp={exp} courant={courantExp} reussies={reussies} onChoisir={setCourantExp} onCommencer={commencer} onArreter={() => { m.arreterExperience(); setExp(null); }} />}
            {id === "savoir" && <SavoirPanneau />}
          </Panneau>
        );
      })}
      <p className="m3-sr" role="status" aria-live="polite">{annonce}</p>
    </div>
  );
}
