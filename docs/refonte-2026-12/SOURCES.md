# Sources et licences

Tout a été consulté le 2026-12-01. "Repris" veut dire : du code, un composant ou une règle entre dans le site. "Consulté" : lu, non repris.

## 1. Recettes (méthode)

| Outil | Adresse | Licence (vérifiée sur) | Statut | Emploi |
|---|---|---|---|---|
| Impeccable | https://impeccable.style · https://github.com/pbakaus/impeccable | Apache-2.0 (API GitHub) | repris | modes Lire, Opérer, Convaincre, Expérience pour répartir les genres ; liste de refus (CONCEPTION.md 4.2) ; contrôle du rendu par chaque constructeur |
| Taste Skill 2.5.1 | https://www.tasteskill.dev · https://github.com/Leonxlnx/taste-skill | MIT (API GitHub) | repris | Modèle 4 construit avec son kit, son tirage et sa porte ; palettes et polices "hardware" tirées avec `start.mjs deal` |
| UI Skills | https://www.ui-skills.com · https://github.com/ibelick/ui-skills | MIT (API GitHub) | repris en partie | règles `baseline-ui` (focus visible, mouvement réduit, cibles tactiles) dans les critères d'acceptation |

## 2. Ingrédients (composants)

| Outil | Adresse | Licence (vérifiée sur) | Statut | Emploi |
|---|---|---|---|---|
| shadcn/ui | https://ui.shadcn.com | MIT, "Copyright (c) 2023 shadcn" (LICENSE.md du dépôt) | repris | Modèle 2 : Table, ToggleGroup, Tooltip, Slider, ScrollArea, Sheet, Input, Chart |
| Recharts | https://recharts.org · https://github.com/recharts/recharts | MIT (API GitHub) | repris | Modèle 2 : tendances |
| React Bits | https://reactbits.dev · https://github.com/DavidHDev/react-bits | MIT + Commons Clause v1.0, "Copyright (c) 2026 David Haz" (LICENSE.md) : usage personnel et commercial permis, revente ou redistribution des composants eux-mêmes interdite | repris | Modèle 3 : Elastic Slider, Counter, Stepper, Click Spark |
| Fluid Functionalism | https://www.fluidfunctionalism.com · https://github.com/mickadesign/fluid-functionalism | MIT (API GitHub) | repris | Modèle 5 : sidebar-app, command-menu, data-table, combobox, select, switch, slider, field, input-group, input-copy, code-block, confirmation, button, systèmes tokens/surfaces/springs/font-weight |
| Magic UI | https://magicui.design | MIT, "Copyright (c) Magic UI" (LICENSE.md) ; Magic UI Pro sous licence à part | consulté (98 composants lus dans `llms.txt`) | non repris : style trop reconnaissable ; l'idée du compteur qui roule est écartée au profit d'un simple liseré (Modèle 2) |
| Aceternity UI | https://ui.aceternity.com | "Aceternity License", licence maison, pas MIT : produits finis permis pour soi ou ses clients, redistribution des sources et revente en gabarits interdites (page /licence) | consulté (environ 130 composants gratuits lus dans `llms.txt`) | non repris |
| Rare UI | https://www.rareui.com · https://github.com/Codewithswappy/RareUI | MIT + Commons Clause + attribution (fichier LICENSE) | consulté : site inaccessible aux robots ce jour-là (erreur 429), licence lue sur GitHub | non repris |
| Uiverse | https://uiverse.io · https://github.com/uiverse-io/galaxy | MIT (API GitHub) | consulté : site inaccessible aux robots (erreur 403), licence lue sur GitHub | non repris |
| 21st.dev | https://21st.dev | pas de licence générale affichée ; "le code atterrit dans votre dépôt comme votre code" ; 2 copies gratuites par jour | consulté | non repris |

## 3. Épices (animation) et icônes

| Outil | Adresse | Licence (vérifiée sur) | Statut | Emploi |
|---|---|---|---|---|
| GSAP | https://gsap.com | licence standard "No Charge" de Webflow, en vigueur depuis le 30 avril 2025 : gratuit, usage commercial permis, toutes les extensions comprises (SplitText, ScrollTrigger, DrawSVG, MorphSVG) ; interdit dans un outil qui concurrence la création d'animations sans code de Webflow (https://gsap.com/community/standard-license/) | repris | Modèle 1 : ScrollTrigger, SplitText, DrawSVG |
| Motion | https://motion.dev | MIT, "Copyright (c) 2024 Motion B.V." (LICENSE.md) | repris | Modèle 3 (ressorts, glisser) ; dépendance de Fluid Functionalism dans le Modèle 5 |
| Phosphor Icons | https://phosphoricons.com | MIT | repris | Modèle 3 |
| Tabler Icons | https://tabler.io/icons | MIT | repris | Modèle 5 |
| Lucide | https://lucide.dev | ISC | repris (déjà dans le dépôt) | Modèle 2 |

## 4. Polices (toutes sur Google Fonts, licence SIL Open Font 1.1)

| Police | Modèle |
|---|---|
| Hanken Grotesk | coquille |
| Bodoni Moda (Google Fonts), Literata (fichiers dans `src/modeles/m1/fonts/`, OFL) | Modèle 1 |
| B612, B612 Mono | Modèle 2 |
| Bricolage Grotesque | Modèle 3 |
| Sora, Figtree, Martian Mono | Modèle 4 (jumelage "sora" de Taste Skill) |
| Azeret Mono | Modèle 5 |

Le constructeur confirme la licence de chaque police sur sa page Google Fonts au moment de l'installer.

## 5. Faits scientifiques

| Fait utilisé | Source |
|---|---|
| T Coronae Borealis : distance (2 990 ± 80 années-lumière), magnitude au repos (environ 10), éruptions du 12 mai 1866 (magnitude 2,0, John Birmingham) et du 9 février 1946 (magnitude 3,0), période orbitale de 227,55 jours, naine blanche de 1,35 masse solaire, compagne géante rouge, surnom "Blaze Star" approuvé par l'UAI le 22 septembre 2025, aucune éruption observée en novembre 2026 | https://en.wikipedia.org/wiki/T_Coronae_Borealis |
| Nova : mécanisme (accrétion d'hydrogène, emballement vers 20 millions de kelvins), masse éjectée d'environ 1/10 000 de masse solaire, 25 à 75 novae par an dans la Galaxie dont une dizaine découvertes, une à l'œil nu tous les 12 à 18 mois, différence avec la supernova, baisse d'éclat de 2023, "au 1er décembre 2026 l'éruption prévue n'a pas eu lieu" | https://en.wikipedia.org/wiki/Nova |
| Dispersion d'au moins 10 ans autour d'un écart moyen d'environ 80 ans ; pas de date ferme | forum de la British Astronomical Association, https://britastro.org/forums/topic/preparing-for-the-eruption-of-t-crb/page/8 ; prépublication arXiv 2607.05200 (vue en résultat de recherche, non lue en entier) |
| Échelle des magnitudes (5 magnitudes = facteur 100) ; "étoile invitée" (kè xīng) ; chute rapide puis second maximum de T CrB ; magnitudes d'Alphecca (2,2) et d'Epsilon CrB (4,1) ; positions d'étoiles | connaissances générales ; positions (J2000) et magnitudes des 10 étoiles de la carte **validées le 2026-12-01** contre les fiches Wikipédia anglophones (licence CC BY-SA 4.0, données SIMBAD/Hipparcos citées par ces fiches) : écart nul à trois décimales d'heure et deux décimales de degré ; magnitudes dans l'intervalle publié (Iota CrB 4,96 ≈ 5,0 ; Delta CrB 4,63 ≈ 4,6) ; T CrB au repos ≈ 10, éruptions 1866 (≈ 2,0) et 1946 (≈ 3,0) |
| Boids : Craig Reynolds, 1986, publié à SIGGRAPH 1987 ; trois règles (séparation, alignement, cohésion) | https://en.wikipedia.org/wiki/Boids |
| Kilobot : Harvard (Radhika Nagpal, Michael Rubenstein), 3,3 cm, moins de 15 $ de pièces, vibreurs et infrarouge | https://en.wikipedia.org/wiki/Kilobot |
| 1 024 Kilobots assemblés en formes (Science, 2014) ; étourneaux suivant 6 ou 7 voisins (Ballerini et coll., 2008) ; transition ordre-désordre (Vicsek et coll., 1995) | connaissances générales, publications citées de mémoire : à confirmer par le constructeur (titres et années) avant mise en ligne |
| Muon : environ 10 000 par m² et par minute au sol (soit 1 par cm² et par minute), vie moyenne de 2,2 microsecondes, 207 fois la masse de l'électron | https://en.wikipedia.org/wiki/Muon |
| Détecteur de table à scintillateur plastique et photomultiplicateur au silicium, moins de 100 $ de pièces (CosmicWatch v3X, S. Axani et coll., Journal of Instrumentation, 2025). Sa licence est non commerciale : rien n'en est repris, ni plans, ni nom, ni images | https://arxiv.org/abs/2508.12111 |
| Distribution des muons en cos² de l'angle au zénith ; création vers 15 km d'altitude ; dilatation du temps | connaissances générales de physique |
| Microréseau : réseau local à frontières électriques définies, pilotable comme une seule entité ; fonctionnement en îlot ; point de raccordement | https://en.wikipedia.org/wiki/Microgrid |
| Écrans de conduite : fond gris neutre, couleur réservée à l'anormal, équipement sans couleur en état normal, contraste minimal de 3:1 | synthèses de la norme ANSI/ISA-101.01-2015 : https://control.com/technical-articles/going-gray/ ; https://www.yokogawa.com/ca/library/resources/media-publications/isa-101-toward-a-more-effective-hmi-strategy/ . La norme elle-même n'a pas été lue. |
| Codes de fonction des protections (27, 59, 81, 50/51, 25, 32, 52) | numérotation ANSI/IEEE C37.2, connaissance générale |
| Mémoire d'un modèle de langage local : poids + cache de contexte + surcharge ; environ 4,85 bits par poids en Q4_K_M ; cache = 2 × contexte × couches × dimension × 2 octets | https://flaviocopes.com/llm-vram-requirements/ ; https://dev.to/maxvyaznikov/how-much-vram-do-you-actually-need-to-run-llms-locally-2604 |
| Architecture des modèles (couches, têtes, paramètres) et bits par poids des autres quantifications | couches, têtes KV, dimension de tête et contexte maximal des 7 modèles **validés le 2026-12-01** contre le `config.json` de chaque dépôt Hugging Face (Phi-3.5-mini-instruct, Mistral-7B-v0.3, Llama-3.1-8B, gemma-2-9b, Qwen2.5-14B, Qwen2.5-32B, Llama-3.3-70B-Instruct ; copies unsloth pour les dépôts à accès restreint) : 0 écart. Bits par poids des quantifications : valeurs usuelles de llama.cpp, approximatives |

## 6. Ce qui se fait

| Constat | Source |
|---|---|
| Site de l'année 2025 d'Awwwards : landonorris.com par OFF+BRAND (Webflow, GSAP, WebGL) | https://www.awwwards.com/annual-awards/winners |
| GSAP gratuit pour tous | https://webflow.com/blog/gsap-becomes-free |
| Recherche du nom "Collectif Nova" : aucune organisation homonyme trouvée | recherche web du 2026-12-01 |

## 7. Ce qui est inventé

Les personnes nommées, le microréseau, la trousse Nova-µ et ses prix, toutes les mesures du Modèle 5, les entrées du carnet du Modèle 1. Chaque modèle le dit dans son pied ou son cartouche.
