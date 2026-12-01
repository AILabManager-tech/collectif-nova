"use client";

import { useState } from "react";
import { IconCheck, IconCopy } from "@tabler/icons-react";
import { Bouton } from "./Bouton";

/** Écrit dans le presse-papiers ; repli sur la sélection de texte quand l'API est refusée. */
export async function copierTexte(texte: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texte);
    return true;
  } catch {
    try {
      const t = document.createElement("textarea");
      t.value = texte;
      t.setAttribute("readonly", "");
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      const ok = document.execCommand("copy");
      t.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/** Commande à copier : bloc de code en creux et pilule "Copier". */
export function BlocCommande({ titre, commande, onCopie }: { titre: string; commande: string; onCopie?: (ok: boolean) => void }) {
  const [copie, setCopie] = useState(false);
  return (
    <div className="m5-bloc">
      <div className="m5-bloc-tete">
        <span className="m5-bloc-titre">{titre}</span>
        <Bouton
          icone={copie ? <IconCheck size={16} stroke={1.5} aria-hidden="true" /> : <IconCopy size={16} stroke={1.5} aria-hidden="true" />}
          onClick={async () => {
            const ok = await copierTexte(commande);
            onCopie?.(ok);
            setCopie(ok);
            setTimeout(() => setCopie(false), 1800);
          }}
        >
          {copie ? "Copié" : "Copier"}
        </Bouton>
      </div>
      <pre className="m5-bloc-code" tabIndex={0} aria-label={`${titre} : ${commande}`}>{commande}</pre>
    </div>
  );
}
