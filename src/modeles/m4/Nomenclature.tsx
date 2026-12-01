"use client";
import { useEffect, useId, useState } from "react";
import { FAMILLES, NOMENCLATURE, filtrer, totalQuantites, trier, type Tri } from "./logique";

const BASE = "/modele-4";
const COLONNES: { tri: Tri; titre: string }[] = [
  { tri: "rep", titre: "Repère" },
  { tri: "piece", titre: "Pièce" },
  { tri: "qte", titre: "Quantité" },
];

/** Liste des pièces : recherche, filtres par famille, tri, compteur. */
export function Nomenclature() {
  const [q, setQ] = useState("");
  const [famille, setFamille] = useState<string>("Toutes");
  const [tri, setTri] = useState<{ cle: Tri; desc: boolean } | null>(null);
  const idq = useId();

  useEffect(() => {
    const init = new URLSearchParams(window.location.search).get("q");
    if (init) setQ(init.slice(0, 60));
  }, []);

  const visibles = filtrer(NOMENCLATURE, q, famille);
  const lignes = tri ? trier(visibles, tri.cle, tri.desc) : visibles;
  const affichees = totalQuantites(lignes);

  const basculer = (cle: Tri) => setTri((t) => (t && t.cle === cle ? (t.desc ? null : { cle, desc: true }) : { cle, desc: false }));
  const valeurTri = tri ? `${tri.cle}${tri.desc ? "-desc" : ""}` : "";
  const choisirTri = (v: string) => {
    if (!v) return setTri(null);
    const [cle, desc] = v.split("-") as [Tri, string | undefined];
    setTri({ cle, desc: desc === "desc" });
  };
  const sens = (cle: Tri) => (tri?.cle === cle ? (tri.desc ? "descending" : "ascending") : "none");

  return (
    <div className="m4-nomen">
      <div className="m4-outils">
        <div className="field m4-recherche">
          <label htmlFor={idq}>Chercher une pièce</label>
          <input id={idq} type="search" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" spellCheck={false} />
        </div>
        <div className="field m4-tri">
          <label htmlFor={`${idq}-tri`}>Trier par</label>
          <select id={`${idq}-tri`} value={valeurTri} onChange={(e) => choisirTri(e.target.value)}>
            <option value="">Ordre de la liste</option>
            <option value="rep">Repère</option>
            <option value="piece">Pièce</option>
            <option value="qte">Quantité, croissante</option>
            <option value="qte-desc">Quantité, décroissante</option>
            <option value="etape">Étape</option>
          </select>
        </div>
        <div className="tabs m4-familles" role="group" aria-label="Filtrer par famille">
          {["Toutes", ...FAMILLES].map((f) => (
            <button key={f} type="button" className="tab" aria-pressed={famille === f} onClick={() => setFamille(f)}>{f}</button>
          ))}
        </div>
      </div>

      <p className="m4-compte" role="status" aria-live="polite">
        <span className="m4-cote">{affichees}</span> {affichees > 1 ? "pièces affichées" : "pièce affichée"} sur <span className="m4-cote">{totalQuantites()}</span>
      </p>

      {lignes.length === 0 ? (
        <p className="m4-vide">Aucune pièce ne correspond. Effacez la recherche pour tout revoir.</p>
      ) : (
        <table className="m4-table">
          <thead>
            <tr>
              {COLONNES.map((c) => (
                <th key={c.tri} scope="col" aria-sort={sens(c.tri)}>
                  <button type="button" onClick={() => basculer(c.tri)}>
                    {c.titre}<span aria-hidden="true" className="m4-table__sens">{tri?.cle === c.tri ? (tri.desc ? " ↓" : " ↑") : ""}</span>
                  </button>
                </th>
              ))}
              <th scope="col">Famille</th>
              <th scope="col" aria-sort={sens("etape")}>
                <button type="button" onClick={() => basculer("etape")}>
                  Étape<span aria-hidden="true" className="m4-table__sens">{tri?.cle === "etape" ? (tri.desc ? " ↓" : " ↑") : ""}</span>
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((p, i) => (
              <tr key={`${p.rep}-${p.piece}-${i}`}>
                <td data-label="Repère"><span className="m4-cote">{p.rep === "-" ? "sans repère" : p.rep}</span></td>
                <td data-label="Pièce">{p.piece}</td>
                <td data-label="Quantité"><span className="m4-cote">{p.qte}</span></td>
                <td data-label="Famille">{p.categorie}</td>
                <td data-label="Étape"><a className="link" href={`${BASE}/assemblage#etape-${p.etape}`}>Étape {p.etape}</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
