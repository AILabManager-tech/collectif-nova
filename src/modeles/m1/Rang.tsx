"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Un paragraphe et, s'il y en a une, sa note de marge.
 * Large : la note reste ouverte dans la marge. Étroit : elle se replie sous le paragraphe.
 */
export function Rang({
  texte,
  note,
  n,
  lettrine,
}: {
  texte: string;
  note?: string;
  n?: number;
  lettrine?: boolean;
}) {
  const [ouvert, setOuvert] = useState(true);
  const resume = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!note) return;
    const m = window.matchMedia("(min-width: 900px)");
    setOuvert(m.matches);
    const f = () => setOuvert(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [note]);

  return (
    <div className="m1-rang">
      <p className={lettrine ? "m1-lettrine" : undefined}>
        {texte}
        {note && (
          <a
            className="m1-appel"
            href={`#note-${n}`}
            aria-label={`Note ${n}`}
            onClick={(e) => {
              e.preventDefault();
              setOuvert(true);
              resume.current?.focus();
            }}
          >
            {n}
          </a>
        )}
      </p>
      {note && (
        <details
          className="m1-note"
          id={`note-${n}`}
          open={ouvert}
          onToggle={(e) => setOuvert(e.currentTarget.open)}
        >
          <summary ref={resume}>Note {n}</summary>
          <p>
            <span className="m1-note-n" aria-hidden="true">{n}</span> {note}
          </p>
        </details>
      )}
    </div>
  );
}
