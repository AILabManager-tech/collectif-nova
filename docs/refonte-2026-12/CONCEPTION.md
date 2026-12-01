# Collectif Nova : conception de la refonte (décembre 2026)

Tâche T-1001. Conception seulement : aucun code du site n'a été touché.
Demande de Gear, mot pour mot : `~/.claude/repartiteur/briefs/collectif-nova-2026-12-01.md`.

Fichiers de ce dossier :

| Fichier | Contenu | Lecteur |
|---|---|---|
| `CONCEPTION.md` | recherches, 5 sujets, matrice de différence, coquille, choix technique, découpage | tous |
| `modele-1-etoile-invitee.md` à `modele-5-etalon.md` | spécification complète d'un modèle, textes FR prêts à coller | le constructeur de ce modèle seulement |
| `donnees/*.json` | jetons de couleur mesurés, données d'exemple par modèle | constructeurs, tests |
| `SOURCES.md` | chaque source reprise ou consultée, avec sa licence | tous |

## 1. Le site en une phrase

Un site d'essai en français seulement : une page principale "Collectif Nova" et 5 onglets, Modèle 1 à Modèle 5. Chaque onglet ouvre un site ou une appli complète, sur un sujet scientifique tiré du nom, et aucun ne ressemble aux autres.

| Onglet | Titre de travail | Sujet scientifique | Genre | Ce que le visiteur y fait |
|---|---|---|---|---|
| Modèle 1 | L'Étoile invitée | une nova récurrente attendue dans la Couronne boréale (astronomie) | éditorial long format | il lit |
| Modèle 2 | Poste Nova | la supervision d'un microréseau électrique (génie électrique) | tableau de bord de salle de commande | il surveille et il manœuvre |
| Modèle 3 | Murmuration | l'intelligence d'essaim, des étourneaux aux robots (systèmes collectifs) | simulateur plein écran | il joue et il expérimente |
| Modèle 4 | Nova-µ | une trousse à souder qui détecte les muons cosmiques (électronique, physique des particules) | site vitrine de produit | il se laisse convaincre et il réserve |
| Modèle 5 | Étalon | la mesure des modèles de langage qui tournent sur sa propre machine (informatique) | appli web de mesure | il mesure, il compare, il calcule |

Les titres sont des titres de travail, changeables sans rien casser (ils ne servent pas d'identifiant technique).

## 2. Contraintes retenues

1. Français seulement. L'anglais sort du site : `next-intl`, `messages/en.json`, le segment `[locale]`, le sélecteur de langue.
2. Cinq sujets scientifiques, choisis sans question à Gear. Aucun rapport avec Auxo Systems : ni produits, ni services, ni agents, ni clients, ni Loi 25, ni CRM.
3. Chaque modèle diffère en tout : mise en page, navigation, typographie, palette, boutons, champs, cartes, mouvement, structure. Aucun composant, style de bouton ni motif partagé entre deux modèles. La matrice de la section 5 le prouve case par case.
4. Contenu d'exemple : personnes aux prénoms et noms québécois réalistes ; entreprises numérotées (Client 1, Fournisseur 1) ; courriels en `example.com` ; téléphones 555-01xx ; montants ronds.
5. Fonctionnel d'abord : chaque modèle s'utilise pour vrai (navigation, interactions, états, clavier).
6. Mise en ligne sur `collectif-nova.vercel.app` seulement, après vérification de ViZiON. `collectifnova.io` reste non branché.

Deux règles du dossier `clients/` ne s'appliquent pas ici, sur la parole de Gear : le bilingue ("aucune traduction anglaise") et l'appareil Loi 25 ("Auxo Systems, pour ce projet-là, n'existe pas"). Conséquence assumée : le site ne dépose aucun témoin, ne charge aucun outil de mesure d'audience et ne transmet aucun formulaire (tout reste dans le navigateur du visiteur). Sans collecte, il n'y a ni bandeau ni pages légales à garder.

## 3. Recherches

### 3.1 Ce que "Collectif Nova" évoque

Recherche du nom exact : aucune organisation connue ne le porte (on trouve une biennale d'art "NOVA_XX" à Paris, une association de quartier "NOVA", un collectif "Europa Nova"). Le nom est libre de sens, on peut donc le lire au pied de la lettre.

- **Nova** : une étoile "nouvelle". En astronomie, une naine blanche qui arrache de l'hydrogène à sa compagne jusqu'à l'emballement thermonucléaire ; l'étoile devient des milliers de fois plus brillante, puis retombe, et recommence. Les astronomes chinois anciens appelaient ces apparitions des "étoiles invitées". Par extension : l'éclat soudain, la nouveauté, le rallumage.
- **Collectif** : ce que plusieurs font et qu'aucun ne fait seul. Un vol d'étourneaux, un essaim de robots, un réseau électrique qui tient par l'équilibre de tous ses points, une communauté d'amateurs qui surveille le ciel, un groupe qui met ses mesures en commun.
- **Les deux ensemble** : des gens ordinaires qui font de la science à plusieurs. C'est le fil des 5 sujets : observer une nova, tenir un réseau, comprendre un essaim, souder son propre instrument, mesurer ses propres machines.

### 3.2 Les 5 sujets et pourquoi ceux-là

| Sujet | Ce qui vient du nom | Pourquoi il peut intéresser Gear | Fait réel qui l'ancre |
|---|---|---|---|
| T Coronae Borealis | nova, au sens propre | une échéance réelle, en cours | éruptions de 1866 et 1946 ; au 1er décembre 2026 la suivante n'a pas eu lieu |
| Microréseau | collectif : un réseau local qui peut se détacher du grand et tenir seul | réseaux de distribution, protection, manœuvres | îlotage, point de raccordement, codes ANSI des protections, norme ISA-101 des écrans de conduite |
| Essaim | collectif : l'ordre naît de règles locales | IA et systèmes multi-agents | Reynolds 1987 (3 règles), Vicsek 1995 (transition ordre-désordre), étourneaux à 6-7 voisins, 1 024 Kilobots en 2014 |
| Détecteur de muons à souder | nova : les rayons cosmiques viennent en partie d'étoiles qui explosent | électronique et soudure | environ 1 muon par cm² et par minute au sol ; détecteurs de table à scintillateur et photomultiplicateur au silicium pour moins de 100 $ de pièces |
| Banc de mesure de LLM locaux | collectif : mettre ses mesures en commun | LLM locaux, matériel | mémoire = poids + cache de contexte + surcharge ; bits par poids des quantifications GGUF |

Sujets écartés : réseau maillé LoRa de capteurs (redondant avec le microréseau pour la forme "carte de nœuds") ; fusion nucléaire (rien d'utilisable pour vrai dans un navigateur) ; science citoyenne en général (trop proche du Modèle 1).

### 3.3 Ce qui se fait (sites et applis, 2025-2026)

- Awwwards, Site de l'année 2025 : le site de Lando Norris (agence OFF+BRAND), bâti sur GSAP et WebGL. Le mouvement est devenu une attente de base sur les sites vitrines ; les catégories "Storytelling", "Scrolling" et "Unusual Navigation" existent comme filtres de galerie.
- GSAP est gratuit en entier depuis le 30 avril 2025, extensions comprises (SplitText, MorphSVG, ScrollTrigger), usage commercial permis.
- Les bibliothèques de composants "à copier" (shadcn/ui, Magic UI, Aceternity UI, React Bits, Fluid Functionalism, Rare UI, 21st.dev) ont produit un style par défaut reconnaissable : fond sombre, halo, dégradé violet, cartes identiques, texte en dégradé. Les deux "recettes" de Gear (Taste Skill, Impeccable) existent justement pour sortir de ce défaut.
- Écrans de conduite industriels : la norme ISA-101 ("écrans à haute performance") demande un fond gris neutre, des équipements sans couleur en état normal, et la couleur réservée aux anomalies. C'est l'inverse exact du tableau de bord "néon sur noir" que produisent les IA. Le Modèle 2 s'appuie dessus.

### 3.4 Les outils de Gear : ce qui a été lu et ce qui en est tiré

Les sites ont été lus le 2026-12-01 (catalogues `llms.txt`, pages de licence, dépôts GitHub). Détail et licences dans `SOURCES.md`.

| Outil | Rôle | Emploi dans cette conception |
|---|---|---|
| Impeccable (skill installé) | recette | ses 4 modes (Lire, Opérer, Convaincre, Expérience) ont servi à répartir les genres ; ses refus s'appliquent partout (section 4) ; chaque constructeur l'utilise pour vérifier le rendu |
| Taste Skill (skill installé) | recette | le Modèle 4 se construit avec son kit complet et sa porte de contrôle (c'est exactement son terrain : la page d'un produit matériel) ; ses palettes et polices pour "hardware" ont été tirées pour de vrai (section 4.3 de `modele-4`) |
| UI Skills (`baseline-ui`) | recette | liste de contrôle d'accessibilité et de mouvement reprise dans les critères d'acceptation (section 8.4) |
| GSAP | épice | Modèle 1 : ScrollTrigger, SplitText, DrawSVG |
| Motion | épice | Modèle 3 (panneaux à ressort, glisser) ; arrive aussi avec Fluid Functionalism dans le Modèle 5 |
| shadcn/ui | ingrédient | Modèle 2 : Table, Tabs, Sheet, AlertDialog, Tooltip, ToggleGroup, Chart (Recharts), entièrement rhabillés ISA-101 |
| React Bits | ingrédient | Modèle 3 : Elastic Slider, Counter, Stepper, Click Spark |
| Fluid Functionalism | ingrédient | Modèle 5 : Sidebar, CommandMenu, DataTable, Combobox, Slider, Tabs, Field, InputGroup, Switch, Dialog |
| Magic UI | ingrédient | consulté, 98 composants ; non repris (raison sous le tableau) |
| Aceternity UI | ingrédient | consulté, environ 130 composants gratuits ; non repris |
| Uiverse, Rare UI, 21st.dev | autres | consultés ; non repris |

Pourquoi Magic UI et Aceternity UI ne sont pas dans les modèles : leurs composants phares (faisceaux lumineux, halos, bordures animées, cartes 3D, météores) sont précisément le style que tout le monde reconnaît comme "fait par une IA". Gear veut "se démarquer de ce que font toutes les autres intelligences artificielles" : les mettre partout irait contre le but. Aceternity a en plus une licence maison (pas MIT) qui interdit de redistribuer les sources. Ils restent disponibles pour un futur Modèle 6.
Uiverse refuse les robots (erreur 403), Rare UI aussi ce jour-là (erreur 429) ; leurs dépôts GitHub ont été lus pour la licence. 21st.dev limite la copie gratuite à 2 composants par jour.

## 4. Règles communes aux 5 modèles

### 4.1 Méthode de couleur (celle validée par Gear le 2026-11-30)

- 5 thèmes : 4 sombres, 1 clair. Le clair est le Modèle 2, parce que la norme ISA-101 le demande pour une salle de commande éclairée ; il n'est jamais blanc (fond gris #C9CED3).
- 3 couches de profondeur visibles par thème (fond, surface, surélevé).
- Seuils mesurés (WCAG) : texte ≥ 7:1, texte secondaire ≥ 4,5:1, bordures ≥ 3:1, sur les 3 couches.
- Source unique : `donnees/jetons.json`. Les valeurs y ont été mesurées avant d'être écrites (résultats dans le fichier). Un test les remesure (section 8.4).

### 4.2 Refus d'Impeccable, appliqués partout

Aucun surtitre au-dessus d'un titre. Aucun texte en dégradé. Pas de verre flou décoratif. Pas de barre colorée sur un seul côté d'une boîte arrondie. Pas de cartes identiques "icône + titre + texte" comme structure de page. Pas de carte dans une carte. Pas d'émoji en guise d'icône. Pas de violet ni de lavande. La monochasse seulement là où il y a de la mesure ou du code (Modèles 2 et 5). Sélection de texte, curseur de saisie, barres de défilement et anneaux de focus aux couleurs du modèle.

### 4.3 Honnêteté du contenu

- Les faits scientifiques cités sont vrais et sourcés dans `SOURCES.md`.
- Tout ce qui est inventé (personnes, mesures, prix, réseau électrique) est dit inventé dans le pied de chaque modèle : "Site d'essai. Données d'exemple."
- Les chiffres que je n'ai pas pu valider à la source sont marqués "à valider" dans les fiches de modèle (positions d'étoiles du Modèle 1, architecture des modèles de langage du Modèle 5). Le constructeur les valide avant la mise en ligne.

## 5. Matrice de différence

Lecture : une ligne par dimension, une colonne par modèle. Aucune case ne se répète sur une même ligne (vérifié par script le jour de l'écriture).

| Dimension | Modèle 1 : L'Étoile invitée | Modèle 2 : Poste Nova | Modèle 3 : Murmuration | Modèle 4 : Nova-µ | Modèle 5 : Étalon |
|---|---|---|---|---|---|
| Genre | éditorial long format | tableau de bord de salle de commande | simulateur plein écran | site vitrine de produit | appli web de mesure |
| Geste du visiteur | lire | surveiller et manœuvrer | jouer et expérimenter | se laisser convaincre et réserver | mesurer, comparer, calculer |
| Mode Impeccable | Lire | Opérer, en surveillance continue | Expérience | Convaincre | Opérer, en saisie et analyse |
| Recette ou bibliothèque principale | GSAP seul, aucun composant importé | shadcn/ui + Recharts | React Bits + Motion | kit Taste Skill | Fluid Functionalism |
| Navigation | sommaire plein écran en surimpression + barre de progression de lecture | barre de 5 touches numérotées en bas, façon pupitre + bandeau d'alarmes fixe en haut | palette d'outils flottante et déplaçable, aucun menu | barre de navigation haute et pages, tirée par Taste Skill | barre latérale gauche repliable + palette de commandes Ctrl+K |
| Structure | une seule page défilante en 6 chapitres | 5 écrans fixes, zéro défilement, tout tient dans la fenêtre | un seul écran, la toile occupe tout | pages en sections d'un écran chacune | deux volets maître et détail, redimensionnables |
| Grille | colonne de lecture de 62 caractères + marge de notes à droite | mosaïque de 12 colonnes, gouttières de 8 px, tuiles jointives | aucune grille, panneaux libres sur la toile | grille de 12 colonnes centrée, bords gauche et droit égaux | lignes de table et formulaires en paires clé-valeur |
| Police des titres | Bodoni Moda | B612 | Bricolage Grotesque | Sora | Azeret Mono, graisse 700 |
| Police du texte | Literata | B612 Mono pour les valeurs | Bricolage Grotesque, largeur condensée | Figtree, Martian Mono pour les cotes | Azeret Mono, graisse 400 |
| Casse des étiquettes | petites capitales espacées | MAJUSCULES courtes, unités SI | minuscules, tutoiement | casse de phrase | notation technique, infinitif |
| Fond | brun-noir chaud #17100E | gris clair neutre #C9CED3 | noir #050505 | vert circuit imprimé #114A37 | bleu de Prusse #0F3266 |
| Accent | vermillon #FF5A3C | bleu acier #0B4F8A, couleurs vives réservées aux alarmes | lime #C6F432, magenta pour le prédateur | or de pastille #EBC65F | cyan pâle #9BE7FF |
| Bouton | lien-texte à soulignement épais qui se remplit, aucune boîte | touche rectangulaire à deux temps (sélectionner puis exécuter), coins 2 px | pastille ronde de 48 px à icône seule | bouton plein à coins doux avec flèche qui avance | pilule à étiquette qui s'épaissit, raccourci clavier affiché |
| Champ de saisie | ligne de base seule, étiquette au-dessus | champ numérique à incréments, unité collée, fond enfoncé | curseur élastique, aucun champ texte | boîte pleine arrondie du formulaire Taste | groupe de saisie à préfixe et suffixe, liste à recherche |
| Conteneur | aucun : filets fins et blancs | tuile à bordure 1 px et bandeau de titre | panneau flottant translucide déplaçable | bande pleine largeur avec photographie | cadre à trait fin façon cartouche de plan |
| Rayon des coins | sans objet (aucune boîte) | 0 à 2 px | 20 px et cercles | 12 px | 999 px sur les contrôles, 6 px sur les cadres |
| Profondeur | aucune ombre, encre sur fond | tuiles en relief par ton plus clair, sans ombre | flou d'arrière-plan sous les panneaux (effet utile : la toile reste visible) | ombre douce décalée sous les photos | cadres en creux par ton plus sombre |
| Mouvement | lié au défilement : la courbe se trace, les titres se composent | presque aucun : les valeurs changent, seule une alarme non acquittée clignote à 1 Hz | simulation continue à 60 images par seconde | entrée du héros une fois, survols, 1 ou 2 "moments" tirés | ressorts courts : surlignage qui glisse d'une ligne à l'autre |
| Densité | aérée, une idée par écran | très dense, environ 40 valeurs visibles | minimale, presque aucun texte | moyenne, 60 à 80 mots par écran | dense et tabulaire, 20 lignes visibles |
| Interaction phare | curseur de jours sur la courbe de lumière + bascule vision nocturne rouge | manœuvre d'un disjoncteur sur l'unifilaire, îlotage puis resynchronisation | régler les 3 règles, voir l'ordre naître, tracer la transition ordre-désordre | incliner le détecteur et configurer sa trousse | calculateur : ce modèle tient-il dans cette carte graphique ? |
| Deuxième fonction réelle | carnet d'observation local | acquittement d'alarmes et journal des manœuvres | prédateur, obstacles, 3 expériences guidées | guide d'assemblage à cocher, nomenclature filtrable | table triable, comparaison côte à côte, ajout d'une mesure |
| Iconographie | aucune icône, signes d'imprimerie (astérisque, manicule, numéros de note) | symboles d'unifilaire dessinés en SVG | icônes Phosphor pleines | photographies et vraies icônes de produits | icônes Tabler au trait fin |
| Image | schémas SVG faits main : carte du ciel, système double | schéma unifilaire SVG vivant | toile générative | photographies remplaçantes créditées | aucune image : barres et jauges dans les cellules |
| Graphique | courbe de lumière tracée au défilement | tendances en escalier sur 24 h (Recharts) | tracé en direct du paramètre d'ordre sur la toile | aucun graphique, un compteur de coups | barres horizontales en ligne et jauge de mémoire segmentée |
| Retour d'état | notes de marge qui se déplient | alarme non acquittée, acquittée, retour à la normale ; manœuvre refusée avec sa raison | lecture ou pause, nombre d'agents, défi réussi | validation du formulaire de réservation, récapitulatif | verdict : tient, tient en partie, ne tient pas |
| Clavier | flèches gauche et droite : chapitre ; N : vision nocturne | 1 à 5 : écrans ; A : acquitter ; Entrée : exécuter ; Échap : annuler | Espace : pause ; R : relancer ; P : prédateur ; flèches haut et bas : préréglage | Tab et lien d'évitement, rien d'autre | Ctrl+K : commandes ; / : recherche ; J et K : ligne suivante et précédente |
| Voix du texte | récit à la première personne du pluriel | télégraphique, sans phrase | ludique, impératif, tu | vendeuse et précise, vous | mode d'emploi, infinitif |
| Sur téléphone | colonne unique, notes repliées sous le paragraphe | liste d'alarmes et valeurs clés d'abord, unifilaire en défilement horizontal | toile plein écran, la palette devient un tiroir bas | sections empilées, barre d'action fixe | la table devient une liste de fiches, la barre latérale un tiroir |

## 6. La coquille : page principale "Collectif Nova" à 5 onglets

La coquille est neutre : elle ne reprend la police, la couleur ni le bouton d'aucun modèle.

### 6.1 Le bandeau d'onglets

- Bande fixe en haut de toutes les pages, haute de 44 px, exposée aux modèles par la variable CSS `--nova-bandeau: 44px` (les Modèles 2 et 3, qui remplissent la fenêtre, prennent `calc(100dvh - var(--nova-bandeau))`).
- Contenu, de gauche à droite : le nom "Collectif Nova" (lien vers `/`), puis une liste d'onglets "Modèle 1", "Modèle 2", "Modèle 3", "Modèle 4", "Modèle 5".
- Sous 560 px de large : le mot "Modèle" une seule fois, suivi de 5 onglets "1" à "5" (cibles de 44 px).
- Onglet actif : texte blanc + trait de 2 px dessous + `aria-current="page"`. Les autres : texte #A6A6AB. Survol : texte blanc.
- Sémantique : `<nav aria-label="Modèles">` avec une liste de liens (ce sont des pages, pas des onglets ARIA). Premier élément focalisable de la page : lien d'évitement "Aller au contenu".
- Couleurs : fond #0C0C0D, texte #EDEDED, bordure basse #707075. Police : Hanken Grotesk 500, 14 px. Aucune animation.
- Changer d'onglet recharge la page entière (voir 7.2). C'est voulu : chaque modèle arrive avec ses seules feuilles de style.

### 6.2 La page d'accueil `/`

Une page courte, sombre, sans carte ni image. Largeur de texte 68 caractères, alignée à gauche sur une marge de 8 % (pas de centrage).

Textes prêts à coller :

- Titre (h1) : `Collectif Nova`
- Chapeau : `Une nova, c'est une étoile qui se rallume. Un collectif, c'est ce que plusieurs font et qu'aucun ne fait seul. Ce site met les deux ensemble : cinq façons de faire de la science à plusieurs, et cinq façons de bâtir un site.`
- Paragraphe : `Ceci est un site d'essai. Chaque onglet ouvre un modèle complet, avec son sujet, sa mise en page, sa typographie, ses couleurs et sa manière de se laisser utiliser. Aucun ne ressemble au précédent. Tout s'essaie pour vrai ; rien n'est transmis, tout reste dans votre navigateur.`
- Titre (h2) : `Les cinq modèles`
- Liste numérotée en table à 3 colonnes (numéro, titre et sujet, genre), chaque ligne entière est un lien :

| N° | Titre et sujet | Genre |
|---|---|---|
| 1 | L'Étoile invitée. Dans la Couronne boréale, une étoile se prépare à se rallumer. | Récit à lire |
| 2 | Poste Nova. Tenir un microréseau électrique en équilibre, relié au grand réseau ou seul. | Tableau de bord |
| 3 | Murmuration. Trois règles simples, mille agents, et l'ordre qui apparaît. | Simulateur |
| 4 | Nova-µ. Une trousse à souder qui compte les particules venues du ciel. | Vitrine de produit |
| 5 | Étalon. Mesurer ce que valent les modèles de langage sur sa propre machine. | Appli de mesure |

- Titre (h2) : `Ce que le nom inspire`
- Paragraphe : `Les astronomes chinois appelaient "étoiles invitées" les astres qui apparaissaient là où il n'y avait rien la veille. Une nova n'est pas une étoile neuve : c'est une étoile ancienne qui, nourrie par sa voisine, s'embrase, retombe, puis recommence. L'idée nous plaît. Les bonnes trouvailles naissent rarement seules ; elles viennent de gens qui observent, mesurent, soudent et comparent ensemble, puis recommencent.`
- Pied : `Site d'essai. Personnes, mesures et prix sont des exemples inventés ; les faits scientifiques sont sourcés dans chaque modèle.`

Couleurs de l'accueil : jetons `coquille` de `donnees/jetons.json`. Police : Hanken Grotesk (titres 600, texte 400). Lignes de la table séparées par un filet #707075 ; au survol ou au focus, la ligne passe sur la couche "surface" #18181A.

### 6.3 Ce qui disparaît

Pages À propos, Services, Contact, Mentions légales, Politique de confidentialité ; bandeau de témoins ; sélecteur de langue ; tout le texte de l'agence créative fictive. Les anciennes adresses (`/fr`, `/en`, `/fr/a-propos`, `/en/services`, etc.) redirigent vers `/` (redirection temporaire dans `next.config`).
`robots` : `noindex, nofollow` sur tout le site (site d'essai au contenu fictif) ; le plan du site est retiré. Réversible en une ligne.

## 7. Choix technique

### 7.1 Garder Next.js

On garde Next.js 15 (App Router) : le projet Vercel existe, le déploiement marche, et la structure en "plusieurs mises en page racines" de l'App Router donne l'isolation dont on a besoin. On ne change pas de cadre.

Mises à niveau nécessaires, faites par le constructeur de la coquille avant tout le reste :

| Paquet | Actuel | Cible | Raison |
|---|---|---|---|
| react, react-dom | 18 | 19.2 | exigé par Fluid Functionalism et le shadcn/ui actuel |
| tailwindcss | 3.4 | 4.1 | idem ; une feuille d'entrée par modèle avec son propre `@theme` |
| next | 15.5.12 | dernière 15.5.x | correctifs |
| next-intl | 4.8 | retiré | français seulement |

### 7.2 Isolation : une mise en page racine par modèle

```
src/app/
  (accueil)/layout.tsx            <html lang="fr-CA" data-modele="coquille">
  (accueil)/page.tsx              page principale
  (accueil)/[...introuvable]/page.tsx   appelle notFound()
  (accueil)/not-found.tsx
  (m1)/modele-1/layout.tsx        <html lang="fr-CA" data-modele="m1">
  (m1)/modele-1/page.tsx
  (m2)/modele-2/layout.tsx  ...   (m2)/modele-2/[ecran]/page.tsx
  (m3)/modele-3/...
  (m4)/modele-4/...               + /assemblage, /nomenclature
  (m5)/modele-5/...               + /calculateur, /comparer, /soumettre, /protocole
src/coquille/                     BandeauNova.tsx, bandeau.css, polices de la coquille
src/modeles/m1/ ... m5/           tout le reste du modèle : composants, styles, données, tests
```

- Il n'y a pas de `src/app/layout.tsx` commun. Chaque groupe de routes a sa propre balise `<html>`. Passer d'un groupe à l'autre déclenche un chargement complet de page : les feuilles de style d'un modèle ne restent jamais chargées chez le voisin, et les éléments rendus hors de l'arbre (dialogues, infobulles) héritent bien des variables du modèle puisqu'elles sont posées sur `<html>`.
- Chaque mise en page racine importe deux choses seulement : `BandeauNova` (la coquille) et la feuille d'entrée de son modèle (`src/modeles/mN/styles.css`).
- Tailwind 4 : chaque feuille d'entrée fait son `@import "tailwindcss"`, son `@theme` et un `@source` limité à son dossier. Les Modèles 1, 3 et 4 peuvent s'en passer (CSS ordinaire ou modules CSS).
- Polices : `next/font/google`, déclarées dans le dossier du modèle. Une police n'appartient qu'à un modèle (liste fermée en 8.2).
- Composants venant d'un registre (shadcn/ui pour M2, Fluid Functionalism pour M5) : ils s'installent dans le dossier du modèle (`src/modeles/m2/ui`, `src/modeles/m5/ui`), jamais dans un `src/components/ui` commun. Les deux registres posent des fichiers de même nom (`button.tsx`, `dialog.tsx`) : chacun garde sa copie. Méthode sûre : générer dans un projet jetable hors dépôt, copier les fichiers dans le dossier du modèle, réécrire les chemins d'import.
- Données : chaque modèle copie ses JSON de `docs/refonte-2026-12/donnees/` vers `src/modeles/mN/donnees/`.
- État : mémoire du navigateur seulement (`localStorage`, clés préfixées `nova-mN-`). Aucun appel réseau, aucune API, aucun témoin.

### 7.3 Ce qui est retiré du dépôt

`src/app/[locale]/`, `src/i18n/`, `src/middleware.ts`, `messages/`, `src/components/` (ancien site), `src/hooks/` s'ils ne servent plus, les tests de l'ancien site. La suppression passe par git (tout reste dans l'historique).

## 8. Découpage pour 5 constructeurs en parallèle

### 8.1 Ordre

| Phase | Qui | Quoi | Dépend de |
|---|---|---|---|
| 0 | 1 constructeur "coquille" | retrait de l'anglais et de l'ancien site, mises à niveau, bandeau, accueil, routes vides des 5 modèles (une page "en construction" chacune), dépendances communes installées, tests de cloison, commit sur `main` | rien |
| 1 | 5 constructeurs, un par modèle, chacun dans sa branche et son arbre de travail git (`refonte/m1` à `refonte/m5`) | le modèle complet dans `src/modeles/mN/` et `src/app/(mN)/` | phase 0 |
| 2 | 1 intégrateur | fusion des 5 branches, `npm install`, suite complète, construction, contrôle de la matrice sur le rendu, mise en ligne | phase 1 |

La phase 0 installe d'avance toutes les dépendances connues pour que `package.json` bouge le moins possible ensuite : `gsap`, `@gsap/react`, `motion`, `recharts`, `radix-ui`, `@base-ui/react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css`, `lucide-react`, `@phosphor-icons/react`, `@tabler/icons-react`. Un constructeur qui a besoin d'un paquet de plus l'ajoute dans sa branche ; l'intégrateur règle les conflits de `package.json` (ils s'additionnent) et régénère le verrou.

### 8.2 Ce que chaque constructeur possède, et rien d'autre

| Constructeur | Dossiers en écriture | Fiche à lire | Données | Polices réservées | Bibliothèques permises |
|---|---|---|---|---|---|
| Coquille | `src/coquille/`, `src/app/(accueil)/`, fichiers de configuration, `src/lib/` | sections 6, 7, 8 de ce fichier | `jetons.json` (clé `coquille`) | Hanken Grotesk | aucune |
| M1 | `src/modeles/m1/`, `src/app/(m1)/` | `modele-1-etoile-invitee.md` | `m1-etoile.json` | Bodoni Moda, Literata | GSAP |
| M2 | `src/modeles/m2/`, `src/app/(m2)/` | `modele-2-poste-nova.md` | `m2-reseau.json` | B612, B612 Mono | shadcn/ui, Recharts, Lucide |
| M3 | `src/modeles/m3/`, `src/app/(m3)/` | `modele-3-murmuration.md` | `m3-prereglages.json` | Bricolage Grotesque | React Bits, Motion, Phosphor |
| M4 | `src/modeles/m4/`, `src/app/(m4)/`, `public/m4/` | `modele-4-nova-mu.md` | `m4-trousse.json` | Sora, Figtree, Martian Mono | kit Taste Skill |
| M5 | `src/modeles/m5/`, `src/app/(m5)/` | `modele-5-etalon.md` | `m5-mesures.json` | Azeret Mono | Fluid Functionalism, Motion, Tabler |

Règles de cloison :

1. Un modèle n'importe rien d'un autre modèle. Il n'importe de la coquille que `BandeauNova`.
2. Un constructeur n'écrit pas hors de ses dossiers. Besoin d'un changement dans la coquille : il le demande, il ne le fait pas.
3. Une police, une couleur d'accent, une bibliothèque de composants ou d'icônes n'appartient qu'à un modèle (tableau ci-dessus).
4. Aucun composant "commun" n'est créé pour gagner du temps : deux modèles qui ont besoin d'une table écrivent deux tables.
5. Le texte de la fiche se colle tel quel. Un manque se comble dans le ton de la fiche et se signale au rapport.

### 8.3 Ce que chaque constructeur reçoit comme lecture

Sa fiche de modèle en entier, les sections 4, 5 (sa colonne), 7.2 et 8 de ce fichier, son fichier de données, `jetons.json`. Il n'a pas à lire les fiches des autres.

### 8.4 Critères d'acceptation (tests à écrire en phase 0, à tenir verts jusqu'à la fin)

| Test | Vérifie |
|---|---|
| `cloisons` | aucun import d'un dossier `src/modeles/mA` depuis `mB` ; aucun fichier sous `src/components/` |
| `polices` | chaque famille `next/font` n'apparaît que dans un seul modèle |
| `contraste` | pour chaque thème de `jetons.json` : texte ≥ 7:1, secondaire ≥ 4,5:1, bordure ≥ 3:1 sur les 3 couches ; fond clair jamais plus lumineux que #E7EAED |
| `francais` | aucune trace de `next-intl`, de `messages/en.json`, de `lang="en"`, de `/en` dans les routes |
| `hors-sujet` | les mots "Auxo", "Loi 25", "CRM", "cookies" n'apparaissent nulle part sous `src/` |
| `donnees-exemple` | tout courriel est en `example.com`, tout téléphone en 555-01xx |
| `routes` | `/` et `/modele-1` à `/modele-5` (et leurs sous-pages) se rendent sans erreur ; les anciennes adresses redirigent vers `/` |
| `bandeau` | 5 liens "Modèle 1" à "Modèle 5", `aria-current` sur l'actif, lien d'évitement en premier |
| par modèle | les fonctions listées sous "Critères d'acceptation" de sa fiche (logique pure testée hors navigateur : simulation du réseau, règles de l'essaim, calcul de mémoire, prix de la trousse, échelle de magnitude) |

Contrôles sur le rendu, par l'intégrateur, en navigateur sans fenêtre :

- capture de chaque modèle à 1440, 768 et 390 px ;
- lecteur naïf (agent neuf, captures seules) : "ces 5 écrans viennent-ils du même site ?" La réponse attendue est non ;
- liste `baseline-ui` (UI Skills) : focus visible partout, `prefers-reduced-motion` respecté (M1 : tout affiché sans animation ; M3 : démarre en pause), aucune cible tactile sous 44 px, rien ne déborde à 320 px ;
- Modèle 4 : la porte de Taste Skill (`gate.mjs`) rend `GATE: PASS`, ou `GATE: OPEN` avec chaque dérogation écrite et motivée.

### 8.5 Durées réalistes

Coquille : 45 min. Chaque modèle : 60 à 90 min (M2 et M3 sont les plus longs à cause de la simulation). Intégration et mise en ligne : 30 min.

## 9. Décisions prises sans question, à connaître

| Décision | Raison | Réversible |
|---|---|---|
| 4 thèmes sombres, 1 clair (Modèle 2, gris) | méthode de thèmes de Gear ; le clair est justifié par la norme des salles de commande | oui, jetons |
| Pas de bandeau de témoins ni de pages légales | aucune collecte, aucun témoin, parole de Gear sur ce projet | oui |
| `noindex` sur tout le site | contenu fictif, site d'essai | oui, une ligne |
| Magic UI et Aceternity UI consultés mais non repris | leur style est celui dont Gear veut se démarquer | oui, Modèle 6 |
| Changement d'onglet = rechargement complet | isolation totale des styles | oui, mais à éviter |
| Modèles de langage réels (Llama, Qwen, Gemma, Phi, Mistral) avec des vitesses d'exemple | plus parlant pour Gear que des noms inventés ; l'écran dit "données d'exemple" | oui |

## 10. Manques et risques

- **Photographies du Modèle 4** : le produit est fictif, donc aucune photo n'existe. Taste Skill prévoit des photographies remplaçantes libres de droits, créditées en une ligne de pied. Si sa recherche de photos n'aboutit pas, repli sur Wikimedia Commons (cartes électroniques, fer à souder, scintillateur), licences CC citées.
- **Formulaire du Modèle 4** : la porte de Taste Skill attend un vrai envoi avant d'afficher une confirmation. Ici rien n'est envoyé (site d'essai) : dérogation à écrire, avec ce motif.
- **Chiffres validés le 2026-12-01 (T-1013)** : positions d'étoiles (Modèle 1), architecture des modèles de langage (Modèle 5). Ils viennent de ma mémoire, pas d'une source relue aujourd'hui.
- **Uiverse et Rare UI** : sites non lisibles par robot ce jour-là ; seules leurs licences ont été vérifiées sur GitHub.
- **Modèle 2 sur téléphone** : un écran de conduite n'est pas fait pour 390 px. La fiche prévoit une vue réduite honnête plutôt qu'une miniature illisible.
