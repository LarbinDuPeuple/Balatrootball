import { defineConfig } from 'vite';
// Les polices sont intégrées au JS/CSS : le jeu s'affiche pareil hors ligne et dans une page fermée au réseau.
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 2500, assetsInlineLimit: 60000 } });
