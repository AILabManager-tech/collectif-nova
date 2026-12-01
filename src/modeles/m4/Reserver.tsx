"use client";
import { useEffect, useId, useRef, useState } from "react";
import { OPTIONS, PRIX, devis, dollars, recapitulatif, valider, type Erreurs } from "./logique";

const CLE = "nova-m4-reservation";
const ROLES = ["Bricoleur", "Enseignant", "Autre"] as const;

type Brouillon = { nom: string; courriel: string; telephone: string; role: string; quantite: string; options: string[] };
const VIDE: Brouillon = { nom: "", courriel: "", telephone: "", role: "Bricoleur", quantite: "1", options: [] };

function lire(): Brouillon {
  try {
    const o = JSON.parse(localStorage.getItem(CLE) ?? "null") as Partial<Brouillon> | null;
    if (!o || typeof o !== "object") return VIDE;
    return {
      nom: typeof o.nom === "string" ? o.nom : "",
      courriel: typeof o.courriel === "string" ? o.courriel : "",
      telephone: typeof o.telephone === "string" ? o.telephone : "",
      role: ROLES.includes(o.role as (typeof ROLES)[number]) ? (o.role as string) : "Bricoleur",
      quantite: typeof o.quantite === "string" ? o.quantite : "1",
      options: Array.isArray(o.options) ? o.options.filter((x) => OPTIONS.some((p) => p.id === x)) : [],
    };
  } catch {
    return VIDE;
  }
}

/** Configurateur de la trousse (à gauche) et formulaire de réservation (à droite). Rien n'est envoyé : tout reste local. */
export function Reserver({ photo }: { photo?: React.ReactNode }) {
  const [v, setV] = useState<Brouillon>(VIDE);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [envoye, setEnvoye] = useState(false);
  const [etat, setEtat] = useState("");
  const [pret, setPret] = useState(false);
  const idBase = useId();
  const refs = { nom: useRef<HTMLInputElement>(null), courriel: useRef<HTMLInputElement>(null), quantite: useRef<HTMLInputElement>(null) };

  useEffect(() => { setV(lire()); setPret(true); }, []);
  useEffect(() => {
    if (!pret) return;
    try { localStorage.setItem(CLE, JSON.stringify(v)); } catch { /* navigation privée : on continue sans mémoire */ }
  }, [v, pret]);

  const quantite = Number(v.quantite.trim() === "" ? NaN : v.quantite);
  const d = devis(Number.isFinite(quantite) ? quantite : 0, v.options);
  const maj = (p: Partial<Brouillon>) => setV((x) => ({ ...x, ...p }));

  const soumettre = (e: React.FormEvent) => {
    e.preventDefault();
    const err = valider({ nom: v.nom, courriel: v.courriel, quantite });
    setErreurs(err);
    const ordre = (["nom", "courriel", "quantite"] as const).filter((k) => err[k]);
    if (ordre.length) {
      setEtat(ordre.length === 1 ? "1 champ à corriger." : `${ordre.length} champs à corriger.`);
      refs[ordre[0]!].current?.focus();
      return;
    }
    setEtat("");
    setEnvoye(true);
  };

  const idq = `${idBase}-q`, idn = `${idBase}-n`, idc = `${idBase}-c`, idt = `${idBase}-t`, idr = `${idBase}-r`;
  const aErr = (k: keyof Erreurs) => (erreurs[k] ? { "aria-invalid": true, "aria-describedby": `${idBase}-e-${k}` } : {});
  const err = (k: keyof Erreurs) =>
    erreurs[k] ? <p className="field__error" id={`${idBase}-e-${k}`}>{erreurs[k]}</p> : null;

  return (
    <div className="grid m4-reserver">
      <div className="span-6 m4-config">
        <div className="field">
          <label htmlFor={idq}>Quantité (1 à {PRIX.quantiteMax})</label>
          <input
            id={idq}
            ref={refs.quantite}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={v.quantite}
            onChange={(e) => { maj({ quantite: e.target.value }); if (erreurs.quantite) setErreurs((x) => ({ ...x, quantite: undefined })); }}
            {...aErr("quantite")}
          />
          {err("quantite")}
          <p className="m4-prix">Trousse Nova-µ de 43 pièces : <span className="m4-cote">{PRIX.trousse}&nbsp;$</span> l&apos;unité, options en plus.</p>
        </div>
        <fieldset className="m4-options">
          <legend>Options</legend>
          {OPTIONS.map((o) => (
            <label key={o.id} className="m4-option">
              <span className="m4-option__texte">
                <span>{o.nom}, <span className="m4-cote">{o.prix}&nbsp;$</span></span>
                <small>{o.detail}</small>
              </span>
              <input
                type="checkbox"
                checked={v.options.includes(o.id)}
                onChange={(e) => maj({ options: e.target.checked ? [...v.options, o.id] : v.options.filter((x) => x !== o.id) })}
              />
            </label>
          ))}
        </fieldset>
        <div className="m4-total" aria-live="polite">
          {d.remise && <p>Rabais de classe de {PRIX.rabaisClasse.pourcent}&nbsp;% : <span className="m4-cote">&minus;&nbsp;{d.rabais}&nbsp;$</span></p>}
          <p className="m4-total__ligne">Total : <span className="m4-cote">{Number.isFinite(quantite) ? dollars(d.total) : "0 $"}</span> avant taxes</p>
        </div>
      </div>

      <div className="span-6 start-7 m4-reponse">
        {envoye ? (
          <div className="m4-recu" role="status">
            <p className="m4-recu__titre">{recapitulatif(v.nom, d.quantite, v.options)}</p>
            <p>Ceci est un site d&apos;essai : rien n&apos;a été envoyé ni enregistré ailleurs que dans votre navigateur.</p>
            <div className="btn-row">
              <button className="btn btn--secondary" type="button" onClick={() => { setEnvoye(false); setEtat(""); }}>
                Modifier la réservation
              </button>
            </div>
          </div>
        ) : (
          <form className="m4-form" onSubmit={soumettre} noValidate aria-label="Réservation d'une trousse">
            <div className="field">
              <label htmlFor={idn}>Nom</label>
              <input id={idn} ref={refs.nom} type="text" autoComplete="name" value={v.nom} onChange={(e) => maj({ nom: e.target.value })} {...aErr("nom")} />
              {err("nom")}
            </div>
            <div className="field">
              <label htmlFor={idc}>Courriel</label>
              <input id={idc} ref={refs.courriel} type="email" autoComplete="email" inputMode="email" value={v.courriel} onChange={(e) => maj({ courriel: e.target.value })} {...aErr("courriel")} />
              {err("courriel")}
            </div>
            <div className="field">
              <label htmlFor={idt}>Téléphone (facultatif)</label>
              <input id={idt} type="tel" autoComplete="tel" value={v.telephone} onChange={(e) => maj({ telephone: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor={idr}>Vous êtes</label>
              <select id={idr} value={v.role} onChange={(e) => maj({ role: e.target.value })}>
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="btn-row">
              <button className="btn btn--primary" type="submit">Réserver une trousse</button>
            </div>
            <p className="form__status" role="status">{etat}</p>
          </form>
        )}
      </div>
      {photo && <div className="span-6 start-7 m4-r-photo">{photo}</div>}
    </div>
  );
}
