import type { Metadata } from "next";
import { Entete, Pied } from "@/modeles/m4/Nav";
import { Nomenclature } from "@/modeles/m4/Nomenclature";

export const metadata: Metadata = {
  title: "Liste des pièces de Nova-µ : 43 pièces, par famille",
  description: "Les 43 pièces de la trousse, avec leur repère imprimé sur la carte : recherche, filtres par famille et tri.",
};

export default function Page() {
  return (
    <>
      <Entete actif="pieces" />
      <main id="contenu" tabIndex={-1}>
        <section className="section m4-page" aria-labelledby="pieces-h">
          <div className="wrap">
            <div className="section-head">
              <h1 id="pieces-h" className="m4-h1">Liste des pièces de Nova-µ</h1>
              <p className="m4-texte">43 pièces, classées par famille. Le repère est celui imprimé sur la carte.</p>
            </div>
            <Nomenclature />
          </div>
        </section>
      </main>
      <Pied />
    </>
  );
}
