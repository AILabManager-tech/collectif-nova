/* Navigation et pied du Modèle 4 (nav-split, footer-dark). Liens ordinaires : chaque page recharge le kit. */
const BASE = "/modele-4";

type Actif = "trousse" | "assemblage" | "pieces" | undefined;

function Marque() {
  return (
    <>
      <span className="mark" data-mark="stack" aria-hidden="true" />
      Nova-µ
    </>
  );
}

const Fleche = () => (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);
export { Fleche };

export function Entete({ actif }: { actif?: Actif }) {
  const cur = (k: Actif) => (actif === k ? ({ "aria-current": "page" } as const) : {});
  return (
    <header className="nav nav--split">
      <div className="wrap nav__bar">
        <a className="nav__logo" href={`${BASE}#contenu`}>
          <Marque />
        </a>
        <nav className="nav__links" aria-label="Pages de Nova-µ">
          <div className="nav__item"><a className="nav__link" href={BASE} {...cur("trousse")}>La trousse</a></div>
          <div className="nav__item"><a className="nav__link" href={`${BASE}/assemblage`} {...cur("assemblage")}>L&apos;assemblage</a></div>
          <div className="nav__item"><a className="nav__link" href={`${BASE}/nomenclature`} {...cur("pieces")}>Les pièces</a></div>
        </nav>
        <div className="nav__actions">
          <a className="btn btn--primary" href={`${BASE}#reserver`}>Réserver une trousse</a>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>
    </header>
  );
}

export function Pied() {
  return (
    <footer className="footer footer--dark closing ground-inverse g2m" id="fin" aria-labelledby="fermeture-h">
      <div className="wrap">
        <div className="closing__cta close--type">
          <div className="section-head">
            <h2 id="fermeture-h">Le ciel envoie. Vous comptez.</h2>
            <p>Réservez maintenant, vous ne payez rien aujourd&apos;hui.</p>
          </div>
          <a className="btn btn--primary btn--xl btn--wide" href={`${BASE}#reserver`}>
            Réserver une trousse
            <Fleche />
          </a>
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-6 stack-4">
              <a className="nav__logo" href={`${BASE}#contenu`}><Marque /></a>
              <p className="footer__lede">Nova-µ est un produit inventé pour un site d&apos;essai du Collectif Nova. Prix et délais sont des exemples.</p>
            </div>
            <div className="span-3 start-7 footer__col">
              <h3>Parcourir</h3>
              <ul>
                <li><a href={BASE}>La trousse</a></li>
                <li><a href={`${BASE}/assemblage`}>L&apos;assemblage</a></li>
                <li><a href={`${BASE}/nomenclature`}>Les pièces</a></li>
              </ul>
            </div>
            <div className="span-3 footer__col">
              <h3>Écrire</h3>
              <ul>
                <li><a href="mailto:bonjour@example.com">bonjour@example.com</a></li>
              </ul>
            </div>
          </div>
          <div className="footer__legal">
            <span>&copy; 2026 Nova-µ, site d&apos;essai</span>
            <details className="credits">
              <summary>Photographies : Peter Shanks, Vian, Kae, Jameswasswa, Evgeny Pelevin, Tobias Hanf et la NASA, via Wikimedia Commons</summary>
              <p>
                Carte verte par Peter Shanks (CC BY 2.0) ; Voie lactée par Vian (CC BY-SA 4.0) ; composants par Kae (domaine public) ;
                soudure par Jameswasswa (CC BY-SA 4.0) ; laboratoire par Evgeny Pelevin (CC BY 4.0) ; établi par la NASA (domaine public) ; carte vue d&apos;ensemble par Tobias Hanf (CC BY-SA 3.0).
                Toutes via Wikimedia Commons, en remplacement de photos du produit, qui est fictif.
              </p>
            </details>
          </div>
        </div>
      </div>
    </footer>
  );
}
