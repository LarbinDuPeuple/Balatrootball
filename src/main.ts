import Phaser from 'phaser';
import '@fontsource/jersey-25/latin.css';
import '@fontsource/jersey-25/latin-ext.css';
import { C, FONT } from './ui/theme';
import { H, K, W } from './ui/screen';
import { TitleScene } from './scenes/TitleScene';
import { MatchScene } from './scenes/MatchScene';
import { MercatoScene } from './scenes/MercatoScene';
import { fullscreenButton } from './ui/fullscreen';
import { sound } from './audio';

async function boot() {
  // La police doit être chargée avant le premier texte Phaser (lettres accentuées et d'Europe centrale comprises).
  try { await Promise.all([document.fonts.load('20px ' + FONT, 'Aé'), document.fonts.load('20px ' + FONT, 'čŁğ')]); } catch { /* police de secours */ }
  (window as any).game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: W * K, height: H * K,
    backgroundColor: C.night,
    antialias: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 2 },
    scene: [TitleScene, MatchScene, MercatoScene],
  });
}
sound.init();
boot();
fullscreenButton();
