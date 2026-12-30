# Balatrootball (nom de travail : Mercato)

Roguelike deckbuilder de football : on recrute des footballeurs, on enchaîne des mouvements et des combos (club, nationalité, génération, style) pour battre le mur du gardien adverse, et on gère le mercato entre les matchs.

## Lancer le jeu

```bash
npm install
npm run dev      # serveur local, ouvrir l'adresse affichée (aussi accessible depuis un téléphone sur le même wifi)
npm run build    # version de production dans dist/
```

Le jeu tourne sur [Phaser 3](https://phaser.io) en TypeScript, dans une scène fixe 1280×720 (16:9) agrandie pour remplir l'écran. Sur téléphone, il se joue en paysage.

## Organisation

- `src/game/logic.js` : toutes les règles (joueurs, mouvements, synergies, économie, saison). Aucun lien avec l'affichage.
- `src/art/portrait.ts` : moteur de portraits (dessin vectoriel ramené sur une grille de pixels) piloté par des mots-clés.
- `src/art/looks.ts` : une fiche par joueur et par entraîneur (teint, coiffure, barbe, visage, accessoires). C'est ici qu'on retouche un visage.
- `src/art/kits.ts`, `flags.ts`, `icons.ts`, `pitch.ts` : maillots, drapeaux, pictogrammes et terrain animé.
- `src/ui/` : composants (cartes joueurs, tuiles, boutons, fenêtres, décor de stade). `screen.ts` règle la densité de rendu.
- `src/audio/` : le son. `synth.ts` (instruments et bruitages joués en direct), `music.ts` (partitions des quatre musiques), `index.ts` (mixage, réglages, foule).
- `scripts/audio.mjs` : recalcule `public/son/*.mp3` après une retouche des partitions (ffmpeg requis). Tout est original, aucun son externe.
- `src/scenes/` : écran titre et booster, match, mercato.
- `scripts/sim.mjs` : simulation d'équilibrage (`npm run sim`).
- `scripts/e2e.mjs` : test de bout en bout dans Chromium (`npm run build && node scripts/e2e.mjs <dossier-captures> <pc|phone> <1|2>`).
- `scripts/check-looks.mjs` : vérifie que chaque joueur et entraîneur a un visage et que chaque club a ses couleurs.
- `prototype-v0/` : premier prototype en une page HTML, gardé pour référence.

Projet privé : les noms de vrais joueurs sont utilisés pour un usage personnel uniquement.
