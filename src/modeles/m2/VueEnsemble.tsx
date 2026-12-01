"use client";
import Link from "next/link";
import { usePoste } from "./Poste";
import { Escalier } from "./Graphes";
import { Pastille, Tuile, Val, hz, kW } from "./Ui";
import { DEPARTS, REGL, SOURCES, autonomie, compteurs } from "./logique";
import type { Etat } from "./logique";

type Seg = { nom: string; kw: number; motif: string };

function Bilan({ e }: { e: Etat }) {
  const m = e.mes;
  const prod: Seg[] = [
    { nom: "PV", kw: m.pv, motif: "m1" }, { nom: "HYDRO", kw: m.hydro, motif: "m2" },
    { nom: "BATTERIE", kw: Math.max(0, m.bat), motif: "m3" }, { nom: "DIESEL", kw: m.diesel, motif: "m4" },
    { nom: "RÉSEAU", kw: Math.max(0, m.reseau), motif: "m5" },
  ];
  const charge: Seg[] = [
    ...DEPARTS.map((d, i) => ({ nom: d.id.toUpperCase(), kw: m.departs[d.id] ?? 0, motif: `c${i + 1}` })),
    { nom: "BATT. RECHARGE", kw: Math.max(0, -m.bat), motif: "m3" },
    { nom: "RÉSEAU EXPORT", kw: Math.max(0, -m.reseau), motif: "m5" },
  ];
  const total = (l: Seg[]) => l.reduce((s, x) => s + x.kw, 0);
  const echelle = Math.max(2400, total(prod), total(charge));
  const barre = (titre: string, l: Seg[]) => (
    <div className="p2-bilan-rang">
      <div className="p2-bilan-etiq"><span>{titre}</span><Val v={`${kW(total(l))} kW`} /></div>
      <div className="p2-bilan-barre" role="img" aria-label={`${titre} : ${l.filter((x) => x.kw > 0.5).map((x) => `${x.nom} ${kW(x.kw)} kW`).join(", ") || "aucune"}`}>
        {l.filter((x) => x.kw > 0.5).map((x) => (
          <span key={x.nom} className={`p2-seg ${x.motif}`} style={{ width: `${(x.kw / echelle) * 100}%` }} title={`${x.nom} ${kW(x.kw)} kW`}>
            {(x.kw / echelle) > 0.07 && <><i>{x.nom}</i><b>{kW(x.kw)}</b></>}
          </span>
        ))}
      </div>
    </div>
  );
  return <div className="p2-bilan">{barre("PRODUCTION", prod)}{barre("CHARGE", charge)}<div className="p2-echelle"><span>0</span><span>{kW(echelle / 2)}</span><span>{kW(echelle)} kW</span></div></div>;
}

function Jauge({ pct }: { pct: number }) {
  const [a, b] = REGL.plages.batterie_pct;
  return (
    <div className="p2-jauge" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} aria-label="Charge de la batterie">
      <div className="p2-jauge-piste">
        <span className="p2-jauge-plage" style={{ left: `${a}%`, width: `${b! - a!}%` }} />
        <span className="p2-jauge-remplie" style={{ width: `${pct}%` }} />
        <span className="p2-jauge-marque" style={{ left: `${pct}%` }} />
      </div>
      <div className="p2-jauge-grad">{[0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((g) => <span key={g} style={{ left: `${g}%` }}>{g}</span>)}</div>
    </div>
  );
}

const ETAT_SRC = (e: Etat, dj: string) => (e.dj[dj] === "fermé" ? "FERMÉ" : "OUVERT");

export function VueEnsemble() {
  const { etat: e } = usePoste();
  const m = e.mes;
  const n = compteurs(e);
  const ilote = e.dj["52-R"] === "ouvert";
  const dernieres = e.historique.slice(-24);
  const alarmes = [...e.alarmes].reverse().slice(0, 5);
  const importe = m.reseau >= 0;
  const rows = (l: typeof e.alarmes) => l.map((a) => (
    <li key={a.id} className={a.etat === "NON ACQUITTÉE" ? "non-acq" : a.etat === "RETOUR À LA NORMALE" ? "retour" : ""}>
      <span className={a.etat === "NON ACQUITTÉE" ? "p2-clignote" : ""}><Pastille prio={a.prio} /></span>
      <span className="p2-mono">{a.heure}</span><span>{a.appareil}</span><span>{a.message}</span>
    </li>
  ));
  return (
    <>
      <div className="p2-mosaique">
        <Tuile titre="BILAN DE PUISSANCE" droite="kW" className="t-bilan"><Bilan e={e} /></Tuile>
        <Tuile titre="LIEN RÉSEAU" droite={ilote ? "SÉPARÉ" : "RACCORDÉ"} className="t-lien">
          <dl className="p2-liste-val">
            <div><dt>52-R</dt><dd><Val v={ilote ? "OUVERT" : "FERMÉ"} /></dd></div>
            <div><dt>P ÉCHANGÉE</dt><dd><Val v={ilote || !e.reseauPresent ? "0 kW" : `${kW(Math.abs(m.reseau))} kW ${importe ? "IMPORT" : "EXPORT"}`} /></dd></div>
            <div><dt>TENSION</dt><dd><Val v={`${(24.94 * e.v).toFixed(1).replace(".", ",")} kV`} /></dd></div>
            <div><dt>FRÉQUENCE</dt><dd><Val v={`${hz(e.f)} Hz`} /></dd></div>
          </dl>
        </Tuile>
        <Tuile titre="BATTERIE" droite="10-95 % PERMIS" className="t-bat">
          <div className="p2-bat-val"><Val v={`${Math.round(e.soc)} %`} className="grand" /></div>
          <Jauge pct={e.soc} />
          <dl className="p2-liste-val compact">
            <div><dt>PUISSANCE</dt><dd><Val v={`${kW(m.bat)} kW`} /></dd></div>
            <div><dt>AUTONOMIE EN ÎLOT</dt><dd><Val v={autonomie(e)} /></dd></div>
          </dl>
        </Tuile>
        <Tuile titre="SOURCES" droite="kW" className="t-src">
          <table className="p2-table compacte">
            <thead><tr><th>SOURCE</th><th>ÉTAT</th><th className="d">kW</th><th className="d">% NOM.</th></tr></thead>
            <tbody>
              {[{ id: "pv", nom: "PV", dj: "52-PV", kw: m.pv, nom_kw: 1200 }, { id: "hydro", nom: "HYDRO", dj: "52-H", kw: m.hydro, nom_kw: 600 }, { id: "diesel", nom: "DIESEL", dj: "52-G", kw: m.diesel, nom_kw: SOURCES[4]!.nominal_kW! }].map((s) => (
                <tr key={s.id}><th scope="row">{s.nom}</th><td>{s.id === "diesel" ? (e.diesel.marche ? "EN MARCHE" : e.diesel.ordre ? "DÉMARRAGE" : "À L'ARRÊT") : ETAT_SRC(e, s.dj)}</td><td className="d p2-mono"><Val v={kW(s.kw)} /></td><td className="d p2-mono"><Val v={`${Math.round((s.kw / s.nom_kw) * 100)}`} /></td></tr>
              ))}
            </tbody>
          </table>
        </Tuile>
        <Tuile titre="DÉPARTS" droite="kW" className="t-dep">
          <table className="p2-table compacte">
            <thead><tr><th>DÉPART</th><th>ÉTAT</th><th className="d">kW</th><th className="d">PRIO</th></tr></thead>
            <tbody>
              {DEPARTS.map((d) => (
                <tr key={d.id}><th scope="row">{d.id.toUpperCase()}</th><td>{ETAT_SRC(e, d.disjoncteur)}</td><td className="d p2-mono"><Val v={kW(m.departs[d.id] ?? 0)} /></td><td className="d p2-mono">{d.priorite}</td></tr>
              ))}
            </tbody>
          </table>
        </Tuile>
        <Tuile titre="ALARMES ACTIVES" droite={`${n.actives} ACTIVES · ${n.nonAcq} NON ACQUITTÉE${n.nonAcq > 1 ? "S" : ""}`} className="t-alm">
          {alarmes.length ? <ul className="p2-liste-alarmes">{rows(alarmes)}</ul> : <p className="p2-vide">AUCUNE ALARME ACTIVE.</p>}
        </Tuile>
        <Tuile titre="DERNIÈRES 2 HEURES" droite="PAS DE 5 MIN" className="t-courbes">
          <div className="p2-trois">
            <figure><figcaption>CHARGE kW</figcaption><Escalier donnees={dernieres} series={[{ cle: "charge", nom: "CHARGE", trait: "0" }]} domaine={[0, 2400]} unite="kW" margeDroite={20} /></figure>
            <figure><figcaption>PV kW</figcaption><Escalier donnees={dernieres} series={[{ cle: "pv", nom: "PV", trait: "0" }]} domaine={[0, 1200]} unite="kW" margeDroite={20} /></figure>
            <figure><figcaption>FRÉQUENCE Hz</figcaption><Escalier donnees={dernieres} series={[{ cle: "f", nom: "FRÉQUENCE", trait: "0" }]} domaine={[59.6, 60.4]} plage={REGL.plages.frequence_Hz as [number, number]} decimales={1} unite="Hz" margeDroite={20} /></figure>
          </div>
        </Tuile>
      </div>

      <div className="p2-mobile" aria-label="Vue réduite">
        <p className="p2-mobile-note">VUE RÉDUITE. L&apos;UNIFILAIRE ET LES TENDANCES SONT SUR LES TOUCHES 2 ET 4.</p>
        <dl className="p2-liste-val gros">
          <div><dt>ÉTAT</dt><dd><Val v={ilote ? "ÎLOTÉ" : "RACCORDÉ"} /></dd></div>
          <div><dt>CHARGE</dt><dd><Val v={`${kW(m.charge)} kW`} /></dd></div>
          <div><dt>PRODUCTION</dt><dd><Val v={`${kW(m.pv + m.hydro + m.diesel + Math.max(0, m.bat) + Math.max(0, m.reseau))} kW`} /></dd></div>
          <div><dt>BATTERIE</dt><dd><Val v={`${Math.round(e.soc)} % · ${kW(m.bat)} kW`} /></dd></div>
          <div><dt>FRÉQUENCE</dt><dd><Val v={`${hz(e.f)} Hz`} /></dd></div>
          <div><dt>AUTONOMIE</dt><dd><Val v={autonomie(e)} /></dd></div>
        </dl>
        <h2 className="p2-mobile-titre">ALARMES ACTIVES · <Link href="/modele-2/alarmes">TOUTES</Link></h2>
        {alarmes.length ? <ul className="p2-liste-alarmes">{rows(alarmes)}</ul> : <p className="p2-vide">AUCUNE ALARME ACTIVE.</p>}
      </div>
    </>
  );
}
