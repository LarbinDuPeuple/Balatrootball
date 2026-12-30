// Scène logique en 1280 x 720, rendue à la densité de l'écran pour des textes et des portraits nets.
import type Phaser from 'phaser';
export const W = 1280, H = 720;
function density() {
  const long = Math.max(innerWidth, innerHeight), short = Math.min(innerWidth, innerHeight);
  const need = Math.min(long / W, short / H) * (window.devicePixelRatio || 1);
  return Math.min(2, Math.max(1, Math.ceil(need * 2) / 2)); // 1, 1,5 ou 2 : au-delà, coûteux sans gain visible
}
export const K = density();
/** À appeler au début de chaque scène : la caméra garde le repère 1280 x 720. */
export function setupCamera(scene: Phaser.Scene) { scene.cameras.main.setOrigin(0, 0).setZoom(K).setScroll(0, 0); }
