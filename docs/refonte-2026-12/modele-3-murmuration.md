# Modèle 3 : Murmuration

Genre : simulateur plein écran. Mode Impeccable : Expérience (le visiteur est dans l'œuvre, l'interface s'efface).
Sujet : l'intelligence d'essaim. Des centaines d'agents qui ne suivent que trois règles locales, et un ordre d'ensemble qui apparaît sans chef.
Public fictif : élèves du cégep, enseignants, curieux.
Route : `/modele-3` (un seul écran). Dossiers : `src/modeles/m3/`, `src/app/(m3)/`.
Données : `donnees/m3-prereglages.json`. Couleurs : clé `m3` de `donnees/jetons.json`.

## 1. Ce que le visiteur fait

Il arrive sur une toile noire où 400 agents volent déjà. Il attrape un curseur, monte l'alignement, et voit le nuage se mettre en vol groupé. Il lâche un prédateur, pose des obstacles, change d'espèce (étourneaux, poissons, moucherons, robots). S'il veut aller plus loin, trois expériences guidées lui font mesurer ce qu'il voit, jusqu'à tracer lui-même une courbe de transition ordre-désordre.

Aucune page, aucun menu, presque aucun texte. Tout se passe sur la toile.

## 2. Direction visuelle

- **Scène d'usage** : un écran de classe ou un portable, dans le noir de préférence ; on regarde, on touche.
- **Palette** : fond #050505 ; panneaux sur surface #131313 à 78 % d'opacité avec flou d'arrière-plan de 12 px (effet utile : on continue de voir la nuée derrière le panneau) ; surélevé #202020 ; bordure #6E6E6E ; texte #F5F5F0 ; secondaire #A9A9A1 ; accent lime #C6F432 ; prédateur magenta #FF3D9A. Rien d'autre.
- **Agents** : triangles isocèles de 9 px orientés dans leur direction, lime. Option "traînées" : la toile s'efface à 12 % par image au lieu de 100 %. Prédateur : triangle de 18 px magenta. Obstacle : disque #202020 à contour #6E6E6E. Rayon de perception de l'agent survolé : cercle fin #A9A9A1.
- **Typographie** (Google Fonts, licence OFL) : Bricolage Grotesque seule, en police variable. Titre : graisse 800, largeur 100, `clamp(2.5rem, 8vw, 5.5rem)`, interlettrage -0,03em. Étiquettes et texte : graisse 500, largeur condensée 75, 15 px. Chiffres des mesures : graisse 700, chiffres tabulaires.
- **Aucune grille** : la toile occupe `calc(100dvh - var(--nova-bandeau))` sur toute la largeur. Les panneaux flottent, se déplacent à la souris ou au doigt, et se rangent (position mémorisée, clés `nova-m3-*`).
- **Bouton** : une pastille ronde de 48 px, icône Phosphor pleine seule, fond #202020, bordure 1 px #6E6E6E. Survol : la pastille grossit à 52 px (ressort). Active : fond lime, icône #050505. Enfoncée : 44 px. Chaque pastille a un nom accessible et une infobulle (le nom + sa touche).
- **Curseur** : c'est le seul contrôle de saisie. Curseur élastique : la piste s'étire quand on tire au-delà des bornes puis revient. Piste #6E6E6E de 6 px, partie remplie lime, poignée ronde de 22 px #F5F5F0. Valeur affichée à droite. Flèches au clavier, pas de 0,05.
- **Panneau** : coins de 20 px, bordure 1 px #6E6E6E, barre de titre de 40 px qui sert de poignée de déplacement, bouton de fermeture rond.
- **Sélection de texte** : fond lime, texte #050505. Focus : anneau lime de 2 px décalé de 3 px.

## 3. Navigation : la palette d'outils

Une colonne de pastilles rondes, flottante, posée à droite au milieu de la hauteur, déplaçable par sa petite poignée du haut. Pas de libellé visible (infobulles).

| Pastille | Icône Phosphor | Touche | Effet |
|---|---|---|---|
| Lecture / pause | `Play` / `Pause` | Espace | arrête ou relance la simulation |
| Relancer | `ArrowCounterClockwise` | R | redistribue les agents au hasard |
| Prédateur | `Bird` | P | le prochain clic sur la toile lâche un prédateur (3 au plus) |
| Obstacle | `Circle` | O | le prochain glissé sur la toile dessine un obstacle rond |
| Gomme | `Eraser` | G | clic sur un prédateur ou un obstacle : il disparaît |
| Réglages | `SlidersHorizontal` | , | ouvre ou ferme le panneau Réglages |
| Mesures | `ChartLine` | M | ouvre ou ferme le panneau Mesures |
| Expériences | `Flask` | E | ouvre ou ferme le panneau Expériences |
| Savoir | `BookOpen` | ? | ouvre ou ferme le panneau Savoir |

Flèches haut et bas : préréglage précédent ou suivant. Échap : ferme le panneau qui a le focus, puis annule l'outil en cours.
Sur téléphone : la palette devient une rangée en bas de l'écran, les panneaux des tiroirs qui montent du bas (hauteur maximale 60 % de l'écran).

## 4. Mouvement

- La toile tourne en continu à 60 images par seconde (`requestAnimationFrame`, toile 2D, densité de pixels plafonnée à 2).
- Motion (licence MIT) : ressorts sur les pastilles, les panneaux (ouverture depuis leur pastille, déplacement avec inertie) et rien d'autre.
- Un seul moment écrit : à l'arrivée, le titre "Murmuration" est posé en bas à gauche, en très grand, et les agents contournent ses lettres comme un obstacle. Au premier geste du visiteur, le titre se réduit en une petite étiquette en bas à gauche et libère l'espace.
- Étincelles au clic (React Bits "Click Spark", lime) quand on lâche un prédateur ou pose un obstacle.
- `prefers-reduced-motion` : la simulation démarre en pause sur une image fixe de nuée déjà formée ; la pastille Lecture est mise en avant ; aucun ressort, aucune étincelle.
- Onglet en arrière-plan : la simulation s'arrête d'elle-même.

## 5. Panneaux et textes, prêts à coller

### Titre d'arrivée

- Titre (h1) : `Murmuration`
- Ligne : `Trois règles. Aucun chef. Attrape un curseur.`

### Panneau Réglages

Titre : `Réglages`

Sélecteur `Espèce` (rangée de 5 puces rondes à texte, une seule active) : `Étourneaux` · `Poissons` · `Moucherons` · `Désordre` · `Kilobots`

| Curseur | Bornes | Départ | Aide (texte secondaire sous le curseur) |
|---|---|---|---|
| `Séparation` | 0 à 2 | 1,2 | `Ne pas se rentrer dedans.` |
| `Alignement` | 0 à 2 | 1,0 | `Aller dans le même sens que ses voisins.` |
| `Cohésion` | 0 à 2 | 0,8 | `Rester près du groupe.` |
| `Bruit` | 0 à 1 | 0,10 | `La part de hasard dans chaque décision.` |
| `Portée du regard` | 20 à 120 px | 60 | `Jusqu'où un agent voit.` |
| `Vitesse` | 1 à 6 | 3 | |
| `Nombre d'agents` | 50 à 1 500 | 400 | |

Deux bascules (deux pastilles à texte, l'active en lime) :

- `Voisins` : `à portée de regard` | `les 7 plus proches` ; aide : `Les étourneaux ne regardent pas à une distance fixe : chacun suit ses six ou sept plus proches voisins, que la nuée soit serrée ou étirée.`
- `Bords` : `monde sans bord` | `murs`

Une case : `Traînées`

### Panneau Mesures

Titre : `Mesures`

- `Ordre` : valeur de 0,00 à 1,00 en grand, et son tracé en direct sur les 30 dernières secondes (axe 0 à 1). Aide : `0 : chacun va de son côté. 1 : tous volent dans le même sens.`
- `Groupes` : nombre entier. Aide : `Combien de nuées séparées.`
- `Distance au voisin` : en pixels, une décimale.
- `Agents` : nombre. `Images par seconde` : nombre.

### Panneau Expériences

Titre : `Expériences`. Trois étapes dans un pas-à-pas (React Bits "Stepper") ; chacune a un énoncé, une pastille ronde (icône `Play`, nom accessible "Commencer"), un état `Réussi` avec une phrase de conclusion.

**1. Fais naître l'ordre**
Énoncé : `On part du chaos : l'alignement est à zéro. Monte-le doucement et regarde la mesure d'ordre. Tiens-la au-dessus de 0,90 pendant cinq secondes.`
Mise en place : préréglage Désordre, panneaux Réglages et Mesures ouverts.
Réussite : ordre > 0,90 pendant 5 s.
Conclusion : `Tu n'as nommé aucun chef et dessiné aucune trajectoire. Tu as changé une règle locale, et le groupe entier s'est organisé. C'est ça, l'émergence.`

**2. Trace la transition**
Énoncé : `Ici c'est la machine qui tourne le bouton. Elle va monter le bruit par paliers, de 0 à 1, et mesurer l'ordre à chaque palier. Regarde la courbe se dessiner.`
Mise en place : modèle de Vicsek (voir 6.3), 600 agents ; 11 paliers de bruit (0,0 à 1,0), 6 s chacun ; un point par palier sur un graphique ordre en fonction du bruit.
Réussite : les 11 points sont tracés.
Conclusion : `La courbe ne descend pas en pente douce : elle tient, puis elle tombe. En dessous d'un certain bruit, le groupe est ordonné ; au-dessus, il ne l'est plus. Les physiciens appellent ça une transition de phase, comme la glace qui fond. Tamás Vicsek l'a montré en 1995.`

**3. Lâche un prédateur**
Énoncé : `Choisis les étourneaux, attends que la nuée se forme, puis lâche un prédateur au milieu. Compte les groupes.`
Réussite : au moins 3 groupes pendant 3 s après le lâcher.
Conclusion : `La nuée s'ouvre, se scinde, se referme derrière le prédateur. Aucun oiseau n'a vu toute la scène ; chacun a seulement fui et suivi ses voisins.`

### Panneau Savoir

Titre : `Ce que tu regardes`

`En 1986, l'informaticien Craig Reynolds cherche à animer des oiseaux pour le cinéma sans dessiner chaque trajectoire. Il donne à chaque oiseau trois règles : ne pas heurter ses voisins, voler dans le même sens qu'eux, rester près d'eux. Il appelle ses créatures des "boids". Le résultat, publié en 1987, ressemble à s'y méprendre à un vrai vol.`

`Les vrais oiseaux font un peu autrement. En filmant des nuées d'étourneaux au-dessus de Rome, une équipe de physiciens a montré en 2008 que chaque oiseau suit ses six ou sept plus proches voisins, quelle que soit leur distance. C'est ce qui permet à la nuée de s'étirer sans se déchirer.`

`L'idée a quitté les écrans. En 2014, à Harvard, 1 024 petits robots à quelques dollars pièce, les Kilobots, se sont assemblés en étoile et en lettres sans qu'aucun ne connaisse le plan d'ensemble. Chacun ne parlait qu'à ses voisins.`

`Partout la même leçon : des règles simples, appliquées de proche en proche, suffisent à produire un comportement de groupe qu'aucun individu ne commande.`

Pied du panneau : `Sources : C. Reynolds, SIGGRAPH 1987 ; T. Vicsek et coll., 1995 ; M. Ballerini et coll., 2008 ; M. Rubenstein, A. Cornejo et R. Nagpal, Science, 2014. Site d'essai.`

### Annonces (lecteur d'écran, `aria-live`)

`Simulation en pause.` · `Simulation relancée.` · `Prédateur lâché.` · `Obstacle posé.` · `Expérience réussie.` · `Préréglage : {nom}.`

Résumé textuel de la toile (`aria-label`, mis à jour toutes les 5 s) : `{n} agents, ordre {valeur}, {g} groupes.`

## 6. Le calcul

### 6.1 Pas de simulation (modèle de Reynolds)

Pour chaque agent, à chaque image :

1. Trouver ses voisins : soit tous ceux à moins de `portée` (en tenant compte d'un champ de vision de 270°), soit ses 7 plus proches. Recherche par grille spatiale (cases de la taille de la portée) pour tenir 1 500 agents.
2. Trois vecteurs : `séparation` = somme des vecteurs qui l'éloignent des voisins à moins de 0,4 × portée, pondérés par 1/distance ; `alignement` = vitesse moyenne des voisins moins la sienne ; `cohésion` = direction du centre des voisins.
3. Accélération = poids × vecteurs, bornée ; ajouter le bruit : rotation de la vitesse d'un angle au hasard dans ±(bruit × 45°).
4. Fuite : un prédateur à moins de 150 px ajoute une force d'éloignement de poids 3. Répulsion des obstacles et, en mode murs, des bords.
5. Vitesse bornée entre 0,5 × et 1 × la vitesse réglée. Position mise à jour ; en monde sans bord, sortie d'un côté = entrée de l'autre.

Prédateur : vise le centre du groupe le plus proche, à 1,3 × la vitesse des agents.

### 6.2 Mesures

- Ordre (polarisation) : longueur de la moyenne des vecteurs vitesse unitaires, de 0 à 1.
- Groupes : composantes connexes du graphe "à moins de la portée", recalculées toutes les 30 images ; un groupe compte au moins 5 agents.
- Distance au voisin : moyenne de la distance au plus proche voisin.

### 6.3 Modèle de Vicsek (expérience 2)

Vitesse constante ; à chaque pas, chaque agent prend la direction moyenne de ses voisins à portée (lui compris), plus un angle au hasard dans ±(bruit × 180°). Pas de séparation ni de cohésion.

## 7. Composants

| Besoin | Source | Licence |
|---|---|---|
| Curseur élastique | React Bits, "Elastic Slider" (https://reactbits.dev) | MIT + Commons Clause |
| Compteur des mesures | React Bits, "Counter" | MIT + Commons Clause |
| Pas-à-pas des expériences | React Bits, "Stepper" | MIT + Commons Clause |
| Étincelles au clic | React Bits, "Click Spark" | MIT + Commons Clause |
| Ressorts, glisser-déposer des panneaux | Motion (https://motion.dev) | MIT |
| Icônes | Phosphor, style plein (`@phosphor-icons/react`) | MIT |
| Toile, palette d'outils, panneaux, tracés | écrits dans le modèle | sans objet |

La clause "Commons" de React Bits interdit de revendre ou redistribuer les composants eux-mêmes ; s'en servir dans un site est permis. Les composants React Bits se copient dans `src/modeles/m3/bits/` et se recolorent aux jetons du modèle.

## 8. Critères d'acceptation

- [ ] La toile remplit la fenêtre sous le bandeau, à toute taille, sans barre de défilement.
- [ ] 400 agents à 60 images par seconde sur un portable ordinaire ; 1 500 agents au-dessus de 30.
- [ ] Les 7 curseurs, les 2 bascules et les 5 espèces changent le comportement à vue d'œil.
- [ ] Prédateur, obstacle, gomme : posés et retirés à la souris, au doigt et au clavier (l'outil actif se place au centre avec Entrée).
- [ ] Les 3 expériences se réussissent pour vrai et affichent leur conclusion.
- [ ] Panneaux déplaçables, position mémorisée, fermeture à Échap.
- [ ] Mouvement réduit : départ en pause, image fixe.
- [ ] Tests de logique pure : ordre = 1 pour des vitesses identiques, proche de 0 pour des vitesses au hasard (2 000 agents, < 0,1) ; avec alignement seul et bruit nul, l'ordre dépasse 0,95 en moins de 600 pas ; les 7 plus proches voisins sont bien 7 ; en monde sans bord, aucun agent hors de la toile.
- [ ] Aucun champ texte, aucun bouton rectangulaire, aucune police autre que Bricolage Grotesque.
