"use client";

import { useRouter } from "next/navigation";
import { IconArrowUp, IconTable, IconTrash, IconX } from "@tabler/icons-react";
import { useEtalon } from "./Etat";
import { comparer, modeleDe } from "./logique";
import { Bouton, GroupeBoutons } from "./ui/Bouton";

export function EcranComparer() {
  const e = useEtalon();
  const router = useRouter();
  const choisies = e.coches.flatMap((id) => e.toutes.find((m) => m.id === id) ?? []);
  const lignes = comparer(choisies);
  const n = choisies.length;
  return (
    <section className="m5-ecran m5-ecran--page" aria-labelledby="m5-titre">
      <header className="m5-entete">
        <h1 id="m5-titre">Comparer</h1>
        <p className="m5-avert" role="note">Données d&apos;exemple. Les modèles et les machines existent ; les chiffres sont inventés pour l&apos;essai.</p>
      </header>
      {n < 2 ? (
        <div className="m5-cadre m5-vide">
          <p>Cocher deux ou trois mesures dans la table pour les comparer.</p>
          {n === 1 ? <p className="m5-aide">Une mesure cochée : {modeleDe(choisies[0]!.modele)?.nom}, {choisies[0]!.quant}.</p> : null}
          <Bouton variante="principal" icone={<IconTable size={16} stroke={1.5} aria-hidden="true" />} onClick={() => router.push("/modele-5")}>Aller aux mesures</Bouton>
        </div>
      ) : (
        <>
          <div className="m5-cadre m5-comparaison" style={{ ["--n" as string]: n }} role="table" aria-label="Comparaison des mesures">
            <div role="row" className="m5-cmp-ligne m5-cmp-tete">
              <span role="columnheader" className="m5-cmp-cle"><span className="m5-sr">Grandeur</span></span>
              {choisies.map((m, i) => (
                <span role="columnheader" key={m.id} className="m5-cmp-val m5-cmp-col">
                  <span className="m5-cmp-num">Mesure {i + 1}</span>
                  <Bouton icone={<IconX size={16} stroke={1.5} aria-hidden="true" />} onClick={() => e.basculerCoche(m.id, false)} aria-label={`Retirer la mesure ${i + 1} de la comparaison`}>Retirer</Bouton>
                </span>
              ))}
            </div>
            {lignes.map((l) => (
              <div role="row" key={l.cle} className="m5-cmp-ligne">
                <span role="rowheader" className="m5-cmp-cle">{l.libelle}</span>
                {l.valeurs.map((v, i) => {
                  const meilleure = l.meilleures.includes(i);
                  return (
                    <span role="cell" key={i} className="m5-cmp-val" data-meilleure={meilleure || undefined}>
                      <span className="m5-cmp-etiq" aria-hidden="true">{l.libelle}</span>
                      <span className="m5-cmp-valeur">
                        {v}
                        {meilleure ? <IconArrowUp size={16} stroke={1.5} aria-label="meilleure valeur" role="img" /> : null}
                      </span>
                      {l.ecarts[i] ? <span className="m5-cmp-ecart">{l.ecarts[i]}<span className="m5-sr"> par rapport à la première mesure</span></span> : null}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
          <GroupeBoutons label="Comparaison">
            <Bouton icone={<IconTrash size={16} stroke={1.5} aria-hidden="true" />} onClick={e.viderCoches}>Vider la comparaison</Bouton>
            <Bouton icone={<IconTable size={16} stroke={1.5} aria-hidden="true" />} onClick={() => router.push("/modele-5")}>Aller aux mesures</Bouton>
          </GroupeBoutons>
          <p className="m5-note">Écart calculé avec la première colonne. Une flèche marque la meilleure valeur : la plus haute pour la vitesse, la plus basse pour le délai et la mémoire.</p>
        </>
      )}
    </section>
  );
}
