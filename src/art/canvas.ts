// Outils communs aux dessins procéduraux : textures nettes à la densité de l'écran, et rendu en gros pixels.
import Phaser from 'phaser';
import { K } from '../ui/screen';

export type Ctx = CanvasRenderingContext2D;
/** Texture dessinée dans un repère w x h, stockée à la densité de l'écran. À afficher avec pic(). */
export function tex(scene: Phaser.Scene, key: string, w: number, h: number, draw: (ctx: Ctx) => void) {
  if (scene.textures.exists(key)) return key;
  const t = scene.textures.createCanvas(key, Math.ceil(w * K), Math.ceil(h * K))!, ctx = t.getContext();
  ctx.save(); ctx.scale(K, K); draw(ctx); ctx.restore();
  t.refresh();
  return key;
}
/** Image à la taille demandée, quelle que soit la densité de sa texture. */
export function pic(scene: Phaser.Scene, x: number, y: number, key: string, w: number, h = w) {
  return scene.add.image(x, y, key).setDisplaySize(w, h);
}
/** Dessine en vecteurs dans un repère n x n, puis ramène sur une grille de px pixels aux bords francs. */
export function pixelate(n: number, px: number, draw: (ctx: Ctx) => void): HTMLCanvasElement {
  const ss = 4, big = document.createElement('canvas'); big.width = big.height = px * ss;
  const b = big.getContext('2d')!; b.scale(px * ss / n, px * ss / n); draw(b);
  const out = document.createElement('canvas'); out.width = out.height = px;
  const o = out.getContext('2d')!, src = b.getImageData(0, 0, px * ss, px * ss).data, dst = o.createImageData(px, px);
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
    // moyenne des 4 pixels centraux : lisible en petit, sans flou visible
    let r = 0, g = 0, bl = 0, a = 0;
    for (const [dx, dy] of [[1, 1], [2, 1], [1, 2], [2, 2]]) { const i = ((y * ss + dy) * px * ss + x * ss + dx) * 4, al = src[i + 3]; r += src[i] * al; g += src[i + 1] * al; bl += src[i + 2] * al; a += al; }
    const j = (y * px + x) * 4; if (a) { dst.data[j] = r / a; dst.data[j + 1] = g / a; dst.data[j + 2] = bl / a; } dst.data[j + 3] = a > 500 ? 255 : 0;
  }
  o.putImageData(dst, 0, 0);
  return out;
}
/** Rectangle à coins en escalier, la forme de base de toute l'interface. */
export function notch(ctx: Ctx, x: number, y: number, w: number, h: number, n: number, fill: string | CanvasGradient) {
  ctx.fillStyle = fill; ctx.beginPath(); const m = n / 2;
  ctx.moveTo(x + n, y); ctx.lineTo(x + w - n, y); ctx.lineTo(x + w - n, y + m); ctx.lineTo(x + w - m, y + m); ctx.lineTo(x + w - m, y + n); ctx.lineTo(x + w, y + n);
  ctx.lineTo(x + w, y + h - n); ctx.lineTo(x + w - m, y + h - n); ctx.lineTo(x + w - m, y + h - m); ctx.lineTo(x + w - n, y + h - m); ctx.lineTo(x + w - n, y + h); ctx.lineTo(x + n, y + h);
  ctx.lineTo(x + n, y + h - m); ctx.lineTo(x + m, y + h - m); ctx.lineTo(x + m, y + h - n); ctx.lineTo(x, y + h - n); ctx.lineTo(x, y + n); ctx.lineTo(x + m, y + n); ctx.lineTo(x + m, y + m); ctx.lineTo(x + n, y + m); ctx.closePath(); ctx.fill();
}
