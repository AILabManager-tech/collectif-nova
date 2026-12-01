import type { Metadata } from "next";
import { Guide } from "@/modeles/m4/Guide";
import { Entete, Pied } from "@/modeles/m4/Nav";

export const metadata: Metadata = {
  title: "Guide d'assemblage de Nova-µ : six étapes, trois heures",
  description: "Cochez chaque geste du montage du détecteur de muons ; la page retient où vous en êtes dans votre navigateur.",
};

export default function Page() {
  return (
    <>
      <Entete actif="assemblage" />
      <main id="contenu" tabIndex={-1}>
        <section className="section m4-page" aria-labelledby="guide-h">
          <div className="wrap">
            <div className="section-head">
              <h1 id="guide-h" className="m4-h1">Guide d&apos;assemblage de Nova-µ</h1>
              <p className="m4-texte">Six étapes, trois heures. Cochez chaque geste : la page retient où vous en êtes.</p>
            </div>
            <Guide />
          </div>
        </section>
      </main>
      <Pied />
    </>
  );
}
