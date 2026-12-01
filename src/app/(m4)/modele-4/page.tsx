/* Images : fichiers webp déjà dimensionnés par photos.mjs (srcset du kit) ; le kit attend des <img> ordinaires. */
/* eslint-disable @next/next/no-img-element */
import { Compteur } from "@/modeles/m4/Compteur";
import { Inclinaison } from "@/modeles/m4/Inclinaison";
import { Entete, Fleche, Pied } from "@/modeles/m4/Nav";
import { Reserver } from "@/modeles/m4/Reserver";
import { ETAPES } from "@/modeles/m4/logique";

const IMG = "/m4/assets/img";
const BASE = "/modele-4";

export default function Page() {
  return (
    <>
      <Entete actif="trousse" />
      <main id="contenu" tabIndex={-1}>
        {/* HERO : produit, la carte vue de près, photographie bord à bord */}
        <section className="hero hero--product" data-enter aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text hero__in">
              <div className="hero__head">
                <div>
                  <h1 id="hero-h">Un détecteur de muons à souder soi-même</h1>
                  <p className="hero__lead">
                    Pour l&apos;établi et la classe de physique : une trousse de 43 pièces à <span className="m4-cote">120&nbsp;$</span> et trois heures de fer à souder. Ensuite l&apos;appareil compte pour vous les particules cosmiques de votre table, environ 25 par minute.
                  </p>
                </div>
                <div className="btn-row">
                  <a className="btn btn--primary" href="#reserver">Réserver une trousse<Fleche /></a>
                  <a className="btn btn--secondary" href="#assemblage">Voir l&apos;assemblage</a>
                </div>
              </div>
              <div className="hero__stage">
                <picture>
                  <source media="(max-width: 639px)" srcSet={`${IMG}/photo-f97505111-780x975.webp`} />
                  <img
                    src={`${IMG}/photo-f97505111-1280.webp`}
                    srcSet={`${IMG}/photo-f97505111-960.webp 960w, ${IMG}/photo-f97505111-1280.webp 1280w`}
                    sizes="100vw"
                    width={1280}
                    height={962}
                    alt="Gros plan sur les pistes dorées et les pastilles d'une carte électronique verte"
                    fetchPriority="high"
                    data-source="stand-in"
                    data-subject="carte électronique verte, pistes et pastilles"
                    style={{ "--ly-pos": "50% 45%" } as React.CSSProperties}
                  />
                </picture>
              </div>
            </div>
          </div>
        </section>

        {/* 2. UNE PARTICULE VENUE DU CIEL */}
        <section className="section" id="particule" aria-labelledby="particule-h">
          <div className="wrap">
            <div className="grid m4-split">
              <div className="span-5">
                <div className="section-head">
                  <h2 id="particule-h">Une particule venue du ciel traverse votre main chaque seconde</h2>
                </div>
                <p className="m4-texte">
                  Des rayons cosmiques, nés en partie d&apos;étoiles qui explosent, frappent l&apos;air à une quinzaine de kilomètres d&apos;altitude. Le choc produit des muons : des cousins lourds de l&apos;électron, <span className="m4-cote">207</span> fois plus massifs. Ils ne vivent que deux millionièmes de seconde, trop peu pour atteindre le sol. Ils y arrivent pourtant, parce qu&apos;à leur vitesse le temps s&apos;écoule plus lentement pour eux. Chaque coup compté est une petite preuve de la relativité.
                </p>
              </div>
              <div className="span-6 start-7 m4-colonne">
                <div className="frame frame--photo m4-photo m4-photo--large">
                  <img
                    className="frame__img"
                    src={`${IMG}/photo-f63786477-960.webp`}
                    srcSet={`${IMG}/photo-f63786477-500.webp 500w, ${IMG}/photo-f63786477-960.webp 960w`}
                    sizes="(max-width: 639px) 150vw, 50vw"
                    width={960}
                    height={640}
                    alt="Voie lactée au-dessus d'une chaîne de montagnes enneigée, de nuit"
                    loading="lazy"
                    data-source="stand-in"
                    data-subject="ciel de nuit étoilé au-dessus d'une montagne"
                  />
                </div>
                <Compteur />
              </div>
            </div>
          </div>
        </section>

        {/* 3. LES PIÈCES */}
        <section className="section" id="pieces" aria-labelledby="pieces-h">
          <div className="wrap">
            <div className="grid m4-split">
              <div className="span-6">
                <div className="section-head">
                  <h2 id="pieces-h">43 pièces, dont un bloc de plastique qui fait de la lumière</h2>
                </div>
                <p className="m4-texte">
                  Le cœur du détecteur est un scintillateur : un pavé de plastique de 5 cm de côté qui émet un éclair bleu quand une particule le traverse. Un photomultiplicateur au silicium, grand comme un ongle, voit cet éclair. Le reste de la carte l&apos;amplifie, le compte et l&apos;affiche. Presque tout se soude en composants traversants, les plus faciles à réussir.
                </p>
                <ul className="rows m4-liste">
                  <li><span className="rows__name">Scintillateur plastique <span className="m4-cote">50 × 50 × 10 mm</span></span></li>
                  <li><span className="rows__name">Photomultiplicateur au silicium <span className="m4-cote">6 × 6 mm</span>, livré sur sa plaquette</span></li>
                  <li><span className="rows__name">Carte deux couches <span className="m4-cote">100 × 60 mm</span>, sérigraphiée</span></li>
                  <li><span className="rows__name">Microcontrôleur RP2040, écran OLED, lecteur microSD</span></li>
                </ul>
                <div className="btn-row m4-action">
                  <a className="btn btn--primary" href={`${BASE}/nomenclature`}>Consulter la liste des pièces<Fleche /></a>
                </div>
              </div>
              <div className="span-6 start-7">
                <div className="frame frame--photo m4-photo">
                  <img
                    className="frame__img"
                    src={`${IMG}/photo-f655329-960.webp`}
                    srcSet={`${IMG}/photo-f655329-500.webp 500w, ${IMG}/photo-f655329-960.webp 960w, ${IMG}/photo-f655329.webp 1280w`}
                    sizes="(max-width: 639px) 150vw, 50vw"
                    width={1280}
                    height={883}
                    alt="Résistances, condensateurs, diodes et circuits intégrés alignés sur une surface grise à côté d'une règle"
                    loading="lazy"
                    data-source="stand-in"
                    data-subject="composants électroniques triés"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. L'ASSEMBLAGE */}
        <section className="section" id="assemblage" aria-labelledby="assemblage-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="assemblage-h">Trois heures de soudure en six étapes</h2>
              <p>Le guide avance pièce par pièce et vous fait mesurer à chaque étape avant de continuer. Si vous savez souder une résistance sans pont d&apos;étain, vous savez monter Nova-µ.</p>
            </div>
            <div className="frame frame--photo m4-bande">
              <img
                className="frame__img"
                src={`${IMG}/photo-f190638329-960.webp`}
                srcSet={`${IMG}/photo-f190638329-960.webp 960w, ${IMG}/photo-f190638329.webp 1280w`}
                sizes="(max-width: 639px) 190vw, 100vw"
                width={1280}
                height={871}
                alt="Deux mains tiennent un fer à souder au-dessus d'une plaquette posée sur un tapis bleu"
                loading="lazy"
                data-source="stand-in"
                data-subject="mains qui soudent une carte"
              />
            </div>
            <ol className="m4-etapes">
              {ETAPES.map((e) => (
                <li key={e.n}>
                  <span className="m4-num">{e.n}</span>
                  <span className="m4-etape__titre">{e.titre}</span>
                  <span className="m4-cote">{e.minutes} min</span>
                </li>
              ))}
            </ol>
            <div className="btn-row m4-action">
              <a className="btn btn--primary" href={`${BASE}/assemblage`}>Suivre le guide d&apos;assemblage<Fleche /></a>
            </div>
          </div>
        </section>

        {/* 5. LES EXPÉRIENCES */}
        <section className="section" id="experiences" aria-labelledby="experiences-h">
          <div className="wrap">
            <div className="grid m4-split">
              <div className="span-6">
                <div className="section-head">
                  <h2 id="experiences-h">Trois expériences pour une classe de physique</h2>
                </div>
                <div className="tabs" role="tablist" aria-label="Les trois expériences">
                  <button className="tab" role="tab" id="t-compter" aria-controls="v-compter" aria-selected="true" type="button">Compter</button>
                  <button className="tab" role="tab" id="t-incliner" aria-controls="v-incliner" aria-selected="false" type="button" tabIndex={-1}>Incliner</button>
                  <button className="tab" role="tab" id="t-superposer" aria-controls="v-superposer" aria-selected="false" type="button" tabIndex={-1}>Superposer</button>
                </div>
                <div className="m4-volets">
                  <div role="tabpanel" id="v-compter" aria-labelledby="t-compter" tabIndex={0}>
                    <p className="m4-texte"><b>Compter.</b> Laissez tourner dix minutes. Vous devriez lire autour de <span className="m4-cote">250</span> coups. Recommencez : le total change. Ce n&apos;est pas une panne, c&apos;est le hasard, et il se mesure.</p>
                    <ul className="rows m4-liste">
                      <li><span className="rows__name">Durée du relevé</span><span className="rows__value m4-cote">10 min</span></li>
                      <li><span className="rows__name">Total attendu</span><span className="rows__value m4-cote">≈ 250 coups</span></li>
                      <li><span className="rows__name">Écart typique d&apos;un relevé à l&apos;autre</span><span className="rows__value m4-cote">≈ 16 coups</span></li>
                    </ul>
                  </div>
                  <div role="tabpanel" id="v-incliner" aria-labelledby="t-incliner" tabIndex={0} hidden>
                    <p className="m4-texte"><b>Incliner.</b> Les muons tombent surtout à la verticale. Penchez le détecteur : le taux baisse comme le carré du cosinus de l&apos;angle.</p>
                    <Inclinaison />
                  </div>
                  <div role="tabpanel" id="v-superposer" aria-labelledby="t-superposer" tabIndex={0} hidden>
                    <p className="m4-texte"><b>Superposer.</b> Empilez deux détecteurs et reliez-les. Seule une particule qui traverse les deux est comptée. La radioactivité ambiante, qui ne touche qu&apos;un détecteur à la fois, disparaît du relevé.</p>
                    <svg className="m4-pile" viewBox="0 0 320 150" role="img" aria-label="Deux détecteurs empilés : une trajectoire de muon les traverse tous les deux et est comptée, une trajectoire courte n'en touche qu'un et est ignorée">
                      <rect x="90" y="30" width="140" height="28" rx="4" className="m4-pile__d" />
                      <rect x="90" y="92" width="140" height="28" rx="4" className="m4-pile__d" />
                      <path d="M160 4v142" className="m4-pile__trace" />
                      <path d="M155 138l5 8 5-8" className="m4-pile__trace" />
                      <path d="M58 70v36" className="m4-pile__perdue" />
                      <text x="168" y="19" className="m4-pile__txt">compté</text>
                      <text x="12" y="62" className="m4-pile__txt m4-pile__txt--sourd">ignoré</text>
                    </svg>
                  </div>
                </div>
              </div>
              <div className="span-6 start-7">
                <div className="frame frame--photo m4-photo m4-photo--carre">
                  <img
                    className="frame__img"
                    src={`${IMG}/photo-f64742842-960.webp`}
                    srcSet={`${IMG}/photo-f64742842-500.webp 500w, ${IMG}/photo-f64742842-960.webp 960w`}
                    sizes="(max-width: 639px) 188vw, 50vw"
                    width={1280}
                    height={853}
                    alt="Un étudiant de profil règle un instrument de mesure sur une paillasse de laboratoire"
                    loading="lazy"
                    data-source="stand-in"
                    data-subject="élève devant un montage de laboratoire"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. PLANS OUVERTS : le moment iris-opens (la section passe sur le fond clair) */}
        <section className="section ground-inverse" id="plans" aria-labelledby="plans-h" data-moment="iris-opens" data-moment-opts='{"from": "base"}'>
          <div className="wrap">
            <div className="grid m4-split">
              <div className="span-5">
                <div className="section-head">
                  <h2 id="plans-h">Des plans ouverts et une carte qui se répare</h2>
                </div>
                <p className="m4-texte">
                  Le schéma, le tracé de la carte et le programme sont publiés sous licence libre. Chaque pièce porte son repère sur la carte et dans la liste ; une pièce grillée se remplace pour quelques sous. L&apos;appareil enregistre ses relevés sur une carte microSD, en simple texte, lisibles par n&apos;importe quel tableur.
                </p>
                <p className="m4-action"><a className="link" href={`${BASE}/nomenclature`}>Voir la liste des repères</a></p>
              </div>
              <div className="span-6 start-7">
                <div className="frame frame--photo m4-photo">
                  <img
                    className="frame__img"
                    src={`${IMG}/photo-f162787430-960.webp`}
                    srcSet={`${IMG}/photo-f162787430-500.webp 500w, ${IMG}/photo-f162787430-960.webp 960w, ${IMG}/photo-f162787430.webp 1280w`}
                    sizes="(max-width: 639px) 100vw, 50vw"
                    width={1280}
                    height={853}
                    alt="Cartes électroniques, oscilloscope et sondes sur un établi bleu"
                    loading="lazy"
                    data-source="stand-in"
                    data-subject="établi avec cartes et oscilloscope"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7. RÉSERVER */}
        <section className="section ground-brand" id="reserver" aria-labelledby="reserver-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="reserver-h">Réservez votre trousse</h2>
              <p>Les trousses partent par lots. Réservez la vôtre ; vous ne payez rien aujourd&apos;hui.</p>
            </div>
            <Reserver
              photo={
                <div className="frame frame--photo m4-photo m4-photo--bande">
                  <img
                    className="frame__img"
                    src={`${IMG}/photo-f71263049-960.webp`}
                    srcSet={`${IMG}/photo-f71263049-500.webp 500w, ${IMG}/photo-f71263049-960.webp 960w`}
                    sizes="(max-width: 639px) 100vw, 50vw"
                    width={960}
                    height={640}
                    alt="Carte électronique verte très dense, vue de dessus, avec ses composants de surface"
                    loading="lazy"
                    data-source="stand-in"
                    data-subject="carte électronique vue d'ensemble, autre lumière"
                  />
                </div>
              }
            />
          </div>
        </section>
      </main>
      <Pied />
      <nav className="actionbar" aria-label="Action rapide">
        <a className="btn btn--primary" href="#reserver">Réserver une trousse</a>
      </nav>
    </>
  );
}
