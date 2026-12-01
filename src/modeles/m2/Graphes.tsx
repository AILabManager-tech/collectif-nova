"use client";
import { CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Echantillon } from "./logique";
import { heureTexte } from "./logique";

export type Serie = { cle: keyof Echantillon; nom: string; trait: string; epais?: number };

const DECALAGE: Record<string, number> = { hydro: -7, reseau: 5, bat: -7, diesel: 7 };
const NOIR = "#0F1419";
const GRIS = "#5A646E";

const heureCourte = (t: number) => heureTexte(t).slice(0, 5);

/** Courbe en escalier, sans remplissage ni dégradé, quadrillage fin, plage normale grisée. */
export function Escalier({
  donnees, series, plage, domaine, afficherAxeX = true, syncId, onSurvol, unite = "", decimales = 0, etiquetteFin = false, margeDroite,
}: {
  donnees: Echantillon[]; series: Serie[]; plage?: [number, number]; domaine?: [number | "auto", number | "auto"];
  afficherAxeX?: boolean; syncId?: string; onSurvol?: (i: number | null) => void; unite?: string; decimales?: number; etiquetteFin?: boolean; margeDroite?: number;
}) {
  const dernier = donnees.length - 1;
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={donnees}
        margin={{ top: 6, right: margeDroite ?? (etiquetteFin ? 62 : 8), bottom: afficherAxeX ? 0 : 2, left: 0 }}
        syncId={syncId}
        onMouseMove={(s) => { const i = Number(s?.activeTooltipIndex); onSurvol?.(Number.isFinite(i) ? i : null); }}
        onMouseLeave={() => onSurvol?.(null)}
      >
        <CartesianGrid stroke={GRIS} strokeOpacity={0.3} strokeWidth={0.5} />
        {plage && <ReferenceArea y1={plage[0]} y2={plage[1]} fill={GRIS} fillOpacity={0.22} stroke="none" ifOverflow="hidden" />}
        <XAxis dataKey="t" tickFormatter={heureCourte} hide={!afficherAxeX} stroke={NOIR} tick={{ fontSize: 10, fontFamily: "var(--m2-mono)", fill: NOIR }} minTickGap={36} height={afficherAxeX ? 20 : 0} />
        <YAxis domain={domaine ?? ["auto", "auto"]} stroke={NOIR} width={44} tick={{ fontSize: 10, fontFamily: "var(--m2-mono)", fill: NOIR }} tickFormatter={(v: number) => v.toFixed(decimales).replace(".", ",")} allowDecimals />
        <Tooltip content={() => null} cursor={{ stroke: NOIR, strokeWidth: 1 }} isAnimationActive={false} />
        {series.map((s) => (
          <Line
            key={s.cle} type="stepAfter" dataKey={s.cle} stroke={NOIR} strokeWidth={s.epais ?? 1.5} strokeDasharray={s.trait} dot={false} isAnimationActive={false}
            label={etiquetteFin ? (p: { index?: number; x?: number | string; y?: number | string }) =>
              p.index === dernier ? <text key={s.cle} x={Number(p.x ?? 0) + 6} y={Number(p.y ?? 0) + 3 + (DECALAGE[s.cle as string] ?? 0)} fontSize={10} fontFamily="var(--m2-texte)" fill={NOIR}>{s.nom}</text> : <g key={`${s.cle}-${p.index}`} /> : undefined}
          />
        ))}
        <title>{series.map((s) => s.nom).join(", ")}{unite ? ` (${unite})` : ""}</title>
      </LineChart>
    </ResponsiveContainer>
  );
}
