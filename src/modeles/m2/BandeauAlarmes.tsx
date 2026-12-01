"use client";
import Link from "next/link";
import { Tooltip } from "radix-ui";
import { usePoste } from "./Poste";
import { Pastille } from "./Ui";
import { NOM_AFFICHE, alarmeMajeure, compteurs, heureTexte } from "./logique";

export function BandeauAlarmes() {
  const { etat } = usePoste();
  const maj = alarmeMajeure(etat);
  const n = compteurs(etat);
  const ilote = etat.dj["52-R"] === "ouvert";
  return (
    <header className="p2-alarmes" role="region" aria-label="Bandeau d'alarmes">
      <Link href="/modele-2/alarmes" className="p2-alarme-courante" aria-label={maj ? `Alarme non acquittée : ${maj.message}` : "Aucune alarme non acquittée, ouvrir les alarmes"}>
        {maj ? (
          <>
            <span className="p2-clignote"><Pastille prio={maj.prio} /></span>
            <span className="p2-alarme-texte">{maj.heure} {maj.appareil} {maj.message}</span>
          </>
        ) : (
          <span className="p2-alarme-texte calme">AUCUNE ALARME NON ACQUITTÉE</span>
        )}
      </Link>
      <span className="p2-compteurs" aria-label="Compteurs d'alarmes non acquittées">
        <span>P1 <b>{n.p1}</b></span><span>P2 <b>{n.p2}</b></span><span>P3 <b>{n.p3}</b></span>
      </span>
      <Tooltip.Provider delayDuration={150}>
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <span className={`p2-etat${ilote ? " ilote" : ""}`} tabIndex={0}>{ilote ? "ÎLOTÉ" : "RACCORDÉ"}</span>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content className="p2-info" sideOffset={4}>
              {ilote ? "Le microréseau est séparé du réseau principal et vit sur ses propres sources." : "Le microréseau est relié au réseau principal par le disjoncteur 52-R."}
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </Tooltip.Provider>
      <span className="p2-horloge" aria-label="Horloge simulée">{heureTexte(etat.t)}</span>
      <span className="p2-operateur">OPÉRATEUR : {NOM_AFFICHE}</span>
    </header>
  );
}
