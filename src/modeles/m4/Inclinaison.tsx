"use client";
import { useId, useState } from "react";
import { decimale, tauxIncline } from "./logique";

/** Curseur d'angle de 0° à 90° : le détecteur de profil s'incline, la lecture suit 25 × cos² de l'angle. */
export function Inclinaison() {
  const [angle, setAngle] = useState(0);
  const id = useId();
  const taux = tauxIncline(angle);
  return (
    <div className="m4-incline">
      <svg className="m4-incline__vue" viewBox="0 0 320 180" role="img" aria-label={`Vue de profil du détecteur incliné à ${angle} degrés, flèches de muons tombant à la verticale`}>
        {[60, 120, 180, 240, 300].map((x) => (
          <g key={x} className="m4-flux">
            <path d={`M${x} 6v28`} />
            <path d={`M${x - 4} 28l4 6 4-6`} />
          </g>
        ))}
        <line x1="20" y1="168" x2="300" y2="168" className="m4-sol" />
        <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: "160px 110px" }} className="m4-boitier">
          <rect x="100" y="94" width="120" height="32" rx="4" className="m4-boitier__corps" />
          <rect x="112" y="100" width="64" height="20" rx="2" className="m4-boitier__plastique" />
          <rect x="182" y="100" width="28" height="20" rx="2" className="m4-boitier__carte" />
        </g>
        <text x="20" y="152" className="m4-incline__angle">{angle}°</text>
      </svg>
      <div className="m4-incline__reglage">
        <label htmlFor={id}>Angle d&apos;inclinaison</label>
        <input
          id={id}
          type="range"
          min={0}
          max={90}
          step={1}
          value={angle}
          onChange={(e) => setAngle(Number(e.target.value))}
          aria-valuetext={`${angle} degrés`}
        />
        <p className="m4-incline__lecture" aria-live="polite">
          Taux attendu : <b>{decimale(taux)}</b> par minute
        </p>
      </div>
    </div>
  );
}
