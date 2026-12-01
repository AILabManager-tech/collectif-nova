"use client";
import { useEffect, useRef, useState } from "react";
import {
  ETAPES, NOMENCLATURE, TOTAL_GESTES, cle, etapeTerminee, gestesFaits, lireCases, minutesRestantes, premiereEtapeOuverte,
  type Cases,
} from "./logique";

const CLE = "nova-m4-guide";
const BASE = "/modele-4";

/** Guide d'assemblage : 24 gestes à cocher, mémorisés dans le navigateur. */
export function Guide() {
  const [cases, setCases] = useState<Cases>({});
  const [pret, setPret] = useState(false);
  const [confirme, setConfirme] = useState(false);
  const annuler = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try { setCases(lireCases(localStorage.getItem(CLE))); } catch { /* pas de mémoire : on part de zéro */ }
    setPret(true);
  }, []);
  useEffect(() => {
    if (!pret) return;
    try { localStorage.setItem(CLE, JSON.stringify(cases)); } catch { /* navigation privée */ }
  }, [cases, pret]);
  useEffect(() => { if (confirme) annuler.current?.focus(); }, [confirme]);

  const faits = gestesFaits(cases);
  const minutes = minutesRestantes(cases);
  const courante = premiereEtapeOuverte(cases);
  const fini = faits === TOTAL_GESTES;

  const aller = (n: number) => {
    const h = document.getElementById(`etape-${n}`);
    h?.scrollIntoView({ block: "start" });
    h?.focus({ preventScroll: true });
  };

  return (
    <div className="m4-guide">
      <div className="m4-avance" role="group" aria-label="Avancement du montage">
        <p className="m4-avance__texte" aria-live="polite">
          <span className="m4-cote">{faits}</span> {faits > 1 ? "gestes" : "geste"} sur <span className="m4-cote">{TOTAL_GESTES}</span> · reste environ <span className="m4-cote">{minutes}</span> min
        </p>
        <div className="m4-avance__piste" role="progressbar" aria-valuemin={0} aria-valuemax={TOTAL_GESTES} aria-valuenow={faits} aria-label="Gestes accomplis">
          <span style={{ width: `${(faits / TOTAL_GESTES) * 100}%` }} />
        </div>
      </div>

      {fini && (
        <p className="m4-fin" role="status">Votre détecteur compte. Bienvenue parmi ceux qui mesurent le ciel depuis leur table.</p>
      )}

      <ol className="m4-pas">
        {ETAPES.map((e) => {
          const piecesEtape = NOMENCLATURE.filter((p) => p.etape === e.n);
          const finie = etapeTerminee(cases, e.n);
          return (
            <li key={e.n} className={`m4-pas__etape${finie ? " is-finie" : ""}${courante === e.n && !fini ? " is-courante" : ""}`}>
              <div className="grid m4-pas__grille">
                <div className="span-7">
                  <h2 id={`etape-${e.n}`} tabIndex={-1} className="m4-pas__titre">
                    <span className="m4-num">{e.n}</span> {e.titre}
                  </h2>
                  <p className="m4-pas__duree"><span className="m4-cote">{e.minutes} min</span>{finie ? " · étape terminée" : ""}</p>
                  <ul className="m4-gestes">
                    {e.gestes.map((g, i) => {
                      const k = cle(e.n, i);
                      return (
                        <li key={k}>
                          <label className="m4-geste">
                            <input
                              type="checkbox"
                              checked={!!cases[k]}
                              onChange={(ev) => setCases((c) => {
                                const n = { ...c };
                                if (ev.target.checked) n[k] = true; else delete n[k];
                                return n;
                              })}
                            />
                            <span>{g}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                  {e.n < ETAPES.length && (
                    <div className="btn-row m4-action">
                      <button className="btn btn--secondary" type="button" onClick={() => aller(e.n + 1)}>
                        Passer à l&apos;étape suivante
                      </button>
                    </div>
                  )}
                </div>
                <div className="span-5 start-8 m4-pas__cote">
                  <div className="m4-pieces">
                    <h3>Pièces de l&apos;étape</h3>
                    <ul>
                      {piecesEtape.map((p, i) => (
                        <li key={`${p.piece}-${i}`}>
                          {p.rep !== "-" ? (
                            <a className="link" href={`${BASE}/nomenclature?q=${encodeURIComponent(p.rep.split(",")[0]!.trim())}`}>
                              <span className="m4-cote">{p.rep}</span>
                            </a>
                          ) : (
                            <span className="m4-cote m4-cote--sourd">sans repère</span>
                          )}
                          <span>{p.qte > 1 ? `${p.qte} × ` : ""}{p.piece}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <aside className="m4-erreur" aria-label="Erreur fréquente">
                    <p className="m4-erreur__titre">Erreur fréquente</p>
                    <p>{e.erreur}</p>
                  </aside>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="m4-remise">
        {confirme ? (
          <div className="m4-confirme" role="alertdialog" aria-labelledby="m4-confirme-t">
            <p id="m4-confirme-t">Effacer les {faits} {faits > 1 ? "gestes cochés" : "geste coché"} et reprendre à l&apos;étape 1 ?</p>
            <div className="btn-row">
              <button className="btn btn--primary" type="button" onClick={() => { setCases({}); setConfirme(false); aller(1); }}>
                Remettre le guide à zéro
              </button>
              <button ref={annuler} className="btn btn--secondary" type="button" onClick={() => setConfirme(false)}>
                Garder mon avancement
              </button>
            </div>
          </div>
        ) : (
          <button className="btn btn--secondary" type="button" onClick={() => setConfirme(true)} disabled={faits === 0}>
            Remettre le guide à zéro
          </button>
        )}
      </div>
    </div>
  );
}
