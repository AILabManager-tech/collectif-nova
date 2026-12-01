# Porte de Taste Skill, Modèle 4 (Nova-µ)

Dernière ligne de `gate.mjs` : **GATE: PASS** (avec 4 dérogations écrites ci-dessous).
Première passe réelle : 14 FAIL ; deuxième : 2 ; troisième : 1 ; build neuf (`--start --new`) après corrections : PASS.
Page vérifiée : le site construit, servi en local (`next start`), `http://127.0.0.1:24521/modele-4`, kind `tech`, page `product`.

Piège rencontré : la porte calcule son empreinte sur le dossier où vit `.taste-skill` (ici `public/m4`) et non sur `src/`. Une correction faite seulement dans `src/` laissait donc la porte rejouer ses anciens résultats. Un fichier d'empreinte (`public/m4/stamp.json`, non versionné) a servi à forcer chaque vraie passe.

## Dérogations (`waivers.json`, 4 sur 5 permises)

| Contrôle | Où | Raison |
|---|---|---|
| container-edges | `a.nova-evitement` | lien d'évitement du bandeau Collectif Nova, commun aux cinq modèles et imposé par la coquille |
| container-edges | `header.nova-bandeau` | bandeau d'onglets fixé en haut par la coquille ; la page se décale de 44 px autour de lui (`--nav` 116 px, `--padt` 164 px) |
| section-gaps | héros / `#particule` à 390 px | le héros du produit finit par la photographie au bord de l'écran, comme le kit le prévoit ; l'écart ne peut valoir que le haut de la section suivante |
| hero-lines | `section.hero h1` à 390 px | le contrôle remplit le titre à 39 caractères et exige 2 lignes ; le vrai titre (32 px, plus grand que les h2 à 30 px) prend 3 lignes et le héros tient dans l'écran |

## Les 3 dérogations de la fiche (section 1)

Aucune n'a eu à être écrite : le contrôleur ne les a pas signalées comme échecs (la liste donne 13 avertissements non bloquants).
1. Courriels en `example.com` : le pied affiche `bonjour@example.com` ; le contrôleur ne bloque pas.
2. Formulaire sans envoi réel : le formulaire est le nôtre (classe `m4-form`, jamais `form.form`), sans `action` ni `data-endpoint` ; aucune requête réseau, le récapitulatif s'affiche dans la page et les valeurs restent dans le navigateur.
3. Produit, prix et chiffres inventés : dit dans le pied.

## Écarts avec le kit, assumés

- Le kit est chargé comme fichiers simples (`public/m4/assets`) après l'hydratation de React (`Kit.tsx`), parce que ses scripts ajoutent des nœuds. Il est allégé : ni objets 3D, ni scènes, ni effets, ni photothèque (inutilisés).
- Le décalage de 44 px du bandeau est posé par jetons (`--nav`, `--padt`) dans `styles.css`.
- Sur téléphone, les sections de plus d'un écran valent deux écrans (`--hm: 2`), le pied est en `g2m`.
- Avertissements restants, non bloquants : étiquettes du bandeau de la coquille (cibles tactiles), `label-centre` du bouton du bandeau du kit, `no-visual` du téléphone sur la réservation.
