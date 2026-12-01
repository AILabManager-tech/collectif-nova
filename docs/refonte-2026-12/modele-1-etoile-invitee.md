# Modèle 1 : L'Étoile invitée

Genre : éditorial long format. Mode Impeccable : Lire.
Sujet : T Coronae Borealis, une nova récurrente qui a éclaté en 1866 et en 1946 et dont on attend la prochaine éruption.
Public fictif : lecteurs curieux et astronomes amateurs du Québec ; "numéro 12 des Cahiers du Collectif Nova".
Route : `/modele-1` (une seule page). Dossiers : `src/modeles/m1/`, `src/app/(m1)/`.
Données : `donnees/m1-etoile.json`. Couleurs : clé `m1` de `donnees/jetons.json`.

## 1. Ce que le lecteur fait

Il lit un récit en 6 chapitres, de haut en bas. En chemin il manipule trois choses : la courbe de lumière (un curseur de jours), la carte du ciel (repérer l'étoile), le carnet d'observation (noter ce qu'il a vu). Une bascule "vision nocturne" passe toute la page en rouge sur noir, comme la lampe rouge des astronomes qui protège les yeux habitués au noir.

Parcours : titre, chapitres 1 à 6, carnet, colophon. Le sommaire s'ouvre à tout moment en surimpression.

## 2. Direction visuelle

- **Scène d'usage** : on lit ça le soir, parfois dehors à côté d'un télescope. D'où le fond sombre chaud et le mode rouge.
- **Palette** : fond #17100E, surface #231815, surélevé #30221E, bordure #8A6F64, texte #F3E9DC, secondaire #C4B2A2, accent vermillon #FF5A3C. Vision nocturne : fond #000000, texte #FF6F61, secondaire #E0483B, bordure #C2392D, accent #FF9C91 (tout mesuré, voir `jetons.json`).
- **Typographie** (Google Fonts, licence OFL) :
  - titres : Bodoni Moda, romain, graisse 500, jamais d'italique en titre ; h1 à `clamp(3rem, 9vw, 6rem)`, interlettrage -0,02em ;
  - texte : Literata, 400, 19 px sur 31 px d'interligne, colonne de 62 caractères ; italique Literata pour les citations et les noms d'astres ;
  - étiquettes (numéros de chapitre, légendes d'axes) : Literata en petites capitales (`font-variant-caps: all-small-caps`), interlettrage 0,08em.
- **Grille** : 12 colonnes. Le texte occupe les colonnes 2 à 8, les notes de marge les colonnes 9 à 12. Les schémas débordent sur les colonnes 2 à 12. Sous 900 px : une colonne, notes repliées sous le paragraphe.
- **Aucune boîte** : pas de carte, pas de fond de bloc, pas de coin arrondi. Les séparations sont des filets de 1 px (#8A6F64) et du blanc. Chaque chapitre commence par un grand numéro en Bodoni Moda (le numéro porte une information : l'ordre du récit) et une lettrine de 3 lignes sur le premier paragraphe.
- **Signes d'imprimerie au lieu d'icônes** : appel de note en chiffre supérieur, astérisme (⁂) entre deux parties, manicule (☞) devant les consignes "à essayer". Ces signes sont du texte, composés en Literata.
- **Bouton** : il n'y a pas de bouton en boîte. Une action est un lien-texte en petites capitales souligné d'un trait de 3 px vermillon ; au survol et au focus le trait monte et remplit le mot (fond vermillon, texte #17100E). Enfoncé : le remplissage s'assombrit (#D9482D).
- **Champ** : une ligne de base de 1 px (#8A6F64) sans boîte ; l'étiquette en petites capitales au-dessus ; au focus la ligne passe à 3 px vermillon. Erreur : phrase en italique sous le champ, précédée d'un astérisque, couleur accent.
- **Sélection de texte** : fond vermillon, texte #17100E. Barre de défilement fine aux couleurs de la page. Anneau de focus : 2 px vermillon, décalé de 3 px.

## 3. Navigation

- **Barre de progression de lecture** : un trait de 3 px vermillon collé sous le bandeau de la coquille, qui s'allonge avec le défilement.
- **Lien "Sommaire"** fixe en haut à droite (lien-texte du modèle). Il ouvre une surimpression plein écran (fond #17100E opaque) : les 6 chapitres en très grand (Bodoni Moda), numérotés, le chapitre en cours en vermillon ; en bas, la bascule "Vision nocturne" et le lien "Carnet d'observation". Échap ou un clic sur un chapitre la referme. Focus piégé dedans tant qu'elle est ouverte.
- **Clavier** : flèche droite et flèche gauche vont au chapitre suivant et précédent ; N bascule la vision nocturne ; S ouvre le sommaire.
- La vision nocturne est mémorisée (`localStorage`, clé `nova-m1-nuit`).

## 4. Mouvement (GSAP, licence gratuite "No Charge")

Un seul principe : le défilement fait avancer le récit. Rien d'autre ne bouge.

| Élément | Extension GSAP | Comportement |
|---|---|---|
| Titre d'ouverture | SplitText | les lettres se composent une fois au chargement, de gauche à droite, 0,9 s |
| Courbe de lumière (chapitre 4) | ScrollTrigger + DrawSVG | la section s'épingle ; le défilement trace la courbe du jour -20 au jour 200 ; après le tracé, le curseur de jours devient manipulable |
| Schéma du système double (chapitre 2) | ScrollTrigger | 4 états successifs liés au défilement : accrétion, couche d'hydrogène, embrasement, enveloppe soufflée |
| Carte du ciel (chapitre 5) | ScrollTrigger | les étoiles repères apparaissent dans l'ordre du chemin (Grande Ourse, Arcturus, Couronne boréale, T CrB) |

`prefers-reduced-motion` : aucune animation, aucun épinglage ; courbe, schéma et carte sont affichés complets ; le curseur de jours marche quand même.

## 5. Contenu, prêt à coller

### En-tête

- Mention : `Cahiers du Collectif Nova · numéro 12`
- Titre (h1) : `L'Étoile invitée`
- Chapeau : `Dans la Couronne boréale, une étoile trop faible pour l'œil se prépare à briller comme l'étoile Polaire. Elle l'a fait en 1866. Elle l'a refait en 1946. Nous l'attendons.`
- Signature : `Texte de Maude Tremblay · Schémas d'Étienne Gagnon · Lecture : 9 minutes`

### Chapitre 1 : Une étoile de trop

`Le soir du 12 mai 1866, à Tuam, en Irlande, John Birmingham rentre chez lui à pied. Il connaît le ciel par cœur, et ce soir-là le ciel a une étoile de trop. Dans le demi-cercle de la Couronne boréale brille un point de deuxième magnitude, aussi vif que les étoiles de la Grande Ourse, là où la veille il n'y avait rien.`

`Il n'y avait pas rien, bien sûr. Il y avait une étoile de dixième magnitude, quarante fois trop faible pour l'œil nu, que personne n'avait de raison de regarder. En quelques heures elle était devenue plus de mille fois plus brillante. Une semaine plus tard, on ne la voyait déjà plus sans instrument.`

`Les astronomes chinois avaient un mot pour ces apparitions : kè xīng, l'étoile invitée. Elle arrive sans prévenir, elle reste quelques nuits, elle repart. Celle de Birmingham a ceci de particulier qu'elle est revenue.`

Note de marge 1 : `La magnitude mesure l'éclat à l'envers : plus le chiffre est petit, plus l'astre brille. Cinq magnitudes d'écart valent un facteur 100. De 10 à 2, l'éclat est multiplié par environ 1 600.`

### Chapitre 2 : Ce qui se rallume

`Une nova n'est pas une étoile neuve. C'est un couple. D'un côté une naine blanche, le cœur éteint d'une étoile morte : la masse du Soleil tassée dans le volume de la Terre. De l'autre une étoile ordinaire, assez proche pour que la naine lui arrache son gaz.`

`L'hydrogène volé s'étale à la surface de la naine blanche, couche après couche, pendant des années. Dessous, la pression monte, la température aussi. Autour de vingt millions de degrés, la couche entière s'allume d'un coup : la fusion s'emballe, et l'enveloppe est soufflée dans l'espace. C'est cet éclair qu'on voit de la Terre.`

`Le point important vient après. La naine blanche survit. Elle n'a perdu que sa pelure, environ un dix-millième de la masse du Soleil, et sa voisine continue de la nourrir. Tout peut recommencer. Une supernova détruit son étoile ; une nova rallume la sienne.`

Note de marge 2 : `On estime qu'il se produit de 25 à 75 novae par an dans notre galaxie. On en découvre une dizaine. Une seule, tous les douze à dix-huit mois, devient visible à l'œil nu.`

Légendes du schéma (4 états) : `1. La géante rouge perd son gaz.` · `2. L'hydrogène s'accumule sur la naine blanche.` · `3. La couche s'embrase.` · `4. L'enveloppe est soufflée ; le couple reste.`

### Chapitre 3 : Fiche d'identité

Phrase d'entrée : `L'étoile de Birmingham s'appelle T Coronae Borealis, T CrB pour les intimes.`

Table (deux colonnes, filets seulement) :

| | |
|---|---|
| Constellation | Couronne boréale |
| Nature | couple naine blanche et géante rouge |
| Distance | environ 3 000 années-lumière |
| Tour d'orbite | 228 jours |
| Masse de la naine blanche | 1,35 fois celle du Soleil |
| Éclat habituel | magnitude 10 (invisible sans instrument) |
| Éclat en éruption | magnitude 2 en 1866, 3 en 1946 |
| Éruptions observées | 12 mai 1866, 9 février 1946 |
| Surnom anglais | Blaze Star, reconnu par l'Union astronomique internationale en 2025 |

`Quatre-vingts ans séparent les deux éruptions. Les novae qui reviennent en moins d'un siècle sont rares : on en connaît une dizaine dans toute la galaxie. Celle-ci est la plus brillante.`

### Chapitre 4 : La courbe de lumière

`Voici ce qu'un observateur de 1946 a vu, nuit après nuit. La montée est verticale : quelques heures. La descente est presque aussi brutale. En une semaine l'étoile repasse sous le seuil de l'œil nu. Trois mois plus tard, un second sursaut, plus faible, que seuls les instruments suivent.`

☞ `À essayer : déplacez le curseur de jours. La colonne de droite dit avec quoi on voit l'étoile ce jour-là.`

Lecture sous le curseur (calculée, voir section 6) : `Jour {j} · magnitude {m}` puis une des quatre phrases :

- m ≤ 3,5 : `Visible à l'œil nu, même en ville.`
- 3,5 < m ≤ 6 : `Visible à l'œil nu sous un ciel de campagne.`
- 6 < m ≤ 9 : `Visible aux jumelles.`
- m > 9 : `Visible au télescope seulement.`

Légende du graphique : `Courbe schématique, d'après l'éruption de 1946. Axe vertical : magnitude (le haut est plus brillant). Axe horizontal : jours depuis le maximum.`

### Chapitre 5 : Où regarder

`Trouvez la Grande Ourse. Suivez la courbe de son manche : elle mène à Arcturus, une étoile orangée, la plus brillante du ciel de printemps. Juste à l'est d'Arcturus, sept étoiles dessinent un demi-cercle ouvert vers le nord. C'est la Couronne boréale. Sa perle s'appelle Alphecca.`

`T CrB se cache juste sous le bord est du demi-cercle, à côté de l'étoile Epsilon. Aujourd'hui vous n'y verrez rien. Apprenez l'endroit quand même : le soir où elle s'allumera, la Couronne aura une étoile de trop, et vous serez de ceux qui le remarquent.`

Note de marge 3 : `Du Québec, la Couronne boréale est haute dans le ciel du soir d'avril à septembre. En hiver, il faut la chercher avant l'aube.`

Étiquettes de la carte : `Grande Ourse` · `Arcturus` · `Couronne boréale` · `Alphecca` · `Epsilon` · `T CrB`

### Chapitre 6 : L'attente

`En 1945, un an avant l'éruption, T CrB avait faibli. En 2023, elle a faibli de nouveau. Depuis, les annonces se suivent : ce sera cet été, ce sera cet automne, ce sera l'an prochain. Plusieurs dates sont passées. Au 1er décembre 2026, l'étoile n'a pas éclaté.`

`Ce n'est pas un échec de la science, c'est sa manière d'être honnête. Deux éruptions ne font pas un horaire. L'écart moyen tourne autour de quatre-vingts ans, avec une marge d'au moins dix ans. Personne ne peut promettre un soir.`

`Alors des milliers d'amateurs regardent, chacun de sa cour, chacun quelques minutes. Aucun d'eux ne surveille l'étoile toute la nuit ; ensemble, ils ne la quittent jamais des yeux. Quand elle s'allumera, il n'y aura aucun signe avant-coureur visible. Le premier à le savoir sera quelqu'un qui aura levé la tête.`

⁂

### Carnet d'observation

- Titre (h2) : `Votre carnet`
- Texte : `Notez ce que vous voyez. Pour estimer l'éclat, comparez avec deux voisines : Alphecca (magnitude 2,2) et Epsilon de la Couronne (magnitude 4,1). Le carnet reste dans ce navigateur ; rien n'est envoyé.`
- Champs :
  - `Date` (date, obligatoire, pas dans le futur ; erreur : `* Choisissez une date passée ou celle d'aujourd'hui.`)
  - `Heure` (heure, obligatoire)
  - `Ce que vous voyez` (choix : `Rien à l'œil nu` · `Plus faible qu'Epsilon` · `Entre Epsilon et Alphecca` · `Aussi brillante qu'Alphecca` · `Plus brillante qu'Alphecca`)
  - `Ciel` (choix : `Dégagé` · `Voilé` · `Lune gênante` · `Ville`)
  - `Remarque` (texte libre, 200 caractères)
- Action : `Inscrire au carnet`
- Liste des observations, la plus récente en haut, une ligne par entrée avec filet : `{date}, {heure} · {ce que vous voyez} · ciel {ciel}` puis la remarque en italique. Action par ligne : `Retirer`.
- État vide : `Le carnet est vide. La première ligne sera la vôtre.`
- Après inscription : la ligne apparaît en tête, le focus va sur elle, annonce `Observation inscrite.` (`aria-live`).

Trois entrées d'exemple, chargées au premier passage et effaçables (marquées `exemple`) :

- `il y a 2 jours, 21 h 40 · Rien à l'œil nu · ciel Dégagé` : `Couronne bien visible, pas d'étoile en trop. Camille Bergeron`
- `il y a 5 jours, 22 h 15 · Rien à l'œil nu · ciel Lune gênante` : `Vérifié aux jumelles : elle est là, très faible. Olivier Gauthier`
- `il y a 9 jours, 5 h 05 · Rien à l'œil nu · ciel Voilé` : `Observation du matin, avant le travail. Noémie Fortin`

### Colophon

`Texte : Maude Tremblay. Schémas : Étienne Gagnon. Relecture scientifique : Laurie Bouchard. Composé en Bodoni Moda et en Literata.`
`Sources : articles "T Coronae Borealis" et "Nova" de Wikipédia en anglais, consultés le 1er décembre 2026 ; forum de la British Astronomical Association.`
`Site d'essai. Les personnes citées et les entrées du carnet sont des exemples inventés ; les faits astronomiques sont réels.`

## 6. Données et calculs

`donnees/m1-etoile.json` contient : les points de la courbe (jour, magnitude), les seuils de visibilité, les étoiles de la carte, les entrées d'exemple du carnet.

- Magnitude au jour `j` : interpolation linéaire entre les deux points voisins de la courbe.
- Rapport d'éclat entre deux magnitudes : `100^((m1 - m2) / 5)`. À afficher sous la lecture : `{n} fois plus brillante qu'au repos` (repos = 10,0), arrondi à 2 chiffres significatifs.
- Carte du ciel : projection plane simple centrée sur la Couronne boréale (ascension droite 15 h 40, déclinaison +28°), nord en haut, est à gauche. Rayon des étoiles proportionnel à `(6 - magnitude)`. Les positions du fichier sont approchées (époque J2000) et **à valider** contre un catalogue avant mise en ligne.

## 7. Critères d'acceptation

- [ ] Une seule page ; 6 chapitres, carnet, colophon ; textes identiques à la section 5.
- [ ] Sommaire en surimpression : s'ouvre, piège le focus, se ferme à Échap, mène au bon chapitre.
- [ ] Barre de progression exacte (0 % en haut, 100 % en bas).
- [ ] Vision nocturne : bascule par N et par le sommaire, mémorisée, contrastes de `jetons.json`.
- [ ] Courbe : curseur au clavier (flèches : 1 jour ; Maj+flèches : 10 jours), lecture et phrase de visibilité justes.
- [ ] Carnet : validation, ajout, retrait, persistance après rechargement, état vide.
- [ ] Mouvement réduit : tout est lisible et manipulable sans animation.
- [ ] Tests de logique pure : interpolation de magnitude, rapport d'éclat (10 vers 2 donne environ 1 600), phrase de visibilité aux 4 seuils.
- [ ] Aucune boîte, aucune carte, aucune icône dessinée, aucun italique en titre.
