# Modèle 2 : Poste Nova

Genre : tableau de bord de salle de commande. Mode Impeccable : Opérer (surveillance continue).
Sujet : la conduite d'un microréseau électrique, un réseau local qui peut se détacher du grand réseau (îlotage) et tenir seul sur ses propres sources.
Public fictif : l'opérateur de garde du microréseau du Collectif Nova.
Routes : `/modele-2` (vue d'ensemble), `/modele-2/unifilaire`, `/modele-2/alarmes`, `/modele-2/tendances`, `/modele-2/journal`. Dossiers : `src/modeles/m2/`, `src/app/(m2)/`.
Données : `donnees/m2-reseau.json`. Couleurs : clé `m2` de `donnees/jetons.json`.

Tout le réseau est inventé. Les réglages affichés sont ceux d'un exemple, pas ceux d'une norme : n'écrire nulle part qu'ils viennent d'une norme d'un distributeur.

## 1. Ce que l'opérateur fait

Il surveille l'équilibre entre production et charge, il manœuvre des disjoncteurs sur le schéma unifilaire, il acquitte des alarmes, il relit le journal. Le parcours qui montre tout :

1. Vue d'ensemble : le microréseau est raccordé, tout est normal, presque rien n'est en couleur.
2. Unifilaire : il sélectionne le disjoncteur de raccordement 52-R, demande l'ouverture, exécute. Le microréseau passe en îlot ; la batterie prend la charge ; la fréquence glisse un peu.
3. Il baisse l'ensoleillement (ou avance l'heure vers le soir) : la batterie ne suffit plus, le diesel démarre, puis le délestage ouvre un départ de priorité 3. Des alarmes arrivent.
4. Alarmes : il acquitte.
5. Unifilaire : il referme 52-R. La fermeture n'est permise que si le synchronoscope est dans la fenêtre. Retour à la normale ; le journal a tout consigné.

## 2. Direction visuelle : écran de conduite à haute performance (ISA-101)

Principe repris de la norme ISA-101 et de la pratique des salles de commande : **fond gris neutre, équipements sans couleur en état normal, couleur réservée à l'anormal**. Un écran calme veut dire que tout va bien. C'est le seul modèle clair du site, et il n'est jamais blanc.

- **Palette** : fond #C9CED3, surface #D8DCE0, surélevé #E7EAED, bordure #5A646E, texte #0F1419, secondaire #38414A. Sélection et focus : bleu acier #0B4F8A. Alarmes seulement : priorité 1 rouge #B00020 (carré), priorité 2 jaune #FFD400 (triangle), priorité 3 orange #E8730C (losange), diagnostic magenta #A3157A (cercle). Chaque pastille porte un contour #0F1419 et son chiffre : la couleur n'est jamais seule à porter l'information.
- **États des équipements, sans couleur** : sous tension = trait plein #0F1419 de 3 px ; hors tension = trait #6B747D de 2 px en tirets. Disjoncteur fermé = carré plein ; ouvert = carré vide. Une valeur en défaut de communication s'affiche en italique suivie de "?".
- **Typographie** (Google Fonts, licence OFL) : B612 pour les étiquettes et les titres de tuile ; B612 Mono pour toutes les valeurs (chiffres tabulaires, alignés à droite). B612 a été dessinée pour les écrans de poste de pilotage : ici elle est à sa place. Tailles : étiquettes 11 px en majuscules, interlettrage 0,04em ; valeurs 15 px ; valeur principale d'une tuile 28 px. Aucun titre plus grand que 28 px.
- **Grille** : mosaïque de 12 colonnes, gouttière de 8 px, tuiles jointives. L'écran entier tient dans `calc(100dvh - var(--nova-bandeau))` : aucun défilement de page (seules les tables défilent à l'intérieur de leur tuile).
- **Tuile** : fond "surface", bordure 1 px #5A646E, coins 0, aucune ombre. En-tête de tuile : bandeau de 24 px sur la couche "surélevé", étiquette en majuscules à gauche, unité ou heure de mise à jour à droite.
- **Bouton = touche de commande** : rectangle de 40 px de haut, coins 2 px, bordure 2 px #0F1419, fond "surélevé", étiquette en majuscules B612 700. Survol : fond #FFFFFF. Enfoncé : fond #0F1419, texte #E7EAED. Sélectionné (armé) : bordure 3 px #0B4F8A. Désactivé : bordure en tirets, texte #5A646E, et la raison écrite à côté.
- **Champ numérique** : fond enfoncé #B9BFC6, bordure 1 px, valeur en B612 Mono alignée à droite, unité collée à droite dans une case grise, deux touches "−" et "+" attenantes. Flèches haut et bas au clavier.
- **Icônes** : Lucide (trait 1,5 px) pour les rares pictogrammes d'interface ; les symboles électriques sont dessinés en SVG dans le modèle (liste en 4.2).
- **Sélection de texte** : fond #0B4F8A, texte blanc. Focus : contour 3 px #0B4F8A sans décalage.

## 3. Navigation

- **Bandeau d'alarmes** (36 px, sous le bandeau de la coquille, toujours visible), de gauche à droite : pastille et texte de l'alarme non acquittée la plus prioritaire (clic : ouvre l'écran Alarmes) ; compteurs `P1 0` `P2 1` `P3 2` ; état `RACCORDÉ` ou `ÎLOTÉ` (îloté = texte inversé sur #0F1419) ; horloge simulée `14:20:00` ; `OPÉRATEUR : M. CÔTÉ`.
- **Barre de touches** (48 px, en bas, toujours visible) : `1 VUE D'ENSEMBLE` `2 UNIFILAIRE` `3 ALARMES` `4 TENDANCES` `5 JOURNAL`. La touche de l'écran courant est enfoncée. À droite de la barre : `PAUSE`, vitesse `×1` `×60` `×600`.
- **Clavier** : 1 à 5 changent d'écran ; A acquitte l'alarme sélectionnée ; Entrée exécute une commande armée ; Échap l'annule ; Tab parcourt les appareils de l'unifilaire dans l'ordre électrique (sources, barre, départs).
- Pas de menu, pas de fil d'Ariane, pas de page de réglages.

## 4. Les 5 écrans

### 4.1 Vue d'ensemble (`/modele-2`)

Mosaïque (colonnes sur 12, rangées de hauteur égale) :

| Tuile | Colonnes | Contenu |
|---|---|---|
| BILAN DE PUISSANCE | 1-8, rangée 1 | deux barres horizontales empilées à la même échelle : PRODUCTION (PV, HYDRO, BATTERIE, DIESEL, RÉSEAU) au-dessus, CHARGE (D1 à D4) dessous ; valeurs en kW dans chaque segment ; les segments sont en tons de gris distincts et hachures, pas en couleurs |
| LIEN RÉSEAU | 9-12, rangée 1 | `52-R FERMÉ` · `P ÉCHANGÉE 360 kW IMPORT` · `TENSION 24,9 kV` · `FRÉQUENCE 60,00 Hz` |
| BATTERIE | 1-4, rangée 2 | charge `62 %` sur une jauge linéaire graduée avec la plage permise (10 à 95 %) marquée ; `PUISSANCE 0 kW` ; `AUTONOMIE EN ÎLOT 3 h 28` |
| SOURCES | 5-8, rangée 2 | table : PV, HYDRO, DIESEL · état · kW · % du nominal |
| DÉPARTS | 9-12, rangée 2 | table : D1 à D4 · état · kW · priorité |
| ALARMES ACTIVES | 1-6, rangée 3 | les 5 plus récentes : pastille, heure, appareil, message |
| DERNIÈRES 2 HEURES | 7-12, rangée 3 | 3 courbes en escalier avec leurs axes et la plage normale grisée : CHARGE kW, PV kW, FRÉQUENCE Hz |

### 4.2 Unifilaire (`/modele-2/unifilaire`)

Colonnes 1-9 : le schéma (SVG). Colonnes 10-12 : le panneau de commande, puis la tuile SIMULATION.

Schéma, de haut en bas : les 5 sources, chacune reliée par son disjoncteur à la barre 25 kV horizontale ; sous la barre, les 4 départs avec leur disjoncteur. À côté de chaque appareil : son repère (`52-R`) et sa puissance en kW avec une flèche de sens. Les protections associées sont écrites en petit sous le repère (`27 59 81 25`).

Symboles à dessiner (SVG, trait #0F1419) : disjoncteur (carré, plein = fermé, vide = ouvert), transformateur (deux cercles enlacés), onduleur (rectangle barré d'une diagonale avec "=" et "~"), batterie (traits long et court alternés), alternateur (cercle avec "G"), turbine hydraulique (cercle avec "H"), réseau amont (flèche vers la barre avec le mot RÉSEAU), charge (flèche sortante).

**Commande en deux temps** (sélectionner, puis exécuter) :

1. Clic ou Entrée sur un disjoncteur : il est encadré en bleu acier ; le panneau affiche `SÉLECTIONNÉ : 52-R` · `ÉTAT : FERMÉ` · ses mesures · une touche `OUVRIR` (ou `FERMER`).
2. `OUVRIR` : la commande est armée. Le panneau affiche `OUVRIR 52-R ?` avec deux touches, `EXÉCUTER` et `ANNULER`, et un décompte `10 s`. Sans exécution au bout de 10 s : annulation, ligne au journal.
3. `EXÉCUTER` : le disjoncteur change d'état, les flux se recalculent, une ligne `MANŒUVRE` s'ajoute au journal avec l'heure et l'opérateur.

Rien ne passe par une fenêtre modale : la commande armée vit dans le panneau.

**Interverrouillages** (la touche est désactivée, la raison est écrite sous elle) :

| Manœuvre | Condition de refus | Texte affiché |
|---|---|---|
| Fermer 52-R en îlot | synchronisme hors fenêtre | `FERMETURE REFUSÉE : HORS SYNCHRONISME (25)` |
| Ouvrir 52-B en îlot | la batterie forme le réseau | `OUVERTURE REFUSÉE : LA BATTERIE FORME LE RÉSEAU EN ÎLOT` |
| Fermer 52-G | diesel à l'arrêt | `FERMETURE REFUSÉE : GROUPE À L'ARRÊT` |
| Fermer un départ délesté | fréquence sous 59,8 Hz | `FERMETURE REFUSÉE : FRÉQUENCE BASSE` |

**Synchronoscope** : affiché dans le panneau quand 52-R est ouvert et sélectionné. Trois lignes de valeurs avec leur fenêtre : `ΔF 0,04 Hz (< 0,10)` · `ΔV 1,2 % (< 5,0)` · `ΔΦ 6° (< 10)` et une aiguille sur un cadran à 12 graduations qui tourne à la vitesse du glissement. Les trois dans la fenêtre : la touche `FERMER` devient disponible.

**Tuile SIMULATION** (bandeau de titre hachuré pour dire que ce n'est pas un appareil réel) : `ENSOLEILLEMENT` (curseur 0 à 100 %) · `DÉBIT HYDRO` (champ numérique 0 à 600 kW) · `HEURE` (champ, 0 à 23 h) · touche `SIMULER UNE PANNE DU RÉSEAU` · touche `DÉMARRER LE DIESEL` / `ARRÊTER LE DIESEL` · touche `REMETTRE À L'ÉTAT INITIAL`.

### 4.3 Alarmes (`/modele-2/alarmes`)

Table pleine largeur. Colonnes : `PRIO` (pastille) · `HEURE` · `APPAREIL` · `MESSAGE` · `ÉTAT` · action.
États : `NON ACQUITTÉE` (la ligne clignote à 1 Hz, pastille seulement, pas le texte) · `ACQUITTÉE` · `RETOUR À LA NORMALE` (reste affichée en gris jusqu'à acquittement).
Au-dessus : filtres `TOUTES` `P1` `P2` `P3` `DIAGNOSTIC` ; touche `ACQUITTER LA SÉLECTION` ; compteur `3 ACTIVES · 1 NON ACQUITTÉE`.
État vide : `AUCUNE ALARME ACTIVE.`
Mouvement réduit : pas de clignotement ; la ligne non acquittée porte un cadre épais.

### 4.4 Tendances (`/modele-2/tendances`)

4 graphiques empilés qui partagent l'axe du temps (24 h simulées), courbes en escalier, sans remplissage, sans dégradé, quadrillage fin :
`PUISSANCES kW` (charge, PV, hydro, batterie, réseau, diesel ; distinguées par le style de trait : plein, tirets, pointillés, épais, et par une étiquette en bout de courbe) · `CHARGE DE LA BATTERIE %` (plage 10-95 grisée) · `FRÉQUENCE Hz` (plage 59,8-60,2 grisée) · `TENSION p.u.` (plage 0,95-1,05 grisée).
Un réticule vertical commun suit le pointeur ; la valeur de chaque courbe s'affiche dans une colonne à droite. Touches `2 H` `8 H` `24 H`.

### 4.5 Journal (`/modele-2/journal`)

Table chronologique, la plus récente en haut. Colonnes : `HEURE` · `TYPE` (`MANŒUVRE`, `ALARME`, `SYSTÈME`) · `ÉVÉNEMENT` · `OPÉRATEUR`.
Au-dessus : champ `FILTRER` (texte) ; filtres par type ; touche `EXPORTER EN CSV` (téléchargement local d'un fichier `journal-poste-nova.csv`).

## 5. Le réseau et la simulation

Tout est dans `donnees/m2-reseau.json` : sources, départs, profil de charge sur 24 h, réglages, état initial, alarmes et journal d'exemple.

Le calcul est une fonction pure `pas(etat, dt)` appelée à chaque battement (1 s réelle = 1 s, 1 min ou 10 min simulées selon la vitesse). Règles, dans l'ordre :

1. **Charge** de chaque départ fermé = pointe × profil(heure). Départ ouvert = 0.
2. **PV** = 1 200 × max(0, sin(π × (heure − 6) / 12)) × ensoleillement, si 52-PV est fermé.
3. **Hydro** = débit réglé (0 à 600 kW), si 52-H est fermé.
4. **Raccordé** (52-R fermé) : batterie à 0 kW sauf consigne ; le réseau fournit ou absorbe le reste (`réseau = charge − PV − hydro − batterie − diesel`). Fréquence 60,00 Hz ; tension = 1,00 − 0,02 × charge/2 100 + 0,01 × PV/1 200 p.u.
5. **Îloté** (52-R ouvert) :
   - besoin = charge − PV − hydro − diesel ;
   - la batterie couvre le besoin, bornée à ±1 000 kW, et à 0 en décharge si sa charge est à 10 %, à 0 en recharge si elle est à 95 % ;
   - besoin négatif que la batterie ne peut pas absorber : le PV est écrêté d'autant, alarme P3 `PV : ÉCRÊTAGE` ;
   - fréquence = 60,00 − 0,30 × (batterie / 1 000) Hz (statisme de la batterie) ;
   - déficit restant > 0 : le diesel reçoit un ordre de démarrage (prêt après 30 s simulées, jusqu'à 800 kW) ; tant qu'il reste un déficit, la fréquence perd 0,05 Hz par seconde simulée et par tranche de 100 kW manquants ;
   - fréquence < 59,3 Hz : délestage, ouverture du départ de priorité 3 le plus chargé, alarme P1 ; encore sous 59,3 Hz 5 s plus tard : le suivant ; priorité 2 seulement sous 58,8 Hz ; la priorité 1 (services essentiels) n'est jamais délestée ;
   - déficit nul : la fréquence remonte de 0,1 Hz par seconde vers sa valeur de statisme.
6. **Charge de la batterie** : varie de `− batterie × dt / 2 400 kWh`.
7. **Synchronisme** (52-R ouvert, réseau amont présent) : ΔF = |f − 60|, ΔV = écart de tension en %, ΔΦ avance de `360 × ΔF × dt` degrés (modulo 360).
8. **Autonomie en îlot** affichée = énergie disponible de la batterie (au-dessus de 10 %) ÷ besoin actuel, plafonnée à `> 24 h` ; `SANS OBJET` si le besoin est négatif.

Alarmes générées (texte exact dans le JSON) : perte du réseau, îlotage, sous-fréquence et délestage, charge basse de la batterie (< 20 %, P2), batterie à la limite basse (10 %, P1), diesel en marche (P3), écrêtage PV (P3), départ ouvert par l'opérateur (P3), donnée figée d'un compteur (diagnostic, présente à l'état initial).

## 6. Textes d'interface

Tous les libellés des sections 3 et 4 se collent tels quels. Compléments :

- Titre de l'onglet du navigateur : `Poste Nova · Microréseau`
- Pied discret dans la barre de touches (à droite, 11 px) : `SITE D'ESSAI · RÉSEAU ET DONNÉES INVENTÉS`
- Infobulle du mot ÎLOTÉ : `Le microréseau est séparé du réseau principal et vit sur ses propres sources.`
- Infobulle d'un code de protection : `27 : minimum de tension` · `59 : maximum de tension` · `81 : fréquence` · `50/51 : maximum de courant` · `25 : contrôle de synchronisme` · `32 : retour de puissance`
- Confirmation au journal : `52-R OUVERT SUR COMMANDE` · `52-R FERMÉ SUR COMMANDE` · `COMMANDE ANNULÉE (DÉLAI DÉPASSÉ)` · `COMMANDE ANNULÉE PAR L'OPÉRATEUR`

## 7. Composants

| Besoin | Source | Licence |
|---|---|---|
| Table, ToggleGroup, Tooltip, Slider, ScrollArea, Sheet, Input | shadcn/ui (https://ui.shadcn.com), installés dans `src/modeles/m2/ui` | MIT |
| Graphiques en escalier | Recharts via le composant Chart de shadcn/ui | MIT |
| Pictogrammes d'interface | Lucide | ISC |
| Symboles d'unifilaire, jauge, synchronoscope, barres du bilan | dessinés dans le modèle (SVG) | sans objet |

Rhabillage obligatoire de shadcn/ui : coins 0 à 2 px, aucune ombre, aucune transition de plus de 100 ms, polices B612. Le style par défaut de shadcn/ui ne doit plus se reconnaître.
Le compteur qui "roule" de Magic UI n'est pas repris : une valeur qui change s'affiche simplement, avec un liseré bleu acier de 300 ms autour de la case (seul mouvement admis hors alarme).

## 8. Sur téléphone (390 px)

Un écran de conduite ne se miniaturise pas. Vue réduite honnête : le bandeau d'alarmes, puis les valeurs clés en liste (état, charge, production, batterie, fréquence), puis les alarmes. L'unifilaire est accessible par sa touche et défile horizontalement à taille lisible ; le panneau de commande s'ouvre en volet bas (Sheet). La barre de touches affiche les chiffres seuls.

## 9. Critères d'acceptation

- [ ] 5 écrans, chacun sans défilement de page à 1440×900 et à 1280×720.
- [ ] État normal : aucune couleur vive à l'écran hormis l'alarme de diagnostic d'exemple et le bleu de sélection.
- [ ] Commande en deux temps complète : sélection, armement, exécution, annulation, délai de 10 s, le tout au clavier aussi.
- [ ] Les 4 interverrouillages refusent, avec leur texte.
- [ ] Scénario de la section 1 jouable de bout en bout ; retour à l'état initial par la touche.
- [ ] Alarmes : apparition, clignotement, acquittement, retour à la normale, filtres, compteurs du bandeau exacts.
- [ ] Journal : chaque manœuvre et chaque alarme y sont, filtre texte, export CSV lisible.
- [ ] Tests de logique pure sur `pas()` : bilan nul à chaque pas (production = charge à 1 kW près) ; raccordé à 14 h avec 80 % de soleil : le réseau importe ; îlotage à 19 h sans soleil et sans diesel : délestage d'un départ de priorité 3, jamais de D4 ; batterie jamais sous 10 % ni au-dessus de 95 % ; fermeture de 52-R refusée hors fenêtre.
- [ ] Pastilles d'alarme : forme + chiffre + contour, lisibles en niveaux de gris.
