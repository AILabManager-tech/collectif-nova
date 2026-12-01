"use client";
import type { KeyboardEvent, ReactNode } from "react";
import { Slider, Tooltip } from "radix-ui";
import { usePoste } from "./Poste";
import { ChampNumerique, Tuile, Val, hz, kW } from "./Ui";
import {
  DEPARTS, REGL, SOURCES, barreSousTension, dansFenetre, etatDisj, heureDuJour, phiCirculaire, puissanceDe, refusManoeuvre, sourceVive,
} from "./logique";
import type { Etat } from "./logique";
import D from "./donnees/m2-reseau.json";

const BUS_Y = 300;
const X_SRC = [110, 260, 410, 560, 710];
const X_DEP = [150, 330, 510, 690];
const NOIR = "#0F1419";

const CODES = D.codesProtection as Record<string, string>;

function Fil({ x1, y1, x2, y2, sous }: { x1: number; y1: number; x2: number; y2: number; sous: boolean }) {
  return <line className={sous ? "p2-fil on" : "p2-fil off"} x1={x1} y1={y1} x2={x2} y2={y2} />;
}

function Disjoncteur({ id, x, y, e, selec, arme, onPick, protections, puissance, sens, nom }: {
  id: string; x: number; y: number; e: Etat; selec: boolean; arme: boolean; onPick: () => void;
  protections: readonly string[]; puissance: number; sens: "↓" | "↑"; nom?: string;
}) {
  const ferme = etatDisj(e, id) === "fermé";
  const touche = (ev: KeyboardEvent) => {
    if (ev.key === "Enter" || ev.key === " ") {
      if (e.commande && ev.key === "Enter") return; // Entrée exécute la commande armée (gestion globale)
      ev.preventDefault();
      onPick();
    }
  };
  return (
    <g
      className={`p2-dj${selec ? " sel" : ""}${arme ? " arme" : ""}`}
      role="button" tabIndex={0} aria-pressed={selec}
      aria-label={`Disjoncteur ${id}${nom ? ` ${nom}` : ""}, ${ferme ? "fermé" : "ouvert"}, ${kW(Math.abs(puissance))} kilowatts`}
      onClick={onPick} onKeyDown={touche}
    >
      <rect x={x - 24} y={y - 24} width="48" height="48" fill="transparent" />
      {selec && <rect className="p2-dj-cadre" x={x - 18} y={y - 18} width="36" height="36" />}
      <rect x={x - 11} y={y - 11} width="22" height="22" fill={ferme ? NOIR : "#D8DCE0"} stroke={NOIR} strokeWidth="2" />
      <text className="p2-svg-rep" x={x + 22} y={y - 4}>{id}</text>
      <text className="p2-svg-kw" x={x + 22} y={y + 12}>{sens} {kW(Math.abs(puissance))} kW</text>
      <text className="p2-svg-prot" x={x + 22} y={y + 25}>{protections.join(" ")}</text>
    </g>
  );
}

function Symbole({ id, x, y }: { id: string; x: number; y: number }) {
  const trait = { fill: "none", stroke: NOIR, strokeWidth: 2 } as const;
  switch (id) {
    case "reseau":
      return <g {...trait}><polygon points={`${x - 14},${y - 4} ${x + 14},${y - 4} ${x},${y + 24}`} fill={NOIR} /></g>;
    case "pv":
      return <g {...trait}><rect x={x - 30} y={y - 20} width="60" height="40" /><line x1={x - 30} y1={y + 20} x2={x + 30} y2={y - 20} /><text className="p2-svg-sym" x={x - 24} y={y - 6} stroke="none" fill={NOIR}>=</text><text className="p2-svg-sym" x={x + 12} y={y + 15} stroke="none" fill={NOIR}>~</text></g>;
    case "hydro":
      return <g {...trait}><circle cx={x} cy={y} r="24" /><text className="p2-svg-sym grand" x={x} y={y + 7} textAnchor="middle" stroke="none" fill={NOIR}>H</text></g>;
    case "diesel":
      return <g {...trait}><circle cx={x} cy={y} r="24" /><text className="p2-svg-sym grand" x={x} y={y + 7} textAnchor="middle" stroke="none" fill={NOIR}>G</text></g>;
    default:
      return <g {...trait}>{[-18, -8, 2, 12].map((dy, i) => <line key={dy} x1={x - (i % 2 ? 9 : 20)} x2={x + (i % 2 ? 9 : 20)} y1={y + dy} y2={y + dy} strokeWidth={i % 2 ? 4 : 2} />)}<line x1={x} y1={y - 28} x2={x} y2={y - 18} /><line x1={x} y1={y + 12} x2={x} y2={y + 26} /></g>;
  }
}

function Transfo({ x, y, sous }: { x: number; y: number; sous: boolean }) {
  const cl = sous ? "p2-fil on" : "p2-fil off";
  return <g className={cl} fill="none"><circle cx={x} cy={y - 9} r="14" /><circle cx={x} cy={y + 9} r="14" /></g>;
}

function Schema({ e, onPick }: { e: Etat; onPick: (id: string) => void }) {
  const bus = barreSousTension(e);
  const sel = e.selection;
  const arme = e.commande?.disj ?? null;
  return (
    <svg className="p2-schema" viewBox="0 0 900 640" role="group" aria-label="Schéma unifilaire du microréseau">
      <text className="p2-svg-bus" x="124" y={BUS_Y - 14}>BARRE B-25 · 25 kV</text>
      <line className={bus ? "p2-fil on bus" : "p2-fil off bus"} x1="40" y1={BUS_Y} x2="860" y2={BUS_Y} />
      {SOURCES.map((s, i) => {
        const x = X_SRC[i]!;
        const ferme = etatDisj(e, s.disjoncteur) === "fermé";
        const vive = sourceVive(e, s.id);
        const kw = puissanceDe(e, s.id);
        return (
          <g key={s.id}>
            <text className="p2-svg-nom" x={x} y="22" textAnchor="middle">{s.nom}</text>
            <Symbole id={s.id} x={x} y={72} />
            <Fil x1={x} y1={100} x2={x} y2={152} sous={vive} />
            <Fil x1={x} y1={200} x2={x} y2={BUS_Y} sous={vive && ferme} />
            <Disjoncteur id={s.disjoncteur} x={x} y={176} e={e} selec={sel === s.disjoncteur} arme={arme === s.disjoncteur} onPick={() => onPick(s.disjoncteur)} protections={s.protections} puissance={kw} sens={kw < 0 ? "↑" : "↓"} nom={s.nom} />
          </g>
        );
      })}
      {DEPARTS.map((d, i) => {
        const x = X_DEP[i]!;
        const ferme = etatDisj(e, d.disjoncteur) === "fermé";
        const kw = e.mes.departs[d.id] ?? 0;
        return (
          <g key={d.id}>
            <Fil x1={x} y1={BUS_Y} x2={x} y2={376} sous={bus} />
            <Disjoncteur id={d.disjoncteur} x={x} y={400} e={e} selec={sel === d.disjoncteur} arme={arme === d.disjoncteur} onPick={() => onPick(d.disjoncteur)} protections={d.protections} puissance={kw} sens="↓" nom={d.nom} />
            <Fil x1={x} y1={424} x2={x} y2={466} sous={bus && ferme} />
            <Transfo x={x} y={490} sous={bus && ferme} />
            <Fil x1={x} y1={514} x2={x} y2={560} sous={bus && ferme} />
            <polygon points={`${x - 10},558 ${x + 10},558 ${x},576`} fill={bus && ferme ? NOIR : "#6B747D"} />
            <text className="p2-svg-nom" x={x} y="600" textAnchor="middle">{d.nom}</text>
            <text className="p2-svg-prio" x={x} y="618" textAnchor="middle">PRIORITÉ {d.priorite}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Synchronoscope({ e }: { e: Etat }) {
  const w = REGL.synchronisme;
  const ok = dansFenetre(e.sync);
  const phi = e.sync.phi;
  return (
    <div className="p2-synchro" aria-label="Synchronoscope">
      <svg viewBox="0 0 120 120" width="110" height="110" role="img" aria-label={`Aiguille du synchronoscope à ${Math.round(phi)} degrés`}>
        <circle cx="60" cy="60" r="52" fill="#E7EAED" stroke={NOIR} strokeWidth="2" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          return <line key={i} x1={60 + Math.sin(a) * 44} y1={60 - Math.cos(a) * 44} x2={60 + Math.sin(a) * 52} y2={60 - Math.cos(a) * 52} stroke={NOIR} strokeWidth={i === 0 ? 4 : 2} />;
        })}
        <line x1="60" y1="60" x2={60 + Math.sin((phi * Math.PI) / 180) * 40} y2={60 - Math.cos((phi * Math.PI) / 180) * 40} stroke={NOIR} strokeWidth="3" />
        <circle cx="60" cy="60" r="4" fill={NOIR} />
      </svg>
      <dl className="p2-liste-val compact">
        <div><dt>ΔF</dt><dd><Val v={`${hz(e.sync.dF)} Hz (< ${hz(w.deltaF_Hz)})`} className={e.sync.dF < w.deltaF_Hz ? "" : "hors"} /></dd></div>
        <div><dt>ΔV</dt><dd><Val v={`${e.sync.dV.toFixed(1).replace(".", ",")} % (< ${w.deltaV_pct.toFixed(1).replace(".", ",")})`} className={e.sync.dV < w.deltaV_pct ? "" : "hors"} /></dd></div>
        <div><dt>ΔΦ</dt><dd><Val v={`${Math.round(phiCirculaire(phi))}° (< ${w.deltaPhi_deg})`} className={phiCirculaire(phi) < w.deltaPhi_deg ? "" : "hors"} /></dd></div>
        <div><dt>FENÊTRE</dt><dd>{ok ? "DANS LA FENÊTRE" : "HORS FENÊTRE"}</dd></div>
      </dl>
    </div>
  );
}

function Code({ c }: { c: string }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild><span className="p2-code" tabIndex={0}>{c}</span></Tooltip.Trigger>
      <Tooltip.Portal><Tooltip.Content className="p2-info" sideOffset={4}>{`${c} : ${CODES[c]}`}</Tooltip.Content></Tooltip.Portal>
    </Tooltip.Root>
  );
}

function Panneau() {
  const { etat: e, dispatch, refus } = usePoste();
  const sel = e.selection;
  const el = sel ? [...SOURCES.map((s) => ({ id: s.id, dj: s.disjoncteur, nom: s.nom, prot: s.protections as readonly string[] })), ...DEPARTS.map((d) => ({ id: d.id, dj: d.disjoncteur, nom: d.nom, prot: d.protections as readonly string[] }))].find((x) => x.dj === sel) : undefined;
  if (!sel || !el) {
    return (
      <div className="p2-panneau-vide">
        <p>AUCUN APPAREIL SÉLECTIONNÉ.</p>
        <p className="p2-raison">CLIC OU ENTRÉE SUR UN DISJONCTEUR. TAB PARCOURT LES APPAREILS : SOURCES, PUIS DÉPARTS.</p>
      </div>
    );
  }
  const ferme = etatDisj(e, sel) === "fermé";
  const action = ferme ? "OUVRIR" : "FERMER";
  const raison = refusManoeuvre(e, sel, action);
  const c = e.commande && e.commande.disj === sel ? e.commande : null;
  const kw = puissanceDe(e, el.id);
  return (
    <Tooltip.Provider delayDuration={150}>
      <div className="p2-panneau">
        <dl className="p2-liste-val compact">
          <div><dt>SÉLECTIONNÉ</dt><dd>{sel}</dd></div>
          <div><dt>APPAREIL</dt><dd>{el.nom}</dd></div>
          <div><dt>ÉTAT</dt><dd><Val v={ferme ? "FERMÉ" : "OUVERT"} /></dd></div>
          <div><dt>PUISSANCE</dt><dd><Val v={`${kW(kw)} kW`} /></dd></div>
          {sel === "52-R" && <><div><dt>TENSION</dt><dd><Val v={`${(24.94 * e.v).toFixed(1).replace(".", ",")} kV`} /></dd></div><div><dt>FRÉQUENCE</dt><dd><Val v={`${hz(e.f)} Hz`} /></dd></div></>}
          {sel === "52-B" && <div><dt>CHARGE</dt><dd><Val v={`${Math.round(e.soc)} %`} /></dd></div>}
          {sel === "52-G" && <div><dt>GROUPE</dt><dd>{e.diesel.marche ? "EN MARCHE" : e.diesel.ordre ? "DÉMARRAGE" : "À L'ARRÊT"}</dd></div>}
          <div><dt>PROTECTIONS</dt><dd className="p2-codes">{el.prot.map((p) => <Code key={p} c={p} />)}</dd></div>
        </dl>
        {sel === "52-R" && !ferme && <Synchronoscope e={e} />}
        {c ? (
          <div className="p2-armee" role="group" aria-label="Commande armée">
            <p className="p2-armee-titre">{c.action} {c.disj} ?</p>
            <p className="p2-decompte" aria-live="off">DÉLAI <b className="p2-mono">{Math.ceil(c.restant)} s</b></p>
            <div className="p2-rang-touches">
              <button type="button" className="p2-touche" onClick={() => dispatch({ t: "executer" })}>EXÉCUTER</button>
              <button type="button" className="p2-touche" onClick={() => dispatch({ t: "annuler" })}>ANNULER</button>
            </div>
            <p className="p2-raison">ENTRÉE EXÉCUTE · ÉCHAP ANNULE</p>
          </div>
        ) : (
          <div className="p2-armee">
            <div className="p2-rang-touches">
              <button type="button" className="p2-touche" disabled={!!raison} onClick={() => dispatch({ t: "armer" })}>{action}</button>
              <button type="button" className="p2-touche" onClick={() => dispatch({ t: "selection", disj: null })}>DÉSÉLECTIONNER</button>
            </div>
            {raison && <p className="p2-raison refus" role="status">{raison}</p>}
          </div>
        )}
        {refus && !c && !raison && <p className="p2-raison refus" role="alert">{refus}</p>}
      </div>
    </Tooltip.Provider>
  );
}

function Simulation(): ReactNode {
  const { etat: e, dispatch } = usePoste();
  const heure = Math.floor(heureDuJour(e.t));
  return (
    <Tuile titre="SIMULATION" droite="PAS UN APPAREIL RÉEL" hachure className="t-sim">
      <div className="p2-sim">
        <div className="p2-champ">
          <label htmlFor="p2-ensol">ENSOLEILLEMENT</label>
          <div className="p2-glissiere">
            <Slider.Root id="p2-ensol" className="p2-slider" min={0} max={100} step={1} value={[e.ensoleillement]} onValueChange={([v]) => dispatch({ t: "regler", r: { ensoleillement: v } })}>
              <Slider.Track className="p2-slider-piste"><Slider.Range className="p2-slider-plage" /></Slider.Track>
              <Slider.Thumb className="p2-slider-poignee" aria-label="Ensoleillement" />
            </Slider.Root>
            <span className="p2-glissiere-val p2-mono">{e.ensoleillement} %</span>
          </div>
        </div>
        <ChampNumerique id="p2-hydro" etiquette="DÉBIT HYDRO" valeur={e.hydroKW} min={0} max={600} pas={10} unite="kW" onChange={(n) => dispatch({ t: "regler", r: { hydroKW: n } })} />
        <ChampNumerique id="p2-heure" etiquette="HEURE" valeur={heure} min={0} max={23} unite="h" onChange={(n) => dispatch({ t: "regler", r: { heure: n } })} />
        <div className="p2-rang-touches colonne">
          <button type="button" className="p2-touche" onClick={() => dispatch({ t: "panne" })}>{e.reseauPresent ? "SIMULER UNE PANNE DU RÉSEAU" : "RÉTABLIR LE RÉSEAU"}</button>
          <button type="button" className="p2-touche" onClick={() => dispatch({ t: "diesel" })}>{e.diesel.ordre || e.diesel.marche ? "ARRÊTER LE DIESEL" : "DÉMARRER LE DIESEL"}</button>
          <button type="button" className="p2-touche" onClick={() => dispatch({ t: "reinit" })}>REMETTRE À L&apos;ÉTAT INITIAL</button>
        </div>
      </div>
    </Tuile>
  );
}

export function Unifilaire() {
  const { etat: e, dispatch } = usePoste();
  const pick = (id: string) => dispatch({ t: "selection", disj: e.selection === id ? null : id });
  return (
    <div className="p2-uni">
      <Tuile titre="UNIFILAIRE" droite="B-25 · 25 kV" className="t-schema">
        <div className="p2-schema-zone"><Schema e={e} onPick={pick} /></div>
        <p className="p2-legende">■ FERMÉ · □ OUVERT · TRAIT PLEIN = SOUS TENSION · TIRETS = HORS TENSION · SÉLECTIONNER UN DISJONCTEUR (CLIC OU ENTRÉE), PUIS OUVRIR OU FERMER, PUIS EXÉCUTER<span className="p2-defiler"> · DÉFILER LE SCHÉMA ←→</span></p>
      </Tuile>
      <div className="p2-uni-droite">
        <Tuile titre="PANNEAU DE COMMANDE" droite={e.selection ?? "—"} className={`t-panneau${e.selection ? " ouvert" : ""}`}><Panneau /></Tuile>
        <Simulation />
      </div>
    </div>
  );
}
