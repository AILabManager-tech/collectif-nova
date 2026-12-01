# Modèle 5 : Étalon

Genre : appli web de mesure. Mode Impeccable : Opérer (saisie et analyse).
Sujet : mesurer ce que valent les modèles de langage quand ils tournent sur sa propre machine : vitesse, mémoire, délai de réponse. Un collectif met ses relevés en commun, avec un protocole pour qu'ils se comparent.
Public fictif : des gens qui font tourner des modèles chez eux et veulent savoir quoi acheter, quoi charger, quoi attendre.
Routes : `/modele-5` (mesures), `/modele-5/calculateur`, `/modele-5/comparer`, `/modele-5/soumettre`, `/modele-5/protocole`. Dossiers : `src/modeles/m5/`, `src/app/(m5)/`.
Données : `donnees/m5-mesures.json`. Couleurs : clé `m5` de `donnees/jetons.json`.

Les modèles et les machines nommés sont réels ; **toutes les mesures sont inventées** et l'appli le dit sur chaque écran. Les chiffres d'architecture des modèles (couches, têtes) viennent de ma mémoire : à valider contre la fiche de chaque modèle avant la mise en ligne.

## 1. Ce que l'utilisateur fait

1. Mesures : il trie la table par vitesse, filtre sur sa machine, ouvre une ligne pour voir les trois passes et la commande qui refait la mesure.
2. Calculateur : il choisit un modèle, une quantification, une longueur de contexte et une machine ; l'appli répond "tient", "tient en partie" ou "ne tient pas", et montre le calcul.
3. Comparer : il coche deux ou trois mesures et les lit côte à côte.
4. Soumettre : il entre sa propre mesure (trois passes) ; elle s'ajoute à la table, dans son navigateur.
5. Protocole : il lit la méthode en six règles.

## 2. Direction visuelle : la feuille de mesures sur plan bleu

L'appli se présente comme un dessin technique tiré en bleu : traits clairs sur fond bleu de Prusse, écriture à chasse fixe, cartouche en bas à droite. La monochasse est ici à sa place : tout est table, nombre et commande.

- **Palette** : fond #0F3266 ; surface en creux #0B2852 (tables, champs) ; surélevé #153F7E (menus, volet de détail) ; bordure #86AEE6 ; texte #F2F6FF ; secondaire #BCD0F0 ; accent cyan pâle #9BE7FF avec texte #0A2247 dessus ; erreur #FFC2B8 ; succès #B8F5C8.
- **Typographie** (Google Fonts, licence OFL) : Azeret Mono seule, en police variable. Titres d'écran : 700, 22 px. Texte et cellules : 400, 13 px sur 20. Étiquettes : 500, 12 px. Chiffres tabulaires partout. La variation de graisse sert d'état : une ligne survolée ou sélectionnée passe de 400 à 600 sans changer de largeur (c'est le principe de Fluid Functionalism : l'étiquette s'épaissit sans déplacer la mise en page).
- **Cadre** : chaque zone est un cadre à trait fin de 1 px #86AEE6, coins de 6 px, sans ombre. Les tables et les champs sont en creux (ton plus sombre).
- **Cartouche** : en bas à droite de chaque écran, un petit tableau à cases comme sur un plan : `ÉTALON` · `Feuille 2/5` · `Calculateur de mémoire` · `Données d'exemple` · `Collectif Nova`. Il remplace le pied de page.
- **Ligne de cote** : les grandeurs se montrent comme sur un plan, avec une ligne terminée par deux flèches et la valeur au milieu (la mémoire de la carte au-dessus de la jauge, par exemple).
- **Bouton** : une pilule (coins 999 px), 32 px de haut, étiquette Azeret Mono 500. Principal : fond cyan pâle, texte #0A2247. Secondaire : contour 1 px #86AEE6. Au survol l'étiquette s'épaissit (500 vers 700) et le surlignage glisse depuis le contrôle voisin. Le raccourci clavier est affiché dans la pilule, dans une petite touche (`Entrée`, `Ctrl K`). Enfoncé : le fond s'assombrit d'un ton.
- **Champ** : un groupe de saisie en creux avec préfixe ou suffixe attenant (`jetons`, `Go`, `ms`), étiquette à gauche sur la même ligne (formulaire en paires clé : valeur), message sous la ligne. Les choix longs sont des listes à recherche (Combobox).
- **Icônes** : Tabler, trait de 1,5 px, 16 px.
- **Sélection de texte** : fond cyan pâle, texte #0A2247. Focus : anneau cyan pâle de 2 px, décalé de 2 px.
- **Mouvement** : les ressorts courts de Fluid Functionalism et rien d'autre : le surlignage de survol qui glisse d'une ligne à la suivante, l'ouverture du volet de détail, la jauge qui prend sa valeur. Mouvement réduit : tout est instantané.

## 3. Navigation

- **Barre latérale gauche** (240 px, repliable à 56 px par `Ctrl B`), de haut en bas : le nom `Étalon` et la mention `banc de mesure` ; un champ `Chercher ou lancer une commande` avec la touche `Ctrl K` ; les 5 écrans (`Mesures` avec le nombre de lignes, `Calculateur`, `Comparer` avec le nombre de mesures cochées, `Soumettre`, `Protocole`) ; en bas, `20 mesures d'exemple · {n} à vous`.
- **Palette de commandes** (`Ctrl K`) : `Aller à Mesures` · `Aller au Calculateur` · `Aller à Comparer` · `Aller à Soumettre` · `Aller au Protocole` · `Filtrer par machine…` · `Filtrer par modèle…` · `Effacer les filtres` · `Copier la commande de la mesure ouverte` · `Vider mes mesures locales`.
- **Clavier** : `/` place le curseur dans la recherche de la table ; `J` et `K` descendent et montent d'une ligne ; `Entrée` ouvre la ligne ; `X` la coche pour la comparaison ; `Échap` ferme le volet.
- Sur téléphone : la barre latérale devient un tiroir ; la table devient une liste de fiches (modèle et quantification en titre, machine dessous, vitesse à droite).

## 4. Les 5 écrans et leurs textes

### 4.1 Mesures (`/modele-5`)

Deux volets : la table (maître) et, quand une ligne est ouverte, le détail à droite (360 à 560 px, séparateur déplaçable).

- Titre : `Mesures`
- Ligne d'avertissement permanente, dans un cadre : `Données d'exemple. Les modèles et les machines existent ; les chiffres sont inventés pour l'essai.`
- Outils : recherche `Filtrer la table` ; liste `Modèle` ; liste `Machine` ; bascule `Seulement ce qui tient en entier sur la carte` ; pilule `Effacer les filtres`.
- Colonnes : case à cocher · `Modèle` · `Quantif.` · `Machine` · `Contexte` · `Jetons/s` (la médiane des 3 passes, suivie d'une barre horizontale proportionnelle à la plus grande valeur affichée) · `1er jeton` (ms) · `Mémoire` (Go) · `Mesuré par` · `Quand` (`il y a 2 j`).
- Tri : clic sur l'en-tête (croissant, décroissant) ; tri de départ : `Jetons/s` décroissant.
- Compteur : `{n} mesures sur {total}`. Vide : `Aucune mesure ne passe ces filtres.` avec la pilule `Effacer les filtres`.
- Détail d'une ligne : titre `{Modèle} · {Quantif.}` ; paires clé : valeur (`Machine`, `Contexte`, `Passe 1`, `Passe 2`, `Passe 3`, `Médiane`, `Écart entre passes` en %, `Premier jeton`, `Mémoire mesurée`, `Mémoire calculée`, `Mesuré par`, `Quand`) ; bloc `Refaire cette mesure` avec la commande à copier :
  `llama-bench -m {fichier}.gguf -c {contexte} -ngl 99 -r 3 -p 512 -n 128`
  ; pilules `Ajouter à la comparaison` · `Ouvrir dans le calculateur`.
- Mesures de l'utilisateur : marquées d'une étiquette `à vous`.

### 4.2 Calculateur (`/modele-5/calculateur`)

- Titre : `Calculateur de mémoire`
- Phrase : `Estimer la mémoire nécessaire pour charger un modèle, et savoir si une machine la fournit.`
- Entrées (paires clé : valeur) : `Modèle` (liste à recherche) · `Quantification` (liste, avec les bits par poids en regard : `Q4_K_M · 4,85 bits`) · `Contexte` (curseur à 7 crans : 2 048, 4 096, 8 192, 16 384, 32 768, 65 536, 131 072 jetons ; les crans au-delà du contexte maximal du modèle sont désactivés) · `Machine` (liste à recherche).
- Résultat :
  - une **jauge segmentée** horizontale en trois parts hachurées différemment : `Poids`, `Cache de contexte`, `Surcharge`, avec leurs valeurs en Go ; au-dessus, la ligne de cote de la mémoire utile de la machine ; ce qui dépasse la cote est dessiné en trait d'erreur ;
  - le **verdict**, en une phrase :
    - `Tient en entier sur la carte. Marge : {x} Go.`
    - `Tient en partie : {n} couches sur {N} sur la carte, le reste sur le processeur. Attendre une vitesse nettement plus basse.`
    - `Ne tient pas. Il manque {x} Go.`
  - une **suggestion** quand ça ne tient pas en entier : `Avec {quantification}, le modèle tient en entier.` ou `Avec un contexte de {c} jetons, le modèle tient en entier.` (la première qui marche, dans cet ordre : contexte plus court, puis quantification plus légère) ;
  - le **calcul montré**, avec les nombres :
    `Poids = 8,03 G de paramètres × 4,85 bits ÷ 8 = 4,87 Go`
    `Cache = 2 × 32 couches × 8 192 jetons × 8 têtes × 128 × 2 octets = 1,07 Go`
    `Surcharge = 0,5 Go + 2 % des poids = 0,60 Go`
    `Total = 6,54 Go`
  - note : `Estimation. Le cache est compté en demi-précision ; la surcharge varie selon le moteur et le pilote. Comparer avec les mesures réelles.`
- Lien : `Voir les mesures de ce modèle sur cette machine` (ouvre Mesures filtré).

### 4.3 Comparer (`/modele-5/comparer`)

- Titre : `Comparer`
- 2 ou 3 mesures en colonnes, les grandeurs en lignes : `Modèle`, `Quantification`, `Machine`, `Contexte`, `Jetons par seconde`, `Premier jeton`, `Mémoire`, `Mesuré par`. Sous chaque valeur numérique des colonnes 2 et 3, l'écart avec la colonne 1 (`+ 146 %`, `− 55 %`). La meilleure valeur de chaque ligne est en graisse 700 avec une icône Tabler `arrow-up`.
- Vide : `Cocher deux ou trois mesures dans la table pour les comparer.` avec la pilule `Aller aux mesures`.
- Pilules : `Retirer` par colonne ; `Vider la comparaison`.

### 4.4 Soumettre (`/modele-5/soumettre`)

- Titre : `Soumettre une mesure`
- Phrase : `Suivre le protocole, faire trois passes, entrer les trois. L'appli calcule la médiane.`
- Champs : `Modèle` (liste à recherche) · `Quantification` · `Machine` · `Contexte` (suffixe `jetons`) · `Passe 1`, `Passe 2`, `Passe 3` (suffixe `jetons/s`) · `Premier jeton` (suffixe `ms`) · `Mémoire mesurée` (suffixe `Go`) · `Mesuré par` (texte).
- Calculé en direct sous les passes : `Médiane : 44,8 jetons/s · écart : 2,7 %`.
- Messages : `Entrer un nombre plus grand que zéro.` · `Les trois passes sont requises.` · `Indiquer qui a mesuré.` · avertissement non bloquant quand l'écart dépasse 15 % : `Passes trop dispersées. Refaire la mesure machine au repos.` · avertissement non bloquant quand la mémoire mesurée s'écarte de plus de 25 % du calcul : `Mémoire loin de l'estimation ({x} Go calculés). Vérifier le contexte et la quantification.`
- Pilules : `Ajouter la mesure` (touche `Entrée`) · `Effacer le formulaire`.
- Après ajout : retour à Mesures, la ligne en tête, sélectionnée, étiquette `à vous`, annonce `Mesure ajoutée. Elle reste dans ce navigateur.`
- Persistance : `localStorage`, clé `nova-m5-mesures`.

### 4.5 Protocole (`/modele-5/protocole`)

- Titre : `Protocole de mesure`
- Phrase : `Deux mesures ne se comparent que si elles ont été prises de la même façon.`
- Six règles, numérotées (l'ordre est celui de la manipulation) :
  1. `Fermer ce qui tourne. Aucun autre programme lourd, aucun autre modèle chargé.`
  2. `Charger le modèle en entier sur la carte quand il tient. Sinon, noter le nombre de couches sur la carte.`
  3. `Faire une passe d'échauffement et ne pas la compter.`
  4. `Mesurer trois passes : 512 jetons en entrée, 128 jetons générés, même texte d'entrée.`
  5. `Retenir la médiane des trois, pas la meilleure.`
  6. `Noter la mémoire au moment de la génération, pas au repos.`
- Bloc `Commande de référence` (à copier) : `llama-bench -m modele.gguf -c 8192 -ngl 99 -r 3 -p 512 -n 128`
- Lexique (paires clé : valeur) : `Jeton` : `un morceau de mot ; un texte français en compte environ quatre pour trois mots.` · `Quantification` : `l'arrondi des poids du modèle pour qu'il prenne moins de place ; Q4 garde environ 4 à 5 bits par poids au lieu de 16.` · `Contexte` : `la quantité de texte que le modèle garde en tête ; plus il est long, plus le cache pèse.` · `Premier jeton` : `le délai entre l'envoi de la question et le début de la réponse.`

## 5. Calculs

Formules (Go = 10⁹ octets), détaillées dans `m5-mesures.json` avec trois cas témoins :

- `poids = paramètres (en milliards) × bits par poids ÷ 8`
- `cache = 2 × couches × contexte × têtes KV × dimension de tête × 2 octets ÷ 10⁹`
- `surcharge = 0,5 + 0,02 × poids`
- `total = poids + cache + surcharge`
- Verdict : `total ≤ carte utile` : tient en entier. Sinon, si `total ≤ carte utile + système utile` : tient en partie, avec `couches sur la carte = partie entière de couches × (carte utile − cache − surcharge) ÷ poids`, bornée entre 0 et le nombre de couches. Sinon : ne tient pas.
- Médiane de 3 passes : la valeur du milieu. Écart : `(max − min) ÷ médiane`.

Cas témoins : Llama 3.1 8B, Q4_K_M, 8 192 jetons : 6,54 Go, tient sur 12 Go. Qwen2.5 32B, Q4_K_M, 8 192 jetons : 22,93 Go, tient en partie sur une carte de 24 Go (63 couches sur 64). Le même à 4 096 jetons : 21,86 Go, tient en entier.

## 6. Composants

Tous viennent de Fluid Functionalism (https://www.fluidfunctionalism.com, dépôt `mickadesign/fluid-functionalism`, licence MIT), en version Base UI, réglages `pill`, `compact`, `dark`, icônes `tabler`. Installation : `npx shadcn@latest add https://www.fluidfunctionalism.com/r/base/<nom>.json` dans un projet jetable, puis copie dans `src/modeles/m5/ui` (voir CONCEPTION.md, 7.2).

| Besoin | Composant du registre |
|---|---|
| Barre latérale | `sidebar-app`, `sidebar-search-field`, `sidebar-workspace-header` |
| Palette de commandes | `command-menu` |
| Table des mesures | `data-table`, `table`, `checkbox`, `badge` |
| Filtres et formulaires | `combobox`, `select`, `switch`, `field`, `input`, `input-group`, `input-message` |
| Contexte | `slider` |
| Commande à copier | `input-copy`, `code-block` |
| Volet et dialogue de confirmation | `scroll-area`, `confirmation` |
| Boutons | `button` |
| Systèmes partagés | `tokens`, `surfaces`, `springs`, `font-weight`, `use-fluid-hover`, `key-cap` |

Les composants de conversation du registre (`chat-message`, `thinking-indicator`) ne sont pas utilisés : l'appli mesure des modèles, elle ne leur parle pas.
Écrits dans le modèle : la jauge segmentée, la ligne de cote, le cartouche, les barres en ligne de la table.
Icônes : Tabler (`@tabler/icons-react`, licence MIT). Motion arrive avec le registre (licence MIT).

## 7. Critères d'acceptation

- [ ] 5 écrans, navigation par la barre latérale, par `Ctrl K` et au clavier (`/`, `J`, `K`, `Entrée`, `X`, `Échap`).
- [ ] Table : tri sur chaque colonne, 3 filtres cumulables, compteur, état vide, volet de détail redimensionnable.
- [ ] Calculateur : les 3 cas témoins donnent les totaux et les verdicts attendus ; la suggestion proposée fait réellement tenir le modèle ; le calcul affiché reprend les nombres utilisés.
- [ ] Comparer : 2 ou 3 colonnes, écarts justes, meilleure valeur marquée (la plus haute pour la vitesse, la plus basse pour le délai et la mémoire).
- [ ] Soumettre : validation, médiane et écart en direct, 2 avertissements non bloquants, ajout en tête de table, persistance, `Vider mes mesures locales`.
- [ ] L'avertissement "Données d'exemple" est visible sur Mesures et dans le cartouche de chaque écran.
- [ ] Tests de logique pure : mémoire (3 témoins), verdict aux bornes, couches sur la carte, médiane et écart, tri et filtres, suggestion.
- [ ] Azeret Mono partout ; aucune image ; aucune couleur hors des jetons `m5`.
