# Modèle 4 : Nova-µ

Genre : site vitrine de produit. Mode Impeccable : Convaincre.
Sujet : une trousse électronique à souder soi-même qui détecte les muons, ces particules créées quand les rayons cosmiques frappent la haute atmosphère.
Public fictif : bricoleurs en électronique, enseignants de physique du secondaire et du cégep.
Routes : `/modele-4` (page du produit), `/modele-4/assemblage` (guide), `/modele-4/nomenclature` (liste des pièces). Dossiers : `src/modeles/m4/`, `src/app/(m4)/`, `public/m4/`.
Données : `donnees/m4-trousse.json`. Couleurs : clé `m4` de `donnees/jetons.json`.

Le produit est inventé. Il s'inspire d'une famille réelle d'instruments (détecteur de table à scintillateur plastique et photomultiplicateur au silicium, dont le plus connu est CosmicWatch, du MIT) sans en reprendre le nom, les plans ni les images.

## 1. Ce modèle se construit avec Taste Skill

C'est le terrain exact de ce skill : la page d'un produit matériel. Le constructeur lance `taste-skill:design-taste-frontend` et suit sa marche complète (lecture de ses références, tirage, kit, contrôles, porte finale). Cette fiche lui fournit ce que le skill attend d'un brief : le genre, ce qui est vendu, à qui, l'action principale, les faits, les textes.

Paramètres du brief pour le skill :

| Champ | Valeur |
|---|---|
| Genre | matériel technique : page `product`, site `tech`, kind `tech` |
| Métier (`--trade`) | `hardware` |
| Ce qui est vendu (`--category`) | `trousse à souder de détecteur de muons` |
| Action principale (`--primary`) | `Réserver une trousse` |
| Langue | `fr-CA` |
| Pile | Next.js du dépôt ; le kit se copie dans `public/m4/assets` et les sections vivent dans `src/modeles/m4/` |

Choix déjà faits pour tenir la matrice de différence (le reste se tire au sort comme le skill le demande) :

| Élément | Valeur imposée | Raison |
|---|---|---|
| Couleurs | celles de la carte elle-même, par `start.mjs brand --bg "#114A37" --ink "#F6F2E3" --accent "#EBC65F" --surface "#0C3A2B" --muted "#C5DCCB"` | le vert du vernis et l'or des pastilles sont les couleurs du produit ; les palettes tirées pour "hardware" (gris mastic, blanc et rouge, vert-noir) ont été vues et écartées car deux d'entre elles sont claires et la troisième est presque noire comme le Modèle 3 |
| Polices (`--type`) | `sora` : Sora pour les titres, Figtree pour le texte, Martian Mono pour les cotes | deuxième jumelage tiré par le skill pour le matériel ; le premier (Geist) est trop neutre |
| Boutons (`data-buttons`) | `arrow` | bouton plein à flèche ; `pill` est interdit ici (le Modèle 5 a les pilules) |
| Rayon | `soft` | 12 px |
| Navigation, pied, fermeture, rythme, marque, héros, "moments" | tirés par les commandes du skill | c'est sa règle : "on tire, on ne choisit pas au goût" |

Règles du skill à tenir ici, rappelées parce qu'elles façonnent tout le modèle : une section par écran ; bords gauche et droit égaux ; chaque visuel se rend à 1440, 1024, 768 et 390 px ; aucune légende sous une image ; aucun fondu au défilement sur les cartes ; le héros entre une fois au chargement ; 1 ou 2 "moments" tirés ; 60 à 80 mots par écran ; chaque titre contient un nom ; chaque bouton est un verbe et un objet ; jamais de violet.

Écarts assumés par rapport au skill, à écrire comme dérogations dans `.taste-skill/waivers.json` :

1. Adresses de courriel en `example.com` et non en `.example` (règle de données d'exemple de Gear).
2. Le formulaire affiche un récapitulatif sans envoi réel (site d'essai : rien n'est transmis).
3. Le produit, son prix et ses chiffres de vente sont inventés ; le pied le dit.

## 2. Photographies

Le produit n'existe pas : il n'y a pas de photo de lui. Le skill prévoit ce cas : des photographies remplaçantes du même genre d'objet, cherchées par `photos.mjs search`, listées au rapport, créditées en une seule ligne de pied.

Sujets à chercher (une image différente par section, jamais deux fois la même vue) :

| Section | Sujet de la photo |
|---|---|
| Héros | une carte électronique verte vue de près, composants traversants, sur un établi |
| La particule | un ciel de nuit étoilé au-dessus d'un toit ou d'une montagne |
| Les pièces | des composants électroniques triés dans un plateau à compartiments |
| L'assemblage | une main qui tient un fer à souder au-dessus d'une carte |
| Les expériences | des élèves ou des mains autour d'un montage sur une table de laboratoire |
| Plans ouverts | un schéma électronique imprimé, annoté au crayon |
| Fermeture | la même sorte de carte, vue d'ensemble, sous une autre lumière |

Repli si la recherche du skill ne donne rien : Wikimedia Commons, licences CC BY ou CC BY-SA, auteur et licence dans la ligne de crédit.

## 3. Textes, prêts à coller

Voix : vendeuse et précise, vouvoiement, phrases courtes, un chiffre vrai par écran. Aucun superlatif.

### Navigation

`Nova-µ` (marque) · `La trousse` · `L'assemblage` · `Les pièces` · bouton `Réserver une trousse`

### Section 1, héros

- Titre (h1) : `Un détecteur de muons à souder soi-même, pour l'établi et la classe de physique`
- Texte : `Nova-µ est une trousse de 43 pièces. Comptez trois heures de fer à souder. Ensuite l'appareil compte pour vous les particules cosmiques qui traversent votre table : environ 25 par minute.`
- Actions : `Réserver une trousse` · `Voir l'assemblage`
- Fait en vue : `120 $ · 43 pièces · 3 heures`

### Section 2 : Une particule venue du ciel

- Titre (h2) : `Une particule venue du ciel traverse votre main chaque seconde`
- Texte : `Des rayons cosmiques, nés en partie d'étoiles qui explosent, frappent l'air à une quinzaine de kilomètres d'altitude. Le choc produit des muons : des cousins lourds de l'électron, 207 fois plus massifs. Ils ne vivent que deux millionièmes de seconde, trop peu pour atteindre le sol. Ils y arrivent pourtant, parce qu'à leur vitesse le temps s'écoule plus lentement pour eux. Chaque coup compté est une petite preuve de la relativité.`
- Élément vivant (l'écran de l'appareil, en HTML, à sa taille réelle) : un afficheur qui compte. Trois lignes en Martian Mono : `COUPS 0042` · `TAUX 24,6 /min` · `DURÉE 00:01:42`, et un voyant qui s'allume à chaque coup. Les coups tombent au hasard, à 25 par minute en moyenne (voir section 5). Bouton `Remettre le compteur à zéro`.

### Section 3 : Les pièces

- Titre (h2) : `43 pièces, dont un bloc de plastique qui fait de la lumière`
- Texte : `Le cœur du détecteur est un scintillateur : un pavé de plastique de 5 cm de côté qui émet un éclair bleu quand une particule le traverse. Un photomultiplicateur au silicium, grand comme un ongle, voit cet éclair. Le reste de la carte l'amplifie, le compte et l'affiche. Presque tout se soude en composants traversants, les plus faciles à réussir.`
- Liste courte (4 lignes, sans icône) : `Scintillateur plastique 50 × 50 × 10 mm` · `Photomultiplicateur au silicium 6 × 6 mm, livré sur sa plaquette` · `Carte deux couches 100 × 60 mm, sérigraphiée` · `Microcontrôleur RP2040, écran OLED, lecteur microSD`
- Action : `Consulter la liste des pièces`

### Section 4 : L'assemblage

- Titre (h2) : `Trois heures de soudure en six étapes`
- Texte : `Le guide avance pièce par pièce et vous fait mesurer à chaque étape avant de continuer. Si vous savez souder une résistance sans pont d'étain, vous savez monter Nova-µ.`
- Les six étapes, en une rangée numérotée (le numéro porte l'ordre) : `1 Trier les pièces · 10 min` · `2 Souder l'alimentation · 30 min` · `3 Souder l'amplification · 45 min` · `4 Monter le numérique · 30 min` · `5 Habiller le scintillateur · 35 min` · `6 Mettre en service · 30 min`
- Action : `Suivre le guide d'assemblage`

### Section 5 : Les expériences

- Titre (h2) : `Trois expériences pour une classe de physique`
- Trois volets (un seul visible à la fois, choisis par le visiteur, pas de défilement automatique) :
  1. `Compter.` `Laissez tourner dix minutes. Vous devriez lire autour de 250 coups. Recommencez : le total change. Ce n'est pas une panne, c'est le hasard, et il se mesure.`
  2. `Incliner.` `Les muons tombent surtout à la verticale. Penchez le détecteur : le taux baisse comme le carré du cosinus de l'angle.` Élément vivant : un curseur d'angle de 0° à 90° ; une vue de profil du détecteur qui s'incline ; la lecture `Taux attendu : 12,5 par minute` (25 × cos² de l'angle).
  3. `Superposer.` `Empilez deux détecteurs et reliez-les. Seule une particule qui traverse les deux est comptée. La radioactivité ambiante, qui ne touche qu'un détecteur à la fois, disparaît du relevé.`

### Section 6 : Plans ouverts

- Titre (h2) : `Des plans ouverts et une carte qui se répare`
- Texte : `Le schéma, le tracé de la carte et le programme sont publiés sous licence libre. Chaque pièce porte son repère sur la carte et dans la liste ; une pièce grillée se remplace pour quelques sous. L'appareil enregistre ses relevés sur une carte microSD, en simple texte, lisibles par n'importe quel tableur.`

### Section 7 : Réserver

- Titre (h2) : `Réservez votre trousse`
- Texte : `Les trousses partent par lots. Réservez la vôtre ; vous ne payez rien aujourd'hui.`
- Configurateur (à gauche) : `Quantité` (1 à 10) ; options à cocher : `Boîtier imprimé, 20 $` · `Deuxième détecteur pour la coïncidence, 100 $` · `Fer à souder et étain, 40 $`. Le total se met à jour à chaque geste : `Total : 140 $ avant taxes`. À partir de 5 trousses, une ligne apparaît : `Rabais de classe de 10 % : − 60 $`.
- Formulaire (à droite) : `Nom` · `Courriel` · `Téléphone (facultatif)` · `Vous êtes` (choix : `Bricoleur` · `Enseignant` · `Autre`) · bouton `Réserver une trousse`
- Erreurs, sous le champ concerné : `Indiquez votre nom.` · `Cette adresse de courriel n'est pas valide.` · `Choisissez une quantité entre 1 et 10.`
- Après validation, à la place du formulaire : `C'est noté, {prénom}. {quantité} trousse(s), {options}, total {total} $.` puis `Ceci est un site d'essai : rien n'a été envoyé ni enregistré ailleurs que dans votre navigateur.` et l'action `Modifier la réservation`.

### Fermeture et pied

- Fermeture (tirée par le skill ; texte) : `Le ciel envoie. Vous comptez.`
- Pied : `Nova-µ est un produit inventé pour un site d'essai du Collectif Nova. Prix et délais sont des exemples.` · liens `La trousse` `L'assemblage` `Les pièces` · `bonjour@example.com` · la ligne de crédits photo.

### Page `/modele-4/assemblage`

- Titre (h1) : `Guide d'assemblage de Nova-µ`
- Texte : `Six étapes, trois heures. Cochez chaque geste : la page retient où vous en êtes.`
- Barre d'avancement : `{n} gestes sur 24 · reste environ {minutes} min`
- Pour chaque étape (contenu dans `m4-trousse.json`) : son numéro et son titre (h2), sa durée, la liste de ses gestes en cases à cocher, les pièces de l'étape (repères de la nomenclature, liens vers la ligne), l'encadré `Erreur fréquente`.
- Actions : `Passer à l'étape suivante` · `Remettre le guide à zéro` (avec confirmation dans la page).
- Fin (tous les gestes cochés) : `Votre détecteur compte. Bienvenue parmi ceux qui mesurent le ciel depuis leur table.`
- Persistance : `localStorage`, clé `nova-m4-guide`.

### Page `/modele-4/nomenclature`

- Titre (h1) : `Liste des pièces de Nova-µ`
- Texte : `43 pièces, classées par famille. Le repère est celui imprimé sur la carte.`
- Outils : champ `Chercher une pièce` ; filtres par famille (`Toutes` · `Détection` · `Carte` · `Alimentation` · `Amplification` · `Numérique` · `Interface` · `Accessoires`) ; tri par repère, pièce, quantité, étape.
- Table : `Repère` · `Pièce` · `Quantité` · `Famille` · `Étape` (lien vers l'étape du guide).
- Compteur : `{n} pièces affichées sur 43`. Résultat vide : `Aucune pièce ne correspond. Effacez la recherche pour tout revoir.`

## 4. Direction visuelle, dans les termes du skill

- **Ton** : le produit est une carte verte à pastilles dorées ; la page en porte les couleurs. Fond #114A37, surface en creux #0C3A2B, surélevé #17593F, bordure #7FC4A6, texte #F6F2E3, secondaire #C5DCCB, accent or #EBC65F avec texte #0C2A1F dessus.
- **Bouton** (`arrow`) : plein, or, texte #0C2A1F en Figtree 500, coins doux ; une flèche à droite qui avance de 4 px au survol ; il s'enfonce au clic. Le bouton secondaire est le même en contour.
- **Champ** : la boîte pleine arrondie du formulaire du kit (`booking-form`), étiquette visible au-dessus, erreur sous le champ.
- **Conteneur** : bandes pleine largeur ; une bande sur deux passe sur la surface en creux ; les photographies sont grandes, à coins de 12 px, avec une ombre douce décalée.
- **Motif propre au modèle** : les cotes techniques (dimensions, repères, valeurs) sont en Martian Mono et en or, comme la sérigraphie d'une carte.
- **Mouvement** : celui de la couche du kit et rien d'autre : entrée du héros une fois, carte liée qui se soulève de 2 px, photo qui zoome de 1,02 dans son cadre, soulignements qui se tracent, 1 ou 2 "moments" tirés.

## 5. Calculs

- **Compteur vivant** : à chaque tranche de 100 ms, un coup tombe avec la probabilité `taux / 600` (taux en coups par minute ; processus de Poisson). Taux affiché = coups des 60 dernières secondes.
- **Inclinaison** : taux attendu = 25 × cos²(angle), une décimale. 0° : 25,0 ; 45° : 12,5 ; 60° : 6,3 ; 90° : 0,0.
- **Prix** : `quantité × (120 + options cochées)` ; si quantité ≥ 5, rabais de 10 % sur le tout, arrondi au dollar. Exemples : 1 trousse + boîtier = 140 $ ; 5 trousses nues = 600 $ − 60 $ = 540 $ ; 6 trousses + boîtier = 840 $ − 84 $ = 756 $.
- **Guide** : 24 gestes au total (3 + 4 + 5 + 3 + 5 + 4) ; minutes restantes = somme des durées des étapes non terminées.

## 6. Composants

| Besoin | Source | Licence |
|---|---|---|
| Gabarit, grille, boutons, navigation, pied, formulaire, couche de mouvement, "moments", contrôles | kit de Taste Skill 2.5.1 (https://github.com/Leonxlnx/taste-skill) | MIT |
| Photographies remplaçantes | `photos.mjs` du skill, ou Wikimedia Commons | selon chaque photo, créditée |
| Polices Sora, Figtree, Martian Mono | Google Fonts | OFL |
| Compteur vivant, curseur d'angle, configurateur, guide, table | écrits dans le modèle | sans objet |

## 7. Critères d'acceptation

- [ ] La porte du skill rend `GATE: PASS`, ou `GATE: OPEN` avec les 3 dérogations de la section 1 et rien d'autre.
- [ ] Page produit : 7 sections d'un écran chacune à 1440×900, textes de la section 3.
- [ ] Une photographie différente par section, créditée en une ligne de pied ; aucune légende.
- [ ] Compteur vivant : compte, se remet à zéro, respecte le mouvement réduit (le voyant ne clignote pas, le chiffre avance).
- [ ] Curseur d'angle au clavier ; lecture juste aux 4 angles témoins.
- [ ] Configurateur et formulaire : total juste aux 3 exemples, erreurs sous les champs, récapitulatif, retour à la modification.
- [ ] Guide : cases mémorisées après rechargement, avancement juste, remise à zéro confirmée.
- [ ] Nomenclature : recherche, filtres, tri, compteur, état vide ; total des quantités = 43.
- [ ] Tests de logique pure : prix, taux incliné, avancement du guide, filtre de la nomenclature.
