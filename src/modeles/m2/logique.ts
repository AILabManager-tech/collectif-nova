/**
 * Logique pure du Modèle 2 (Poste Nova) : réseau inventé, simulation, alarmes, interverrouillages.
 * Aucune dépendance au navigateur : tout est testé hors rendu.
 */
import D from "./donnees/m2-reseau.json";

export type Dj = "fermé" | "ouvert";
export type Prio = 1 | 2 | 3 | "D";
export type EtatAlarme = "NON ACQUITTÉE" | "ACQUITTÉE" | "RETOUR À LA NORMALE";

export type Alarme = {
  id: string;
  prio: Prio;
  heure: string;
  appareil: string;
  message: string;
  etat: EtatAlarme;
  actif: boolean;
};
export type Entree = { id: number; heure: string; type: "MANŒUVRE" | "ALARME" | "SYSTÈME"; evenement: string; operateur: string };
export type Echantillon = { t: number; charge: number; pv: number; hydro: number; bat: number; reseau: number; diesel: number; soc: number; f: number; v: number };
export type Mesures = {
  charge: number; pv: number; hydro: number; bat: number; reseau: number; diesel: number;
  deficit: number; ecretage: number; departs: Record<string, number>;
};
export type Commande = { disj: string; action: "OUVRIR" | "FERMER"; restant: number };
export type Etat = {
  t: number; // secondes simulées depuis le début (peut dépasser 86 400)
  ensoleillement: number;
  hydroKW: number;
  soc: number;
  dj: Record<string, Dj>;
  reseauPresent: boolean;
  diesel: { ordre: boolean; marche: boolean; attente: number };
  f: number;
  v: number;
  mes: Mesures;
  sync: { dF: number; dV: number; phi: number };
  tDeles: number;
  delestes: string[];
  alarmes: Alarme[];
  journal: Entree[];
  historique: Echantillon[];
  prochainEchantillon: number;
  noJournal: number;
  selection: string | null;
  commande: Commande | null;
  alarmesSel: string[];
};

export const OPERATEUR = D.operateurs.deGarde;
export const NOM_AFFICHE = "M. CÔTÉ";
export const REGL = D.reglages;
export const SOURCES = D.sources;
export const DEPARTS = D.departs;
export const ID_DEPARTS = DEPARTS.map((d) => d.disjoncteur);
const PV_NOM = 1200;
const BAT = SOURCES.find((s) => s.id === "batterie")!;
const BAT_KWH = BAT.energie_kWh!;
const BAT_KW = BAT.nominal_kW!;
const DIESEL = SOURCES.find((s) => s.id === "diesel")!;
const PAS_ECHANTILLON = 300;
/** Sous ce déficit (kW), l'écart est absorbé par l'inertie : la fréquence ne chute plus. */
const SEUIL_DEFICIT = 20;

export const arrondi = (n: number) => Math.round(n);
export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const p2 = (n: number) => String(n).padStart(2, "0");

export function heureTexte(t: number): string {
  const s = ((Math.floor(t) % 86400) + 86400) % 86400;
  return `${p2(Math.floor(s / 3600))}:${p2(Math.floor((s % 3600) / 60))}:${p2(s % 60)}`;
}
export const heureDuJour = (t: number) => (((t % 86400) + 86400) % 86400) / 3600;
export const profil = (h: number) => D.profilCharge[Math.floor(h) % 24]!;

const secondes = (hms: string) => {
  const [h = 0, m = 0, s = 0] = hms.split(":").map(Number);
  return h * 3600 + m * 60 + s;
};

/* ---------- Alarmes ---------- */

const A = D.alarmes;
const prioDe = (p: string | number): Prio => (p === "diagnostic" ? "D" : (p as 1 | 2 | 3));
export const PRIO_NOM: Record<string, string> = { "1": "P1", "2": "P2", "3": "P3", D: "DIAG" };

type Cond = { id: string; cle: keyof typeof A; appareil?: string; message?: string };

function conditions(e: Etat): Cond[] {
  const c: Cond[] = [];
  if (!e.reseauPresent) c.push({ id: "perteReseau", cle: "perteReseau" });
  if (e.dj["52-R"] === "ouvert") c.push({ id: "ilotage", cle: "ilotage" });
  for (const d of DEPARTS) {
    const ouvert = e.dj[d.disjoncteur] === "ouvert";
    if (ouvert && e.delestes.includes(d.id))
      c.push({ id: `sousFrequence:${d.id}`, cle: "sousFrequence", message: A.sousFrequence.message.replace("{depart}", d.nom) });
    else if (ouvert)
      c.push({ id: `departOuvert:${d.id}`, cle: "departOuvert", appareil: d.disjoncteur });
  }
  if (e.soc <= 10.05) c.push({ id: "batterieLimite", cle: "batterieLimite" });
  if (e.soc < 20) c.push({ id: "batterieBasse", cle: "batterieBasse" });
  if (e.diesel.marche) c.push({ id: "dieselMarche", cle: "dieselMarche" });
  if (e.mes.ecretage > 1) c.push({ id: "ecretage", cle: "ecretage" });
  c.push({ id: "donneeFigee", cle: "donneeFigee" });
  return c;
}

function ajouterJournal(e: Etat, type: Entree["type"], evenement: string, operateur = ""): void {
  e.noJournal += 1;
  e.journal = [{ id: e.noJournal, heure: heureTexte(e.t), type, evenement, operateur }, ...e.journal];
}

function majAlarmes(e: Etat): void {
  const conds = conditions(e);
  const ids = new Set(conds.map((c) => c.id));
  let liste = e.alarmes.map((a) => ({ ...a }));
  for (const c of conds) {
    const modele = A[c.cle];
    const existante = liste.find((a) => a.id === c.id);
    if (!existante) {
      const a: Alarme = {
        id: c.id,
        prio: prioDe(modele.prio),
        heure: heureTexte(e.t),
        appareil: (c.appareil ?? modele.appareil).replace("{disjoncteur}", c.appareil ?? ""),
        message: c.message ?? modele.message,
        etat: "NON ACQUITTÉE",
        actif: true,
      };
      liste = [a, ...liste];
      ajouterJournal(e, "ALARME", `${a.appareil} : ${a.message}`);
    } else if (!existante.actif) {
      existante.actif = true;
      existante.etat = "NON ACQUITTÉE";
      existante.heure = heureTexte(e.t);
      ajouterJournal(e, "ALARME", `${existante.appareil} : ${existante.message}`);
    }
  }
  const restantes: Alarme[] = [];
  for (const a of liste) {
    if (ids.has(a.id) || !a.actif) {
      restantes.push(a);
      continue;
    }
    a.actif = false;
    if (a.etat === "ACQUITTÉE") continue; // acquittée puis revenue à la normale : elle disparaît
    a.etat = "RETOUR À LA NORMALE";
    ajouterJournal(e, "ALARME", `RETOUR À LA NORMALE : ${a.message}`);
    restantes.push(a);
  }
  e.alarmes = restantes;
  e.alarmesSel = e.alarmesSel.filter((id) => restantes.some((a) => a.id === id));
}

export function acquitter(e: Etat, ids: string[]): Etat {
  const s = copie(e);
  for (const id of ids) {
    const a = s.alarmes.find((x) => x.id === id);
    if (!a) continue;
    if (a.etat === "NON ACQUITTÉE") {
      a.etat = "ACQUITTÉE";
      ajouterJournal(s, "ALARME", `${a.appareil} : ${a.message}, ACQUITTÉE`, OPERATEUR);
    } else if (a.etat === "RETOUR À LA NORMALE") {
      s.alarmes = s.alarmes.filter((x) => x.id !== id);
      ajouterJournal(s, "ALARME", `${a.appareil} : ${a.message}, RETOUR À LA NORMALE ACQUITTÉ`, OPERATEUR);
    }
  }
  s.alarmesSel = s.alarmesSel.filter((id) => s.alarmes.some((a) => a.id === id));
  return s;
}

const ordrePrio = (p: Prio) => (p === "D" ? 4 : p);

/** L'alarme non acquittée la plus prioritaire (puis la plus récente). */
export function alarmeMajeure(e: Etat): Alarme | null {
  const l = e.alarmes.filter((a) => a.etat === "NON ACQUITTÉE");
  if (!l.length) return null;
  return [...l].sort((a, b) => ordrePrio(a.prio) - ordrePrio(b.prio) || (b.heure > a.heure ? 1 : -1))[0]!;
}

export function compteurs(e: Etat) {
  const n = { p1: 0, p2: 0, p3: 0, actives: 0, nonAcq: 0 };
  for (const a of e.alarmes) {
    if (a.etat === "RETOUR À LA NORMALE") continue;
    n.actives += 1;
    if (a.etat === "NON ACQUITTÉE") {
      n.nonAcq += 1;
      if (a.prio === 1) n.p1 += 1;
      else if (a.prio === 2) n.p2 += 1;
      else if (a.prio === 3) n.p3 += 1;
    }
  }
  return n;
}

/* ---------- État initial ---------- */

function copie(e: Etat): Etat {
  return {
    ...e,
    dj: { ...e.dj },
    diesel: { ...e.diesel },
    mes: { ...e.mes, departs: { ...e.mes.departs } },
    sync: { ...e.sync },
    delestes: [...e.delestes],
    alarmes: e.alarmes.map((a) => ({ ...a })),
    alarmesSel: [...e.alarmesSel],
    commande: e.commande ? { ...e.commande } : null,
  };
}

function historiqueInitial(t0: number): Echantillon[] {
  const sortie: Echantillon[] = [];
  const n = (24 * 3600) / PAS_ECHANTILLON;
  for (let k = n; k >= 1; k--) {
    const t = t0 - k * PAS_ECHANTILLON;
    const h = heureDuJour(t);
    const charge = DEPARTS.reduce((s, d) => s + d.pointe_kW * profil(h), 0);
    const pv = PV_NOM * Math.max(0, Math.sin((Math.PI * (h - 6)) / 12)) * 0.8;
    const hydro = D.etatInitial.hydro_kW;
    sortie.push({
      t, charge, pv, hydro, bat: 0, reseau: charge - pv - hydro, diesel: 0, soc: D.etatInitial.batterie_pct,
      f: 60 + 0.012 * Math.sin(k / 6), v: 1 - (0.02 * charge) / 2100 + (0.01 * pv) / PV_NOM,
    });
  }
  return sortie;
}

export function etatInitial(): Etat {
  const i = D.etatInitial;
  const t0 = secondes(i.heure);
  const dj = Object.fromEntries(Object.entries(i.disjoncteurs).map(([k, v]) => [k, v as Dj])) as Record<string, Dj>;
  const e: Etat = {
    t: t0, ensoleillement: i.ensoleillement_pct, hydroKW: i.hydro_kW, soc: i.batterie_pct, dj,
    reseauPresent: true, diesel: { ordre: false, marche: false, attente: 0 }, f: 60, v: 1,
    mes: { charge: 0, pv: 0, hydro: 0, bat: 0, reseau: 0, diesel: 0, deficit: 0, ecretage: 0, departs: {} },
    sync: { dF: 0, dV: 0, phi: 0 }, tDeles: 0, delestes: [],
    alarmes: [], journal: [], historique: historiqueInitial(t0), prochainEchantillon: Math.ceil(t0 / PAS_ECHANTILLON) * PAS_ECHANTILLON,
    noJournal: 0, selection: null, commande: null, alarmesSel: [],
  };
  // alarmes et journal d'exemple
  for (const a of D.alarmesInitiales) {
    const m = A[a.cle as keyof typeof A];
    e.alarmes.push({ id: a.cle, prio: prioDe(m.prio), heure: a.heure, appareil: m.appareil, message: m.message, etat: a.etat as EtatAlarme, actif: true });
  }
  const initiales = [...D.journalInitial].sort((a, b) => (a.heure < b.heure ? 1 : -1));
  e.journal = initiales.map((j, k) => ({ id: -k - 1, heure: j.heure, type: j.type as Entree["type"], evenement: j.evenement, operateur: j.operateur }));
  return pas(e, 0, false);
}

export function reinitialiser(courant: Etat): Etat {
  const e = etatInitial();
  e.selection = courant.selection;
  return e;
}

/* ---------- Simulation ---------- */

const chargeDepart = (e: Etat, d: (typeof DEPARTS)[number]) =>
  e.dj[d.disjoncteur] === "fermé" ? d.pointe_kW * profil(heureDuJour(e.t)) : 0;

function delester(e: Etat): void {
  const fermes = (prio: number) =>
    DEPARTS.filter((d) => d.priorite === prio && e.dj[d.disjoncteur] === "fermé")
      .sort((a, b) => chargeDepart(e, b) - chargeDepart(e, a));
  let cible = fermes(3)[0];
  if (!cible && e.f < REGL.delestage[1]!.seuil_Hz) cible = fermes(2)[0];
  if (!cible) return; // la priorité 1 n'est jamais délestée
  e.dj[cible.disjoncteur] = "ouvert";
  e.delestes.push(cible.id);
  ajouterJournal(e, "SYSTÈME", `${cible.disjoncteur} OUVERT PAR DÉLESTAGE (${e.f.toFixed(2).replace(".", ",")} Hz)`);
}

/** Un pas de simulation de `dt` secondes simulées (≤ 1 s conseillé). Fonction pure. */
export function pas(entree: Etat, dt: number, avancerTemps = true): Etat {
  const e = copie(entree);
  const h = heureDuJour(e.t);

  // diesel : démarrage temporisé
  if (e.diesel.ordre && !e.diesel.marche) {
    e.diesel.attente += dt;
    if (e.diesel.attente >= DIESEL.delaiDemarrage_s!) {
      e.diesel.marche = true;
      ajouterJournal(e, "SYSTÈME", "DIESEL : GROUPE EN MARCHE");
      if (e.dj["52-R"] === "ouvert" && e.dj["52-G"] === "ouvert") {
        e.dj["52-G"] = "fermé";
        ajouterJournal(e, "SYSTÈME", "52-G FERMÉ AUTOMATIQUEMENT (ÎLOT)");
      }
    }
  }

  // délestage (selon la fréquence du pas précédent)
  const ilote = e.dj["52-R"] === "ouvert";
  // le relais compte tant que la fréquence est basse ET qu'elle continue de tomber (déficit réel)
  if (ilote && e.f < REGL.delestage[0]!.seuil_Hz && e.mes.deficit > SEUIL_DEFICIT) {
    e.tDeles += dt;
    if (e.tDeles >= REGL.delestage[0]!.temporisation_s) {
      delester(e);
      e.tDeles = 0;
    }
  } else e.tDeles = 0;

  // 1. charge
  const departs: Record<string, number> = {};
  let charge = 0;
  for (const d of DEPARTS) {
    departs[d.id] = chargeDepart(e, d);
    charge += departs[d.id]!;
  }
  // 2 et 3. sources variables
  const pvDispo = e.dj["52-PV"] === "fermé" ? PV_NOM * Math.max(0, Math.sin((Math.PI * (h - 6)) / 12)) * (e.ensoleillement / 100) : 0;
  const hydro = e.dj["52-H"] === "fermé" ? e.hydroKW : 0;
  const dieselDispo = e.diesel.marche && e.dj["52-G"] === "fermé" ? DIESEL.nominal_kW! : 0;

  let pv = pvDispo, bat = 0, diesel = 0, reseau = 0, deficit = 0, ecretage = 0;
  const batDispo = e.dj["52-B"] === "fermé";

  if (!ilote) {
    // 4. raccordé
    diesel = dieselDispo > 0 ? 400 : 0;
    reseau = charge - pv - hydro - diesel;
    e.f = 60;
    e.tDeles = 0;
  } else {
    // 5. îloté
    diesel = Math.min(dieselDispo, Math.max(0, charge - pvDispo - hydro));
    const besoin = charge - pvDispo - hydro - diesel;
    if (batDispo) {
      bat = clamp(besoin, -BAT_KW, BAT_KW);
      const eMin = ((e.soc - BAT.chargeMin_pct!) / 100) * BAT_KWH * 3600;
      const eMax = ((BAT.chargeMax_pct! - e.soc) / 100) * BAT_KWH * 3600;
      if (dt > 0) bat = clamp(bat, -eMax / dt, eMin / dt);
      if (e.soc <= BAT.chargeMin_pct! && bat > 0) bat = 0;
      if (e.soc >= BAT.chargeMax_pct! && bat < 0) bat = 0;
    }
    const reste = besoin - bat;
    if (reste < 0) {
      ecretage = Math.min(-reste, pvDispo);
      pv = pvDispo - ecretage;
    } else deficit = reste;
    if (deficit > 0 && !e.diesel.ordre && !e.diesel.marche) {
      e.diesel.ordre = true;
      e.diesel.attente = 0;
      ajouterJournal(e, "SYSTÈME", "DIESEL : DÉMARRAGE AUTOMATIQUE (DÉFICIT DE PUISSANCE)");
    }
    const cible = 60 - (BAT.statisme_Hz! * bat) / 1000;
    if (deficit > SEUIL_DEFICIT) e.f = Math.max(55, e.f - 0.05 * (deficit / 100) * dt);
    else if (e.f < cible) e.f = Math.min(cible, e.f + 0.1 * dt);
    else e.f = Math.max(cible, e.f - 0.1 * dt);
  }

  // 6. charge de la batterie
  e.soc = clamp(e.soc - (bat * dt) / 3600 / BAT_KWH * 100, 0, 100);

  // tension
  e.v = 1 - (0.02 * charge) / 2100 + (0.01 * pv) / PV_NOM;

  // 7. synchronisme
  if (ilote && e.reseauPresent) {
    const dF = Math.abs(e.f - 60);
    // glissement ralenti d'un facteur 10 pour rester manœuvrable à la main
    e.sync = { dF, dV: Math.abs(e.v - 1) * 100, phi: (e.sync.phi + 36 * dF * dt) % 360 };
  } else e.sync = { dF: 0, dV: 0, phi: 0 };

  e.mes = { charge, pv, hydro, bat, reseau, diesel, deficit, ecretage, departs };
  if (avancerTemps) e.t += dt;

  // échantillon pour les tendances
  if (avancerTemps && e.t >= e.prochainEchantillon) {
    e.historique = [...e.historique, { t: e.t, charge, pv, hydro, bat, reseau, diesel, soc: e.soc, f: e.f, v: e.v }].slice(-600);
    e.prochainEchantillon = (Math.floor(e.t / PAS_ECHANTILLON) + 1) * PAS_ECHANTILLON;
  }
  majAlarmes(e);
  return e;
}

/** Avance de `dtTotal` secondes simulées par pas d'au plus 1 s. */
export function avance(e: Etat, dtTotal: number): Etat {
  let s = e;
  let reste = dtTotal;
  while (reste > 1e-9) {
    const d = Math.min(1, reste);
    s = pas(s, d);
    reste -= d;
  }
  return s;
}

/* ---------- Autonomie, énergie ---------- */

export function autonomie(e: Etat): string {
  if (e.dj["52-B"] === "ouvert") return "SANS OBJET";
  const besoin = e.mes.charge - e.mes.pv - e.mes.hydro - e.mes.diesel;
  if (besoin <= 0) return "SANS OBJET";
  const kWh = Math.max(0, ((e.soc - BAT.chargeMin_pct!) / 100) * BAT_KWH);
  const hrs = kWh / besoin;
  if (hrs > 24) return "> 24 h";
  const m = Math.floor(hrs * 60 + 1e-6);
  return `${Math.floor(m / 60)} h ${p2(m % 60)}`;
}

/* ---------- Synchronisme et interverrouillages ---------- */

export const phiCirculaire = (phi: number) => Math.min(phi, 360 - phi);
export function dansFenetre(s: Etat["sync"]): boolean {
  const w = REGL.synchronisme;
  return s.dF < w.deltaF_Hz && s.dV < w.deltaV_pct && phiCirculaire(s.phi) < w.deltaPhi_deg;
}

export function refusManoeuvre(e: Etat, disj: string, action: "OUVRIR" | "FERMER"): string | null {
  const ilote = e.dj["52-R"] === "ouvert";
  if (disj === "52-R" && action === "FERMER") {
    if (!e.reseauPresent) return "FERMETURE REFUSÉE : RÉSEAU ABSENT";
    if (!dansFenetre(e.sync)) return "FERMETURE REFUSÉE : HORS SYNCHRONISME (25)";
  }
  if (disj === "52-B" && action === "OUVRIR" && ilote) return "OUVERTURE REFUSÉE : LA BATTERIE FORME LE RÉSEAU EN ÎLOT";
  if (disj === "52-G" && action === "FERMER" && !e.diesel.marche) return "FERMETURE REFUSÉE : GROUPE À L'ARRÊT";
  if (action === "FERMER" && ID_DEPARTS.includes(disj) && ilote && e.f < REGL.refermetureDepart_Hz)
    return "FERMETURE REFUSÉE : FRÉQUENCE BASSE";
  return null;
}

/* ---------- Commandes ---------- */

export const etatDisj = (e: Etat, disj: string): Dj => e.dj[disj] ?? "ouvert";

export function selectionner(e: Etat, disj: string | null): Etat {
  return { ...copie(e), selection: disj, commande: e.commande && e.commande.disj === disj ? e.commande : null };
}

export function armer(e: Etat): { etat: Etat; refus: string | null } {
  if (!e.selection) return { etat: e, refus: null };
  const action = etatDisj(e, e.selection) === "fermé" ? "OUVRIR" : "FERMER";
  const refus = refusManoeuvre(e, e.selection, action);
  if (refus) return { etat: e, refus };
  const s = copie(e);
  s.commande = { disj: e.selection, action, restant: REGL.delaiCommande_s };
  return { etat: s, refus: null };
}

export function annuler(e: Etat, delai = false): Etat {
  if (!e.commande) return e;
  const s = copie(e);
  s.commande = null;
  ajouterJournal(s, "MANŒUVRE", delai ? "COMMANDE ANNULÉE (DÉLAI DÉPASSÉ)" : "COMMANDE ANNULÉE PAR L'OPÉRATEUR", OPERATEUR);
  return s;
}

export function executer(e: Etat): { etat: Etat; refus: string | null } {
  const c = e.commande;
  if (!c) return { etat: e, refus: null };
  // à l'exécution, le relais de synchronisation tient la phase : on revérifie ΔF et ΔV seulement
  let refus = refusManoeuvre(e, c.disj, c.action);
  if (refus && c.disj === "52-R" && c.action === "FERMER" && e.reseauPresent) {
    const w = REGL.synchronisme;
    if (e.sync.dF < w.deltaF_Hz && e.sync.dV < w.deltaV_pct) refus = null;
  }
  if (refus) return { etat: annulerSansTrace(e), refus };
  const s = copie(e);
  s.commande = null;
  s.dj[c.disj] = c.action === "OUVRIR" ? "ouvert" : "fermé";
  if (c.disj === "52-R") s.sync = { dF: 0, dV: 0, phi: 0 };
  if (c.action === "FERMER") s.delestes = s.delestes.filter((id) => DEPARTS.find((d) => d.id === id)?.disjoncteur !== c.disj);
  ajouterJournal(s, "MANŒUVRE", `${c.disj} ${c.action === "OUVRIR" ? "OUVERT" : "FERMÉ"} SUR COMMANDE`, OPERATEUR);
  return { etat: pas(s, 0, false), refus: null };
}

function annulerSansTrace(e: Etat): Etat {
  const s = copie(e);
  s.commande = null;
  return s;
}

/** Décompte de la commande armée, en secondes réelles. */
export function decompte(e: Etat, dtReel: number): Etat {
  if (!e.commande) return e;
  const restant = e.commande.restant - dtReel;
  if (restant <= 0) return annuler(e, true);
  const s = copie(e);
  s.commande!.restant = restant;
  return s;
}

/* ---------- Réglages de simulation ---------- */

export function reglerSimulation(e: Etat, r: Partial<{ ensoleillement: number; hydroKW: number; heure: number }>): Etat {
  const s = copie(e);
  if (r.ensoleillement !== undefined) s.ensoleillement = clamp(Math.round(r.ensoleillement), 0, 100);
  if (r.hydroKW !== undefined) s.hydroKW = clamp(Math.round(r.hydroKW), 0, 600);
  if (r.heure !== undefined) {
    const h = clamp(Math.round(r.heure), 0, 23);
    const jour = Math.floor(s.t / 86400);
    s.t = jour * 86400 + h * 3600;
    s.prochainEchantillon = (Math.floor(s.t / PAS_ECHANTILLON) + 1) * PAS_ECHANTILLON;
  }
  return pas(s, 0, false);
}

export function panneReseau(e: Etat): Etat {
  const s = copie(e);
  if (s.reseauPresent) {
    s.reseauPresent = false;
    if (s.dj["52-R"] === "fermé") {
      s.dj["52-R"] = "ouvert";
      s.sync = { dF: 0, dV: 0, phi: 0 };
      ajouterJournal(s, "SYSTÈME", "52-R OUVERT PAR PROTECTION (PERTE DU RÉSEAU)");
    }
  } else {
    s.reseauPresent = true;
    ajouterJournal(s, "SYSTÈME", "RÉSEAU PRINCIPAL RÉTABLI");
  }
  return pas(s, 0, false);
}

export function basculerDiesel(e: Etat): Etat {
  const s = copie(e);
  if (s.diesel.ordre || s.diesel.marche) {
    s.diesel = { ordre: false, marche: false, attente: 0 };
    ajouterJournal(s, "SYSTÈME", "DIESEL : ARRÊT SUR COMMANDE", OPERATEUR);
  } else {
    s.diesel = { ordre: true, marche: false, attente: 0 };
    ajouterJournal(s, "SYSTÈME", "DIESEL : DÉMARRAGE SUR COMMANDE", OPERATEUR);
  }
  return pas(s, 0, false);
}

/* ---------- Flux pour l'unifilaire ---------- */

export function barreSousTension(e: Etat): boolean {
  return (
    (e.dj["52-R"] === "fermé" && e.reseauPresent) ||
    e.dj["52-B"] === "fermé" ||
    (e.dj["52-G"] === "fermé" && e.diesel.marche) ||
    e.dj["52-H"] === "fermé"
  );
}

export function sourceVive(e: Etat, id: string): boolean {
  if (id === "reseau") return e.reseauPresent;
  if (id === "pv") return e.mes.pv > 0 || (e.ensoleillement > 0 && heureDuJour(e.t) > 6 && heureDuJour(e.t) < 18);
  if (id === "diesel") return e.diesel.marche;
  return true;
}

export function puissanceDe(e: Etat, id: string): number {
  const m = e.mes;
  switch (id) {
    case "reseau": return m.reseau;
    case "pv": return m.pv;
    case "hydro": return m.hydro;
    case "batterie": return m.bat;
    case "diesel": return m.diesel;
    default: return m.departs[id] ?? 0;
  }
}

/* ---------- Export CSV ---------- */

export function journalCsv(j: Entree[]): string {
  const q = (s: string) => `"${s.replaceAll('"', '""')}"`;
  return "﻿" + ["HEURE,TYPE,ÉVÉNEMENT,OPÉRATEUR", ...j.map((x) => [x.heure, x.type, q(x.evenement), q(x.operateur)].join(","))].join("\r\n") + "\r\n";
}
