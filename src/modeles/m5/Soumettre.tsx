"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { IconAlertTriangle, IconEraser, IconPlus, IconTrash } from "@tabler/icons-react";
import { useEtalon } from "./Etat";
import { MACHINES, MODELES, QUANTS, SAISIE_VIDE, nombre, pct, valider, go, type Saisie } from "./logique";
import { Champ, GroupeSaisie } from "./ui/Champ";
import { Liste } from "./ui/Liste";
import { Bouton, GroupeBoutons } from "./ui/Bouton";
import { BlocCommande } from "./ui/Copier";
import { COMMANDE_REFERENCE } from "./logique";
import Link from "next/link";

export function EcranSoumettre() {
  const e = useEtalon();
  const router = useRouter();
  const [s, setS] = useState<Saisie>(SAISIE_VIDE);
  const [tente, setTente] = useState(false);
  const [touche, setTouche] = useState<Record<string, boolean>>({});
  const v = useMemo(() => valider(s), [s]);
  const maj = (k: keyof Saisie) => (x: string) => setS((a) => ({ ...a, [k]: x }));
  const marquer = (k: string) => () => setTouche((t) => ({ ...t, [k]: true }));
  /** Une erreur ne s'affiche qu'une fois le champ quitté ou l'ajout tenté. */
  const montre = (k: keyof Saisie | "passes", dep?: string[]) => (tente || (dep ?? [k]).some((d) => touche[d]) ? v.erreurs[k] : undefined);

  const soumettre = (ev: FormEvent) => {
    ev.preventDefault();
    setTente(true);
    if (!v.valeur) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      e.annoncer("Mesure non ajoutée : corriger les champs signalés.");
      return;
    }
    e.ajouter(v.valeur);
    router.push("/modele-5");
  };
  const calcule = v.calcule;

  return (
    <section className="m5-ecran m5-ecran--page" aria-labelledby="m5-titre">
      <header className="m5-entete">
        <h1 id="m5-titre">Soumettre une mesure</h1>
        <p className="m5-phrase">Suivre le protocole, faire trois passes, entrer les trois. L&apos;appli calcule la médiane.</p>
        <p className="m5-avert" role="note">Données d&apos;exemple. La mesure entrée reste dans ce navigateur : rien n&apos;est envoyé.</p>
      </header>
      <div className="m5-soumettre-grille">
      <div className="m5-soumettre-col">
      <form className="m5-form m5-cadre m5-soumettre" onSubmit={soumettre} noValidate aria-label="Nouvelle mesure">
        <Champ etiquette="Modèle" htmlFor="m5-s-modele" message={montre("modele")} idMessage="m5-e-modele">
          <Liste id="m5-s-modele" etiquette="Modèle" placeholder="Choisir un modèle" valeur={s.modele} onChange={(x) => { maj("modele")(x); marquer("modele")(); }} invalide={Boolean(montre("modele"))} decrit="m5-e-modele" options={MODELES.map((m) => ({ valeur: m.id, etiquette: m.nom, indice: `${nombre(m.parametres_G, 1)} G` }))} />
        </Champ>
        <Champ etiquette="Quantification" htmlFor="m5-s-quant" message={montre("quant")} idMessage="m5-e-quant">
          <Liste id="m5-s-quant" etiquette="Quantification" placeholder="Choisir une quantification" valeur={s.quant} onChange={(x) => { maj("quant")(x); marquer("quant")(); }} invalide={Boolean(montre("quant"))} decrit="m5-e-quant" options={QUANTS.map((q) => ({ valeur: q.id, etiquette: `${q.id} · ${nombre(q.bitsParPoids, 2)} bits` }))} />
        </Champ>
        <Champ etiquette="Machine" htmlFor="m5-s-machine" message={montre("machine")} idMessage="m5-e-machine">
          <Liste id="m5-s-machine" etiquette="Machine" placeholder="Choisir une machine" valeur={s.machine} onChange={(x) => { maj("machine")(x); marquer("machine")(); }} invalide={Boolean(montre("machine"))} decrit="m5-e-machine" options={MACHINES.map((m) => ({ valeur: m.id, etiquette: m.nom }))} />
        </Champ>
        <Champ etiquette="Contexte" htmlFor="m5-s-ctx" message={montre("contexte")} idMessage="m5-e-ctx">
          <GroupeSaisie id="m5-s-ctx" inputMode="numeric" suffixe="jetons" placeholder="8192" value={s.contexte} onChange={(ev) => maj("contexte")(ev.target.value)} onBlur={marquer("contexte")} invalide={Boolean(montre("contexte"))} decrit="m5-e-ctx" />
        </Champ>
        {([["p1", "Passe 1"], ["p2", "Passe 2"], ["p3", "Passe 3"]] as const).map(([k, nom], i) => (
          <Champ key={k} etiquette={nom} htmlFor={`m5-s-${k}`} message={i === 2 ? montre("passes", ["p1", "p2", "p3"]) : undefined} idMessage="m5-e-passes">
            <GroupeSaisie id={`m5-s-${k}`} inputMode="decimal" suffixe="jetons/s" placeholder="44,8" value={s[k]} onChange={(ev) => maj(k)(ev.target.value)} onBlur={marquer(k)} invalide={Boolean(montre("passes", ["p1", "p2", "p3"])) && (i === 2 || !s[k].trim())} decrit={i === 2 ? "m5-e-passes" : undefined} />
          </Champ>
        ))}
        <div className="m5-rangee m5-rangee--calcule">
          <span className="m5-rangee-cle">Calculé</span>
          <p className="m5-calcule" role="status" aria-live="polite">
            {v.mediane !== null && v.ecart !== null ? <>Médiane : <strong>{nombre(v.mediane, 1)} jetons/s</strong> · écart : {pct(v.ecart)}</> : "Médiane : — · écart : —"}
          </p>
        </div>
        <Champ etiquette="Premier jeton" htmlFor="m5-s-premier" message={montre("premier")} idMessage="m5-e-premier">
          <GroupeSaisie id="m5-s-premier" inputMode="numeric" suffixe="ms" placeholder="210" value={s.premier} onChange={(ev) => maj("premier")(ev.target.value)} onBlur={marquer("premier")} invalide={Boolean(montre("premier"))} decrit="m5-e-premier" />
        </Champ>
        <Champ etiquette="Mémoire mesurée" htmlFor="m5-s-mem" message={montre("memoire")} idMessage="m5-e-mem" avertissement={!montre("memoire") ? v.avertissements.find((a) => a.startsWith("Mémoire")) : undefined}>
          <GroupeSaisie id="m5-s-mem" inputMode="decimal" suffixe="Go" placeholder={calcule ? go(calcule, 1) : "6,5"} value={s.memoire} onChange={(ev) => maj("memoire")(ev.target.value)} onBlur={marquer("memoire")} invalide={Boolean(montre("memoire"))} decrit="m5-e-mem" />
        </Champ>
        <Champ etiquette="Mesuré par" htmlFor="m5-s-par" message={montre("par")} idMessage="m5-e-par">
          <GroupeSaisie id="m5-s-par" type="text" placeholder="Prénom et nom" value={s.par} onChange={(ev) => maj("par")(ev.target.value)} onBlur={marquer("par")} invalide={Boolean(montre("par"))} decrit="m5-e-par" />
        </Champ>
        {v.avertissements.some((a) => a.startsWith("Passes")) ? (
          <p className="m5-message m5-message--avert m5-avertissement-global" role="status"><IconAlertTriangle size={14} stroke={1.5} aria-hidden="true" /> {v.avertissements.find((a) => a.startsWith("Passes"))}</p>
        ) : null}
        <GroupeBoutons className="m5-form-actions" label="Actions du formulaire">
          <Bouton type="submit" variante="principal" raccourci="Entrée" icone={<IconPlus size={16} stroke={1.5} aria-hidden="true" />}>Ajouter la mesure</Bouton>
          <Bouton icone={<IconEraser size={16} stroke={1.5} aria-hidden="true" />} onClick={() => { setS(SAISIE_VIDE); setTente(false); setTouche({}); }}>Effacer le formulaire</Bouton>
        </GroupeBoutons>
      </form>
      <div className="m5-cadre m5-locales">
        <p>
          {e.locales.length === 0 ? "Aucune mesure à vous pour l'instant." : `${e.locales.length} mesure${e.locales.length > 1 ? "s" : ""} à vous, gardée${e.locales.length > 1 ? "s" : ""} dans ce navigateur.`}
        </p>
        <Bouton icone={<IconTrash size={16} stroke={1.5} aria-hidden="true" />} disabled={e.locales.length === 0} onClick={() => e.setConfirmerVidage(true)}>Vider mes mesures locales</Bouton>
      </div>
      </div>
      <aside className="m5-soumettre-col" aria-label="Rappel du protocole">
        <BlocCommande titre="Commande de référence" commande={COMMANDE_REFERENCE} onCopie={(ok) => e.annoncer(ok ? "Commande copiée." : "Copie refusée : sélectionner la commande à la main.")} />
        <div className="m5-cadre">
          <h2>Avant d&apos;entrer les chiffres</h2>
          <p className="m5-aide">Trois passes de 512 jetons en entrée et 128 jetons générés, une passe d&apos;échauffement non comptée, la médiane retenue, la mémoire notée pendant la génération.</p>
          <p><Link className="m5-lien" href="/modele-5/protocole">Lire le protocole en six règles</Link></p>
        </div>
      </aside>
      </div>
    </section>
  );
}
