"use client";
import { Play, Stop } from "@phosphor-icons/react";
import { Compteur, Curseur, Pas, fr } from "./bits";
import { BORNES, ESPECES } from "./logique";
import type { Params } from "./logique";
import type { Experience, Mesures } from "./moteur";

const PUCE = (actif: boolean) => `m3-puce${actif ? " actif" : ""}`;

export function Reglages({ p, espece, trainees, onEspece, onRegler, onTrainees }: {
  p: Params; espece: string; trainees: boolean; onEspece: (id: string) => void; onRegler: (x: Partial<Params>) => void; onTrainees: (b: boolean) => void;
}) {
  return (
    <>
      <fieldset className="m3-champs">
        <legend>Espèce</legend>
        <div className="m3-puces">
          {ESPECES.map((e) => <button key={e.id} type="button" className={PUCE(espece === e.id)} aria-pressed={espece === e.id} onClick={() => onEspece(e.id)}>{e.nom}</button>)}
        </div>
      </fieldset>
      <Curseur id="m3-sep" nom="Séparation" valeur={p.separation} min={BORNES.separation[0]!} max={BORNES.separation[1]!} pas={0.05} aide="Ne pas se rentrer dedans." onChange={(v) => onRegler({ separation: v })} />
      <Curseur id="m3-ali" nom="Alignement" valeur={p.alignement} min={BORNES.alignement[0]!} max={BORNES.alignement[1]!} pas={0.05} aide="Aller dans le même sens que ses voisins." onChange={(v) => onRegler({ alignement: v })} />
      <Curseur id="m3-coh" nom="Cohésion" valeur={p.cohesion} min={BORNES.cohesion[0]!} max={BORNES.cohesion[1]!} pas={0.05} aide="Rester près du groupe." onChange={(v) => onRegler({ cohesion: v })} />
      <Curseur id="m3-bru" nom="Bruit" valeur={p.bruit} min={BORNES.bruit[0]!} max={BORNES.bruit[1]!} pas={0.05} aide="La part de hasard dans chaque décision." onChange={(v) => onRegler({ bruit: v })} />
      <Curseur id="m3-por" nom="Portée du regard" valeur={p.portee} min={BORNES.portee[0]!} max={BORNES.portee[1]!} pas={1} format={(n) => `${Math.round(n)} px`} aide="Jusqu'où un agent voit." onChange={(v) => onRegler({ portee: v })} />
      <Curseur id="m3-vit" nom="Vitesse" valeur={p.vitesse} min={BORNES.vitesse[0]!} max={BORNES.vitesse[1]!} pas={0.1} format={(n) => fr(n, 1)} onChange={(v) => onRegler({ vitesse: v })} />
      <Curseur id="m3-nb" nom="Nombre d'agents" valeur={p.nombre} min={BORNES.nombre[0]!} max={BORNES.nombre[1]!} pas={10} format={(n) => String(Math.round(n))} onChange={(v) => onRegler({ nombre: v })} />
      <fieldset className="m3-champs">
        <legend>Voisins</legend>
        <div className="m3-puces">
          <button type="button" className={PUCE(p.voisins === "portee")} aria-pressed={p.voisins === "portee"} onClick={() => onRegler({ voisins: "portee" })}>à portée de regard</button>
          <button type="button" className={PUCE(p.voisins === "7proches")} aria-pressed={p.voisins === "7proches"} onClick={() => onRegler({ voisins: "7proches" })}>les 7 plus proches</button>
        </div>
        <p className="m3-aide">Les étourneaux ne regardent pas à une distance fixe : chacun suit ses six ou sept plus proches voisins, que la nuée soit serrée ou étirée.</p>
      </fieldset>
      <fieldset className="m3-champs">
        <legend>Bords</legend>
        <div className="m3-puces">
          <button type="button" className={PUCE(p.bords === "tore")} aria-pressed={p.bords === "tore"} onClick={() => onRegler({ bords: "tore" })}>monde sans bord</button>
          <button type="button" className={PUCE(p.bords === "murs")} aria-pressed={p.bords === "murs"} onClick={() => onRegler({ bords: "murs" })}>murs</button>
        </div>
      </fieldset>
      <label className="m3-case"><input type="checkbox" checked={trainees} onChange={(e) => onTrainees(e.target.checked)} /><span>Traînées</span></label>
    </>
  );
}

export function MesuresPanneau({ m, historique }: { m: Mesures; historique: number[] }) {
  const pts = historique.map((v, i) => `${(i / 119) * 240 + (120 - historique.length) * 2},${60 - v * 56}`).join(" ");
  return (
    <>
      <div className="m3-mesure">
        <span className="m3-etiquette">Ordre</span>
        <Compteur valeur={m.ordre} decimales={2} grand />
        <svg viewBox="0 0 240 64" className="m3-trace" role="img" aria-label={`Ordre sur les 30 dernières secondes, maintenant ${fr(m.ordre)}`}>
          <line x1="0" y1="60" x2="240" y2="60" className="axe" /><line x1="0" y1="4" x2="240" y2="4" className="axe" />
          <text x="2" y="14" className="graduation">1</text><text x="2" y="58" className="graduation">0</text>
          {historique.length > 1 && <polyline points={pts} fill="none" className="courbe" />}
        </svg>
        <p className="m3-aide">0 : chacun va de son côté. 1 : tous volent dans le même sens.</p>
      </div>
      <div className="m3-mesure"><span className="m3-etiquette">Groupes</span><Compteur valeur={m.groupes} /><p className="m3-aide">Combien de nuées séparées.</p></div>
      <div className="m3-mesure"><span className="m3-etiquette">Distance au voisin</span><span><Compteur valeur={m.distance} decimales={1} /> <small>px</small></span></div>
      <div className="m3-mesure rang"><span className="m3-etiquette">Agents</span><Compteur valeur={m.agents} /></div>
      <div className="m3-mesure rang"><span className="m3-etiquette">Images par seconde</span><Compteur valeur={Math.round(m.fps)} /></div>
    </>
  );
}

const EXP = [
  {
    titre: "Fais naître l'ordre",
    enonce: "On part du chaos : l'alignement est à zéro. Monte-le doucement et regarde la mesure d'ordre. Tiens-la au-dessus de 0,90 pendant cinq secondes.",
    conclusion: "Tu n'as nommé aucun chef et dessiné aucune trajectoire. Tu as changé une règle locale, et le groupe entier s'est organisé. C'est ça, l'émergence.",
  },
  {
    titre: "Trace la transition",
    enonce: "Ici c'est la machine qui tourne le bouton. Elle va monter le bruit par paliers, de 0 à 1, et mesurer l'ordre à chaque palier. Regarde la courbe se dessiner.",
    conclusion: "La courbe ne descend pas en pente douce : elle tient, puis elle tombe. En dessous d'un certain bruit, le groupe est ordonné ; au-dessus, il ne l'est plus. Les physiciens appellent ça une transition de phase, comme la glace qui fond. Tamás Vicsek l'a montré en 1995.",
  },
  {
    titre: "Lâche un prédateur",
    enonce: "Choisis les étourneaux, attends que la nuée se forme, puis lâche un prédateur au milieu. Compte les groupes.",
    conclusion: "La nuée s'ouvre, se scinde, se referme derrière le prédateur. Aucun oiseau n'a vu toute la scène ; chacun a seulement fui et suivi ses voisins.",
  },
];

export function ExperiencesPanneau({ exp, courant, reussies, onChoisir, onCommencer, onArreter }: {
  exp: Experience | null; courant: number; reussies: boolean[]; onChoisir: (i: number) => void; onCommencer: (i: 1 | 2 | 3) => void; onArreter: () => void;
}) {
  const e = EXP[courant]!;
  const actuelle = exp && exp.id === courant + 1 ? exp : null;
  const encours = actuelle?.etat === "encours";
  return (
    <Pas etapes={EXP.map((x) => x.titre)} actuel={courant} reussies={reussies} onChoisir={onChoisir}>
      <h3>{courant + 1}. {e.titre}</h3>
      <p>{e.enonce}</p>
      {courant === 0 && <p className="m3-aide">Si l&apos;ordre n&apos;atteint pas 0,90, baisse aussi le bruit.</p>}
      {courant === 2 && <p className="m3-aide">Tu peux lâcher jusqu&apos;à trois prédateurs. On compte les paquets de deux agents ou plus, cumulés trois secondes dans les quinze qui suivent.</p>}
      <div className="m3-exp-action">
        {encours ? (
          <button type="button" className="m3-pastille" aria-label="Arrêter l'expérience" data-tip="Arrêter" onClick={onArreter}><Stop weight="fill" size={20} /></button>
        ) : (
          <button type="button" className="m3-pastille" aria-label="Commencer" data-tip="Commencer" onClick={() => onCommencer((courant + 1) as 1 | 2 | 3)}><Play weight="fill" size={20} /></button>
        )}
        <div className="m3-progres" role="progressbar" aria-label="Progression de l'expérience" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((actuelle?.progres ?? (reussies[courant] ? 1 : 0)) * 100)}>
          <span style={{ width: `${(actuelle?.progres ?? (reussies[courant] ? 1 : 0)) * 100}%` }} />
        </div>
      </div>
      {courant === 1 && (actuelle || reussies[1]) && (
        <svg viewBox="0 0 260 150" className="m3-trace grand" role="img" aria-label="Ordre en fonction du bruit">
          <line x1="30" y1="125" x2="250" y2="125" className="axe" /><line x1="30" y1="10" x2="30" y2="125" className="axe" />
          <text x="4" y="16" className="graduation">1</text><text x="4" y="128" className="graduation">0</text>
          <text x="30" y="144" className="graduation">0</text><text x="236" y="144" className="graduation">1</text><text x="100" y="144" className="graduation">bruit</text>
          {(actuelle?.points ?? []).map((p) => <circle key={p.bruit} cx={30 + p.bruit * 215} cy={125 - p.ordre * 112} r="4" className="point" />)}
          {(actuelle?.points.length ?? 0) > 1 && <polyline fill="none" className="courbe" points={actuelle!.points.map((p) => `${30 + p.bruit * 215},${125 - p.ordre * 112}`).join(" ")} />}
        </svg>
      )}
      {courant === 2 && encours && <p className="m3-etat" aria-live="polite">Groupes comptés : <b>{actuelle?.groupesExp ?? 0}</b></p>}
      {actuelle?.message && encours && <p className="m3-aide">{actuelle.message}</p>}
      {(actuelle?.etat === "reussi" || (!actuelle && reussies[courant])) && (
        <div className="m3-reussi"><p className="m3-reussi-titre">Réussi</p><p>{e.conclusion}</p></div>
      )}
    </Pas>
  );
}

export function SavoirPanneau() {
  return (
    <div className="m3-savoir">
      <p>En 1986, l&apos;informaticien Craig Reynolds cherche à animer des oiseaux pour le cinéma sans dessiner chaque trajectoire. Il donne à chaque oiseau trois règles : ne pas heurter ses voisins, voler dans le même sens qu&apos;eux, rester près d&apos;eux. Il appelle ses créatures des &quot;boids&quot;. Le résultat, publié en 1987, ressemble à s&apos;y méprendre à un vrai vol.</p>
      <p>Les vrais oiseaux font un peu autrement. En filmant des nuées d&apos;étourneaux au-dessus de Rome, une équipe de physiciens a montré en 2008 que chaque oiseau suit ses six ou sept plus proches voisins, quelle que soit leur distance. C&apos;est ce qui permet à la nuée de s&apos;étirer sans se déchirer.</p>
      <p>L&apos;idée a quitté les écrans. En 2014, à Harvard, 1 024 petits robots à quelques dollars pièce, les Kilobots, se sont assemblés en étoile et en lettres sans qu&apos;aucun ne connaisse le plan d&apos;ensemble. Chacun ne parlait qu&apos;à ses voisins.</p>
      <p>Partout la même leçon : des règles simples, appliquées de proche en proche, suffisent à produire un comportement de groupe qu&apos;aucun individu ne commande.</p>
      <p className="m3-aide">Sources : C. Reynolds, SIGGRAPH 1987 ; T. Vicsek et coll., 1995 ; M. Ballerini et coll., 2008 ; M. Rubenstein, A. Cornejo et R. Nagpal, Science, 2014. Site d&apos;essai.</p>
    </div>
  );
}
