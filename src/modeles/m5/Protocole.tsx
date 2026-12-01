"use client";

import { useEtalon } from "./Etat";
import { COMMANDE_REFERENCE } from "./logique";
import { BlocCommande } from "./ui/Copier";

const REGLES = [
  "Fermer ce qui tourne. Aucun autre programme lourd, aucun autre modèle chargé.",
  "Charger le modèle en entier sur la carte quand il tient. Sinon, noter le nombre de couches sur la carte.",
  "Faire une passe d'échauffement et ne pas la compter.",
  "Mesurer trois passes : 512 jetons en entrée, 128 jetons générés, même texte d'entrée.",
  "Retenir la médiane des trois, pas la meilleure.",
  "Noter la mémoire au moment de la génération, pas au repos.",
];

const LEXIQUE: [string, string][] = [
  ["Jeton", "un morceau de mot ; un texte français en compte environ quatre pour trois mots."],
  ["Quantification", "l'arrondi des poids du modèle pour qu'il prenne moins de place ; Q4 garde environ 4 à 5 bits par poids au lieu de 16."],
  ["Contexte", "la quantité de texte que le modèle garde en tête ; plus il est long, plus le cache pèse."],
  ["Premier jeton", "le délai entre l'envoi de la question et le début de la réponse."],
];

export function EcranProtocole() {
  const e = useEtalon();
  return (
    <section className="m5-ecran m5-ecran--page" aria-labelledby="m5-titre">
      <header className="m5-entete">
        <h1 id="m5-titre">Protocole de mesure</h1>
        <p className="m5-phrase">Deux mesures ne se comparent que si elles ont été prises de la même façon.</p>
        <p className="m5-avert" role="note">Données d&apos;exemple. Les modèles et les machines existent ; les chiffres sont inventés pour l&apos;essai.</p>
      </header>
      <div className="m5-protocole">
        <ol className="m5-regles m5-cadre">
          {REGLES.map((r, i) => (
            <li key={i}>
              <span className="m5-regle-num" aria-hidden="true">{i + 1}</span>
              <span>{r}</span>
            </li>
          ))}
        </ol>
        <div className="m5-protocole-col">
          <BlocCommande titre="Commande de référence" commande={COMMANDE_REFERENCE} onCopie={(ok) => e.annoncer(ok ? "Commande copiée." : "Copie refusée : sélectionner la commande à la main.")} />
          <div className="m5-cadre m5-lexique">
            <h2>Lexique</h2>
            <dl className="m5-paires">
              {LEXIQUE.map(([k, v]) => (
                <div key={k} className="m5-paire-groupe">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
