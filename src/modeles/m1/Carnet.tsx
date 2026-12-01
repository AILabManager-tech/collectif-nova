"use client";
import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent } from "react";
import donnees from "./donnees/m1-etoile.json";
import { CARNET } from "./contenu";
import { dateIlYa, heureFr, validerObservation } from "./logique";
import type { Champs, Erreurs } from "./logique";

const CLE = "nova-m1-carnet";

type Observation = Champs & { id: string; par?: string; exemple?: boolean };

const VIDE: Champs = { date: "", heure: "", vu: "", ciel: "", remarque: "" };

function aujourdhui(): string {
  return dateIlYa(0, new Date());
}

function exemples(): Observation[] {
  const maintenant = new Date();
  return donnees.carnetExemples.map((e, i) => ({
    id: `exemple-${i}`,
    date: dateIlYa(e.ilYaJours, maintenant),
    heure: e.heure,
    vu: e.vu,
    ciel: e.ciel,
    remarque: e.remarque,
    par: e.par,
    exemple: true,
  }));
}

function charger(): Observation[] {
  try {
    const brut = window.localStorage.getItem(CLE);
    if (brut === null) return exemples();
    const liste = JSON.parse(brut) as Observation[];
    return Array.isArray(liste) ? liste : [];
  } catch {
    return exemples();
  }
}

const dateLongue = (iso: string) => {
  const [a, m, j] = iso.split("-").map(Number) as [number, number, number];
  return new Intl.DateTimeFormat("fr-CA", { day: "numeric", month: "long", year: "numeric" }).format(new Date(a, m - 1, j));
};

export function Carnet() {
  const id = useId();
  const [liste, setListe] = useState<Observation[] | null>(null);
  const [champs, setChamps] = useState<Champs>(VIDE);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [annonce, setAnnonce] = useState("");
  const [max, setMax] = useState("");
  const aFocaliser = useRef<string | null>(null);
  const titre = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    setListe(charger());
    setMax(aujourdhui());
  }, []);

  useEffect(() => {
    if (liste === null) return;
    try {
      window.localStorage.setItem(CLE, JSON.stringify(liste));
    } catch {
      /* stockage plein ou refusé : le carnet reste en mémoire pour la visite */
    }
  }, [liste]);

  useEffect(() => {
    if (!aFocaliser.current) return;
    document.getElementById(aFocaliser.current)?.focus();
    aFocaliser.current = null;
  }, [liste]);

  const maj = (k: keyof Champs, v: string) => {
    setChamps((c) => ({ ...c, [k]: v }));
    if (erreurs[k]) setErreurs((e) => ({ ...e, [k]: undefined }));
  };

  const soumettre = (ev: FormEvent) => {
    ev.preventDefault();
    const e = validerObservation(champs, aujourdhui());
    setErreurs(e);
    const premiere = (Object.keys(e) as (keyof Champs)[])[0];
    if (premiere) {
      document.getElementById(`${id}-${premiere}`)?.focus();
      return;
    }
    const nouvelle: Observation = { ...champs, id: `obs-${Date.now()}` };
    aFocaliser.current = nouvelle.id;
    setListe((l) => [nouvelle, ...(l ?? [])]);
    setChamps(VIDE);
    setAnnonce("Observation inscrite.");
  };

  const retirer = (o: Observation) => {
    setListe((l) => (l ?? []).filter((x) => x.id !== o.id));
    setAnnonce("Observation retirée.");
    titre.current?.focus();
  };

  const trier = [...(liste ?? [])].sort((a, b) => (b.date + b.heure).localeCompare(a.date + a.heure));

  const champ = (k: keyof Champs, etiquette: string, controle: (p: object) => React.ReactNode) => (
    <div className="m1-champ">
      <label className="m1-etiquette" htmlFor={`${id}-${k}`}>{etiquette}</label>
      {controle({
        id: `${id}-${k}`,
        "aria-invalid": erreurs[k] ? true : undefined,
        "aria-describedby": erreurs[k] ? `${id}-${k}-e` : undefined,
      })}
      {erreurs[k] && <p className="m1-erreur" id={`${id}-${k}-e`}>{erreurs[k]}</p>}
    </div>
  );

  return (
    <section className="m1-chapitre m1-carnet" id="carnet" aria-labelledby={`${id}-titre`}>
      <h2 id={`${id}-titre`} tabIndex={-1} ref={titre}>{CARNET.titre}</h2>
      <p className="m1-carnet-texte">{CARNET.texte}</p>

      <form className="m1-formulaire" onSubmit={soumettre} noValidate>
        {champ("date", "Date", (p) => (
          <input type="date" max={max || undefined} value={champs.date} onChange={(e) => maj("date", e.target.value)} {...p} />
        ))}
        {champ("heure", "Heure", (p) => (
          <input type="time" value={champs.heure} onChange={(e) => maj("heure", e.target.value)} {...p} />
        ))}
        {champ("vu", "Ce que vous voyez", (p) => (
          <select value={champs.vu} onChange={(e) => maj("vu", e.target.value)} {...p}>
            <option value="">Choisir</option>
            {CARNET.vu.map((v) => <option key={v}>{v}</option>)}
          </select>
        ))}
        {champ("ciel", "Ciel", (p) => (
          <select value={champs.ciel} onChange={(e) => maj("ciel", e.target.value)} {...p}>
            <option value="">Choisir</option>
            {CARNET.ciel.map((v) => <option key={v}>{v}</option>)}
          </select>
        ))}
        <div className="m1-champ large">
          <label className="m1-etiquette" htmlFor={`${id}-remarque`}>
            Remarque <span className="m1-compte">{champs.remarque.length} / 200</span>
          </label>
          <input
            id={`${id}-remarque`}
            type="text"
            maxLength={200}
            value={champs.remarque}
            onChange={(e) => maj("remarque", e.target.value)}
          />
        </div>
        <p className="m1-action-ligne">
          <button type="submit" className="m1-lien">Inscrire au carnet</button>
        </p>
      </form>

      <p className="m1-sr" role="status" aria-live="polite">{annonce}</p>

      {liste === null ? null : trier.length === 0 ? (
        <p className="m1-vide">{CARNET.vide}</p>
      ) : (
        <ol className="m1-observations" aria-label="Observations, la plus récente en premier">
          {trier.map((o) => (
            <li key={o.id} id={o.id} tabIndex={-1}>
              <p className="m1-obs-ligne">
                {dateLongue(o.date)}, {heureFr(o.heure)} · {o.vu} · ciel {o.ciel}
                {o.exemple && <span className="m1-etiquette m1-exemple"> exemple</span>}
              </p>
              {(o.remarque || o.par) && (
                <p className="m1-obs-remarque">
                  {o.remarque && <em>{o.remarque}</em>}
                  {o.par && <span className="m1-par"> {o.par}</span>}
                </p>
              )}
              <button type="button" className="m1-lien" onClick={() => retirer(o)} aria-label={`Retirer l'observation du ${dateLongue(o.date)}, ${heureFr(o.heure)}`}>
                Retirer
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
