import Link from "next/link";
import { MODELES } from "@/coquille/modeles";

export default function Accueil() {
  return (
    <div className="accueil">
      <h1>Collectif Nova</h1>
      <p className="chapeau">
        Une nova, c&apos;est une étoile qui se rallume. Un collectif, c&apos;est ce que plusieurs font et qu&apos;aucun ne fait seul. Ce site met les deux ensemble : cinq façons de faire de la science à plusieurs, et cinq façons de bâtir un site.
      </p>
      <p>
        Ceci est un site d&apos;essai. Chaque onglet ouvre un modèle complet, avec son sujet, sa mise en page, sa typographie, ses couleurs et sa manière de se laisser utiliser. Aucun ne ressemble au précédent. Tout s&apos;essaie pour vrai ; rien n&apos;est transmis, tout reste dans votre navigateur.
      </p>
      <h2>Les cinq modèles</h2>
      <ol className="liste-modeles">
        {MODELES.map((m) => (
          <li key={m.numero}>
            <Link href={m.chemin}>
              <span className="num">{m.numero}</span>
              <span className="sujet">
                <strong>{m.titre}.</strong> {m.sujet}
              </span>
              <span className="genre">{m.genre}</span>
            </Link>
          </li>
        ))}
      </ol>
      <h2>Ce que le nom inspire</h2>
      <p>
        Les astronomes chinois appelaient &quot;étoiles invitées&quot; les astres qui apparaissaient là où il n&apos;y avait rien la veille. Une nova n&apos;est pas une étoile neuve : c&apos;est une étoile ancienne qui, nourrie par sa voisine, s&apos;embrase, retombe, puis recommence. L&apos;idée nous plaît. Les bonnes trouvailles naissent rarement seules ; elles viennent de gens qui observent, mesurent, soudent et comparent ensemble, puis recommencent.
      </p>
      <p className="pied">
        Site d&apos;essai. Personnes, mesures et prix sont des exemples inventés ; les faits scientifiques sont sourcés dans chaque modèle.
      </p>
    </div>
  );
}
