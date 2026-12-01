"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { IconAlertTriangle } from "@tabler/icons-react";

/** Paire clé : valeur. Étiquette à gauche, contrôle à droite, message sous la ligne. */
export function Champ({ etiquette, children, message, avertissement, htmlFor, idMessage }: {
  etiquette: string; children: ReactNode; message?: string; avertissement?: string; htmlFor?: string; idMessage?: string;
}) {
  return (
    <div className="m5-rangee">
      <label className="m5-rangee-cle" htmlFor={htmlFor}>{etiquette}</label>
      <div className="m5-rangee-val">
        {children}
        {message ? (
          <p className="m5-message m5-message--erreur" id={idMessage} role="alert">
            <IconAlertTriangle size={14} stroke={1.5} aria-hidden="true" /> {message}
          </p>
        ) : avertissement ? (
          <p className="m5-message m5-message--avert" id={idMessage}>
            <IconAlertTriangle size={14} stroke={1.5} aria-hidden="true" /> {avertissement}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** Groupe de saisie en creux : champ avec préfixe ou suffixe attenant. */
export function GroupeSaisie({ id, suffixe, prefixe, invalide, decrit, ...rest }: InputHTMLAttributes<HTMLInputElement> & {
  suffixe?: string; prefixe?: string; invalide?: boolean; decrit?: string;
}) {
  const auto = useId();
  return (
    <div className="m5-saisie" data-invalide={invalide || undefined}>
      {prefixe ? <span className="m5-saisie-pre">{prefixe}</span> : null}
      <input id={id ?? auto} className="m5-champ" aria-invalid={invalide || undefined} aria-describedby={decrit} autoComplete="off" spellCheck={false} {...rest} />
      {suffixe ? <span className="m5-saisie-suf">{suffixe}</span> : null}
    </div>
  );
}
