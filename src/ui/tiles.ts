// Tuiles de choix : entraîneurs, mouvements, consignes et entraînement, façon carte.
import Phaser from 'phaser';
import { ITEMS, MOVES, STAFF, moveBase, movePrec } from '../game/logic.js';
import { C, dec, fit, notchG, shade, txt, big } from './theme';
import { itemIcon, moveIcon, portraitTex, TIER_COLOR, TIER_NAME } from './icons';
import { pic } from '../art/canvas';

export class Tile extends Phaser.GameObjects.Container {
  bg: Phaser.GameObjects.Graphics; w: number; h: number; accent: number; picked = false;
  constructor(scene: Phaser.Scene, x: number, y: number, w: number, h: number, kind: string, name: string, accent: number) {
    super(scene, x, y);
    this.w = w; this.h = h; this.accent = accent; this.bg = scene.add.graphics();
    this.add([this.bg, fit(txt(scene, 0, -h / 2 + 15, kind.toUpperCase(), 12, C.ink).setOrigin(0.5), w - 20),
      fit(txt(scene, 0, h / 2 - 22, name, 18, C.cream).setOrigin(0.5), w - 18)]);
    this.setSize(w, h); this.draw(); scene.add.existing(this);
  }
  draw() {
    const { w, h, accent } = this, g = this.bg, x = -w / 2, y = -h / 2;
    g.clear();
    notchG(g, x, y + 7, w + 4, h, 9, C.edge, 0.5);
    if (this.picked) notchG(g, x - 9, y - 9, w + 18, h + 18, 12, C.gold);
    notchG(g, x - 3, y - 3, w + 6, h + 6, 9, C.edge);
    notchG(g, x, y, w, h, 7, accent);
    g.fillStyle(0xffffff, 0.3).fillRect(x + 7, y + 2, w - 14, 3);
    g.fillStyle(C.edge, 1).fillRect(x + 5, y + 26, w - 10, h - 32);
    g.fillStyle(shade(accent, -0.68), 1).fillRect(x + 7, y + 28, w - 14, h - 36);
    g.fillStyle(C.edge, 0.55).fillRect(x + 7, y + h - 42, w - 14, 34);
  }
  setOn(v: boolean) { this.picked = v; this.draw(); return this; }
}

/** Base × précision, dans les couleurs du calcul de match. */
export function formula(scene: Phaser.Scene, x: number, y: number, base: number, prec: number, size = 14) {
  const a = big(scene, 0, 0, String(base), size, C.sky).setOrigin(0, 0.5), m = txt(scene, a.width + 5, 0, '×', size, C.cream).setOrigin(0, 0.5), b = big(scene, m.x + m.width + 5, 0, dec(prec), size, C.red).setOrigin(0, 0.5);
  const c = scene.add.container(x, y, [a, m, b]); c.setData('w', b.x + b.width); return c;
}
export function moveTile(scene: Phaser.Scene, x: number, y: number, w: number, h: number, k: string, lv: number, desc = true) {
  const mv = (MOVES as any)[k], t = new Tile(scene, x, y, w, h, 'Entraînement · niveau ' + (lv + 1) + ' vers ' + (lv + 2), mv.name, TIER_COLOR[mv.tier]), icon = Math.min(84, h * 0.38);
  const f = formula(scene, 0, -h / 2 + 44 + icon + 18, moveBase(k, lv + 1), movePrec(k, lv + 1), 16); f.x = -f.getData('w') / 2;
  t.add([moveIcon(scene, 0, -h / 2 + 38 + icon / 2, k, icon), f]);
  if (desc) t.add(txt(scene, 0, h / 2 - 46, mv.desc, 13, C.cream2, { align: 'center', wordWrap: { width: w - 24 } }).setOrigin(0.5, 1).setLineSpacing(-3));
  return t;
}
export function staffTile(scene: Phaser.Scene, x: number, y: number, w: number, h: number, k: string) {
  const s = (STAFF as any)[k], t = new Tile(scene, x, y, w, h, TIER_NAME[s.tier], s.name, TIER_COLOR[s.tier]);
  // portrait entier (du sommet du crâne au col), encadré ; l'effet tient dessous
  const ph = h - 128, sc = ph / 250, im = pic(scene, 0, 0, portraitTex(scene, 'c', k), 288 * sc, 323 * sc).setCrop(0, 14, 288, 250);
  im.setOrigin(0.5, 0).setY(-h / 2 + 30 - 14 * sc);
  t.add(scene.add.graphics().fillStyle(C.edge, 1).fillRect(-144 * sc - 3, -h / 2 + 27, 288 * sc + 6, ph + 6));
  t.add([im, txt(scene, 0, h / 2 - 46, s.desc, 14, C.cream2, { align: 'center', wordWrap: { width: w - 22 } }).setOrigin(0.5, 1).setLineSpacing(-4)]);
  return t;
}
export function itemTile(scene: Phaser.Scene, x: number, y: number, w: number, h: number, k: string) {
  const it = (ITEMS as any)[k], t = new Tile(scene, x, y, w, h, 'Consigne', it.name, C.sky);
  t.add([itemIcon(scene, 0, -h / 2 + 82, k, 84), txt(scene, 0, h / 2 - 48, it.desc, 14, C.cream2, { align: 'center', wordWrap: { width: w - 24 } }).setOrigin(0.5, 1).setLineSpacing(-3)]);
  return t;
}

/** Pochette de booster fermée. */
export function packArt(scene: Phaser.Scene, x: number, y: number, w: number, h: number, name: string, color: number, art: Phaser.GameObjects.GameObject[], spent = false) {
  const g = scene.add.graphics(), c = spent ? C.panel2 : color, x0 = -w / 2, y0 = -h / 2;
  g.fillStyle(C.edge, 0.45).fillRect(x0 + 5, y0 + 9, w, h);
  g.fillStyle(C.edge, 1).fillRect(x0 - 3, y0 - 3, w + 6, h + 6); g.fillStyle(c, 1).fillRect(x0, y0, w, h);
  // rayons, soudures dentelées et reflet
  if (!spent) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.2; g.fillStyle(0xffffff, 0.13).fillTriangle(0, 4, Phaser.Math.Clamp(w * Math.cos(a), x0, -x0), Phaser.Math.Clamp(h * Math.sin(a), y0, -y0), Phaser.Math.Clamp(w * Math.cos(a + 0.45), x0, -x0), Phaser.Math.Clamp(h * Math.sin(a + 0.45), y0, -y0)); }
  g.fillStyle(shade(c, -0.35), 1).fillRect(x0, y0, w, 13).fillRect(x0, -y0 - 13, w, 13);
  g.fillStyle(0xffffff, 0.25); for (let i = 3; i < w - 3; i += 6) g.fillRect(x0 + i, y0 + 3, 2, 7).fillRect(x0 + i, -y0 - 10, 2, 7);
  g.fillStyle(0xffffff, spent ? 0.04 : 0.22).fillRect(x0 + 5, y0 + 13, 5, h - 26);
  g.fillStyle(C.edge, 1).fillRect(x0, -y0 - 46, w, 29); g.fillStyle(spent ? C.panel : C.cream, 1).fillRect(x0, -y0 - 44, w, 25);
  const t = fit(txt(scene, 0, -y0 - 31.5, name.toUpperCase(), 16, spent ? C.muted : C.ink).setOrigin(0.5), w - 8);
  const box = scene.add.container(x, y, [g, ...(spent ? [] : art), t]); box.setSize(w, h);
  return box;
}
