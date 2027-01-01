# Balatrootball (nom de travail : Mercato)

Roguelike deckbuilder de football : on recrute des footballeurs, on joue des combinaisons pour battre le mur du gardien adverse, et on gère le mercato entre les matchs.

## Calcul des points

Comme au poker, chaque carte a deux infos : le pays fait la couleur, le poste fait la valeur. Dix combinaisons, connues dès le départ et qui montent de niveau : Frappe, Compatriotes (2 du même pays), Deux paires, Ligne (3 du même poste), Sélection (3 du même pays), Montée (les 4 postes), Ossature (3 + 2), Bloc national (4), Équipe nationale (5), Montée nationale (les 4 postes d'un même pays). On demande toujours « au moins », jamais « exactement ».

Danger = (base de la combinaison + force des joueurs qui comptent) × précision. Club, génération et style ne comptent qu'à travers les entraîneurs et les pouvoirs de stars, qui ajoutent de la précision, la multiplient joueur par joueur, font se déclencher des joueurs deux fois ou grandissent au fil de la saison. Un but si le danger passe le mur, puis un de plus chaque fois qu'il fait 10 fois le mur.

Le booster Préparation améliore un joueur pour toute la partie (+25 force, +5 précision, précision x1,5, double nationalité, polyvalence, titulaire, double déclenchement). Chaque joueur recruté donne le droit d'en vendre un : l'effectif ne peut pas fondre à 5 joueurs d'un même pays.

## Lancer le jeu

```bash
npm install
npm run dev      # serveur local, ouvrir l'adresse affichée (aussi accessible depuis un téléphone sur le même wifi)
npm run build    # version de production dans dist/
```

Le jeu tourne sur [Phaser 3](https://phaser.io) en TypeScript, dans une scène fixe 1280×720 (16:9) agrandie pour remplir l'écran. Sur téléphone, il se joue en paysage.

## Organisation

- `src/game/logic.js` : toutes les règles (joueurs, combinaisons, entraîneurs, économie, saison). Aucun lien avec l'affichage. `evaluate()` rend le calcul étape par étape pour le décompte à l'écran.
- `src/art/portrait.ts` : moteur de portraits (dessin vectoriel ramené sur une grille de pixels) piloté par des mots-clés.
- `src/art/looks.ts` : une fiche par joueur et par entraîneur (teint, coiffure, barbe, visage, accessoires). C'est ici qu'on retouche un visage.
- `src/art/kits.ts`, `flags.ts`, `icons.ts`, `pitch.ts` : maillots, drapeaux, pictogrammes et terrain animé.
- `src/ui/` : composants (cartes joueurs, tuiles, boutons, fenêtres, décor de stade). `screen.ts` règle la densité de rendu.
- `src/audio/` : le son. `synth.ts` (instruments et bruitages joués en direct), `music.ts` (partitions des quatre musiques), `index.ts` (mixage, réglages, foule).
- `scripts/audio.mjs` : recalcule `public/son/*.mp3` après une retouche des partitions (ffmpeg requis). Tout est original, aucun son externe.
- `src/scenes/` : écran titre et booster, match, mercato.
- `scripts/sim.mjs` : simulation d'équilibrage (`npm run sim`) : un bot joue des saisons entières, mercato compris.
- `scripts/e2e.mjs` : test de bout en bout dans Chromium (`npm run build && node scripts/e2e.mjs <dossier-captures> <pc|phone> <1|2>`).
- `scripts/check-looks.mjs` : vérifie que chaque joueur et entraîneur a un visage et que chaque club a ses couleurs.
- `prototype-v0/` : premier prototype en une page HTML, gardé pour référence.

Projet privé : les noms de vrais joueurs sont utilisés pour un usage personnel uniquement.
