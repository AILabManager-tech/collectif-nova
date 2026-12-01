"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { IconArrowRight, IconCircleCheck, IconAlertTriangle, IconCircleX } from "@tabler/icons-react";
import { useEtalon } from "./Etat";
import {
  CONTEXTES, MACHINES, MODELES, QUANTS, go, machineDe, memoire, modeleDe, nombre, phraseSuggestion, phraseVerdict, quantDe, suggestion, verdict,
  type Memoire, type Verdict,
} from "./logique";
import { Champ } from "./ui/Champ";
import { Liste } from "./ui/Liste";
import { Curseur } from "./ui/Curseur";
import { spring } from "./ui/springs";

/** Ligne de cote d'un plan : un trait terminé par deux flèches, la valeur au milieu. */
export function Cote({ largeur, children, erreur }: { largeur: number | string; children: React.ReactNode; erreur?: boolean }) {
  return (
    <div className="m5-cote" data-erreur={erreur || undefined} style={{ width: typeof largeur === "number" ? `${largeur}%` : largeur }}>
      <svg className="m5-cote-fl" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true"><path d="M10 1 1 5l9 4" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
      <span className="m5-cote-trait" aria-hidden="true" />
      <span className="m5-cote-val">{children}</span>
      <span className="m5-cote-trait" aria-hidden="true" />
      <svg className="m5-cote-fl" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true"><path d="M0 1l9 4-9 4" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
    </div>
  );
}

const SEGMENTS = [
  { cle: "poids", nom: "Poids" },
  { cle: "cache", nom: "Cache de contexte" },
  { cle: "surcharge", nom: "Surcharge" },
] as const;

/** Jauge segmentée : trois parts hachurées différemment ; ce qui dépasse la cote de la carte est dessiné en trait d'erreur. */
export function Jauge({ mem, carte, systeme }: { mem: Memoire; carte: number; systeme: number }) {
  const reduit = useReducedMotion();
  const echelle = Math.max(mem.total, carte, 0.1) * 1.04;
  const pc = (x: number) => (x / echelle) * 100;
  let debut = 0;
  const parts = SEGMENTS.flatMap(({ cle, nom }) => {
    const val = mem[cle];
    const fin = debut + val;
    const dedans = Math.max(0, Math.min(fin, carte) - debut);
    const dehors = val - dedans;
    const sortie = [
      ...(dedans > 0 ? [{ cle: `${cle}-d`, motif: cle, nom, g: debut, l: dedans, hors: false }] : []),
      ...(dehors > 0 ? [{ cle: `${cle}-h`, motif: cle, nom, g: debut + dedans, l: dehors, hors: true }] : []),
    ];
    debut = fin;
    return sortie;
  });
  return (
    <figure className="m5-jauge" aria-label={`Mémoire nécessaire : ${go(mem.total)} Go, pour une carte de ${go(carte, 1)} Go utiles`}>
      <div className="m5-jauge-cotes">
        {carte > 0 ? (
          <Cote largeur={pc(carte)}>mémoire utile de la carte : {go(carte, 1)} Go</Cote>
        ) : (
          <p className="m5-jauge-sans">Aucune carte graphique : tout passe par le processeur ({go(systeme, 1)} Go utiles).</p>
        )}
      </div>
      <div className="m5-jauge-rail">
        {parts.map((p) => (
          <motion.span
            key={p.cle}
            className={`m5-seg m5-seg--${p.motif}`}
            data-hors={p.hors || undefined}
            initial={false}
            animate={{ left: `${pc(p.g)}%`, width: `${pc(p.l)}%` }}
            transition={reduit ? { duration: 0 } : spring.slow}
          />
        ))}
        {carte > 0 ? <span className="m5-jauge-repere" style={{ left: `${pc(carte)}%` }} aria-hidden="true" /> : null}
      </div>
      <Cote largeur={pc(mem.total)} erreur={mem.total > carte}>total : {go(mem.total)} Go</Cote>
      <ul className="m5-legende">
        {SEGMENTS.map((s) => (
          <li key={s.cle}>
            <span className={`m5-seg m5-seg--${s.cle} m5-legende-pastille`} aria-hidden="true" />
            <span>{s.nom}</span>
            <strong>{go(mem[s.cle])} Go</strong>
          </li>
        ))}
      </ul>
    </figure>
  );
}

function IconeVerdict({ v }: { v: Verdict }) {
  const p = { size: 20, stroke: 1.5, "aria-hidden": true } as const;
  if (v.type === "entier") return <IconCircleCheck {...p} />;
  if (v.type === "partie") return <IconAlertTriangle {...p} />;
  return <IconCircleX {...p} />;
}

export function EcranCalculateur() {
  const e = useEtalon();
  const router = useRouter();
  const { modele: idM, quant: idQ, contexte, machine: idMa } = e.calcul;
  const mod = modeleDe(idM) ?? MODELES[0]!;
  const q = quantDe(idQ) ?? QUANTS[1]!;
  const mac = machineDe(idMa) ?? MACHINES[0]!;
  const permis = CONTEXTES.filter((c) => c <= mod.contexteMax);
  const ctx = Math.min(contexte, permis[permis.length - 1] ?? CONTEXTES[0]!);
  const mem = useMemo(() => memoire(mod, q, ctx), [mod, q, ctx]);
  const v = verdict(mem, mod, mac);
  const sug = v.type === "entier" ? null : suggestion(mod, q, ctx, mac);

  const crans = CONTEXTES.map((c) => ({
    valeur: c,
    libelle: nombre(c),
    court: c >= 1024 ? `${Math.round(c / 1024)}k` : String(c),
    inactif: c > mod.contexteMax,
  }));

  return (
    <section className="m5-ecran m5-ecran--page" aria-labelledby="m5-titre">
      <header className="m5-entete">
        <h1 id="m5-titre">Calculateur de mémoire</h1>
        <p className="m5-phrase">Estimer la mémoire nécessaire pour charger un modèle, et savoir si une machine la fournit.</p>
        <p className="m5-avert" role="note">Données d&apos;exemple. Les modèles et les machines existent ; les chiffres sont inventés pour l&apos;essai.</p>
      </header>
      <div className="m5-calc">
        <form className="m5-form m5-cadre" onSubmit={(ev) => ev.preventDefault()} aria-label="Entrées du calcul">
          <Champ etiquette="Modèle" htmlFor="m5-c-modele">
            <Liste id="m5-c-modele" etiquette="Modèle" valeur={idM} onChange={(x) => e.regler({ modele: x })} options={MODELES.map((m) => ({ valeur: m.id, etiquette: m.nom, indice: `${nombre(m.parametres_G, 1)} G` }))} />
          </Champ>
          <Champ etiquette="Quantification" htmlFor="m5-c-quant">
            <Liste id="m5-c-quant" etiquette="Quantification" valeur={idQ} onChange={(x) => e.regler({ quant: x })} options={QUANTS.map((x) => ({ valeur: x.id, etiquette: `${x.id} · ${nombre(x.bitsParPoids, 2)} bits`, indice: undefined }))} />
          </Champ>
          <Champ etiquette="Contexte">
            <Curseur crans={crans} valeur={ctx} onChange={(c) => e.regler({ contexte: c })} etiquette="Contexte" texteValeur={`${nombre(ctx)} jetons`} />
            <p className="m5-aide">{nombre(ctx)} jetons{mod.contexteMax < CONTEXTES[CONTEXTES.length - 1]! ? ` · ce modèle ne dépasse pas ${nombre(mod.contexteMax)}` : ""}</p>
          </Champ>
          <Champ etiquette="Machine" htmlFor="m5-c-machine">
            <Liste id="m5-c-machine" etiquette="Machine" valeur={idMa} onChange={(x) => e.regler({ machine: x })} options={MACHINES.map((m) => ({ valeur: m.id, etiquette: m.nom }))} />
          </Champ>
        </form>

        <div className="m5-resultat">
          <div className="m5-cadre m5-cadre--jauge">
            <Jauge mem={mem} carte={mac.carteUtile_Go} systeme={mac.systemeUtile_Go} />
          </div>
          <div className="m5-verdict" data-type={v.type} role="status" aria-live="polite">
            <IconeVerdict v={v} />
            <p>{phraseVerdict(v)}</p>
          </div>
          {v.type !== "entier" ? <p className="m5-suggestion">{phraseSuggestion(sug)}</p> : null}
        </div>

        <div className="m5-cadre m5-calcul">
          <h2>Le calcul</h2>
          <pre className="m5-calcul-code" tabIndex={0} aria-label="Détail du calcul">{`Poids = ${nombre(mod.parametres_G, 2)} G de paramètres × ${nombre(q.bitsParPoids, 2)} bits ÷ 8 = ${go(mem.poids)} Go
Cache = 2 × ${mod.couches} couches × ${nombre(ctx)} jetons × ${mod.tetesKV} têtes × ${mod.dimTete} × 2 octets = ${go(mem.cache)} Go
Surcharge = 0,5 Go + 2 % des poids = ${go(mem.surcharge)} Go
Total = ${go(mem.total)} Go`}</pre>
          <p className="m5-note">Estimation. Le cache est compté en demi-précision ; la surcharge varie selon le moteur et le pilote. Comparer avec les mesures réelles.</p>
          <p>
            <Link
              className="m5-lien"
              href="/modele-5"
              onClick={(ev) => {
                ev.preventDefault();
                e.filtrer({ modele: idM, machine: idMa });
                router.push("/modele-5");
              }}
            >
              Voir les mesures de ce modèle sur cette machine <IconArrowRight size={16} stroke={1.5} aria-hidden="true" />
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
