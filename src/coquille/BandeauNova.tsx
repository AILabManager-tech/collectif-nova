import Link from "next/link";
import { hanken } from "./police";
import { MODELES } from "./modeles";
import "./bandeau.css";

/** Bandeau d'onglets commun. `actif` = numéro du modèle affiché, ou rien sur l'accueil. */
export function BandeauNova({ actif }: { actif?: number }) {
  return (
    <>
      <a className="nova-evitement" href="#contenu">
        Aller au contenu
      </a>
      <header className={`nova-bandeau ${hanken.className}`}>
        <Link className="nova-nom" href="/" aria-label="Collectif Nova, accueil">
          <span className="nova-nom-long">Collectif </span>Nova
        </Link>
        <nav aria-label="Modèles">
          <span className="nova-mot" aria-hidden="true">Modèle</span>
          <ul>
            {MODELES.map((m) => (
              <li key={m.numero}>
                <Link
                  href={m.chemin}
                  aria-label={`Modèle ${m.numero}`}
                  aria-current={actif === m.numero ? "page" : undefined}
                >
                  <span className="nova-long" aria-hidden="true">Modèle </span>
                  <span aria-hidden="true">{m.numero}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </>
  );
}
