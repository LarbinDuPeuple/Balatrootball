// Carte joueur : tout le décor fixe est peint une seule fois dans une texture, les reflets et la fatigue sont animés par-dessus.
import Phaser from 'phaser';
import { PLAYERS, CLUBS, UPGRADES, shortName } from '../game/logic.js';
import { S } from '../game/state';
import { portraitTex, paintBadge, paintStar, STYLE_COLOR, STYLE_DESC } from './icons';
import { drawStyle } from '../art/icons';
import { drawFlag } from '../art/flags';
import { POS_BG } from '../art/kits';
import { lum } from '../art/portrait';
import { notch, tex, type Ctx } from '../art/canvas';
import { C, FONT, fmt, hex } from './theme';
import type { TipContent } from './Tooltip';

export { shortName };
export const CARD_W = 120, CARD_H = 180;
const PAD = 8; // marge de la texture autour de la carte (contour et ombre)

export type Rarity = 'bronze' | 'argent' | 'or' | 'star' | 'legende';
/** Les classiques vont du bronze à l'or selon leur force ; les stars ont leur propre cadre. */
export function rarity(p: any): Rarity { return p.star ? (p.f >= 88 ? 'legende' : 'star') : p.f >= 65 ? 'or' : p.f >= 35 ? 'argent' : 'bronze'; }
// cadre : clair, moyen, sombre
const FRAME: Record<Rarity, [string, string, string]> = {
  bronze: ['#e8ae7c', '#b9744a', '#7c4630'], argent: ['#f2f7ff', '#aebcd2', '#6b7a98'], or: ['#fff0a8', '#f0b832', '#a86c14'],
  star: ['#d9c2ff', '#9460ee', '#4c2a9c'], legende: ['#fff2b8', '#2a2138', '#120c1c'],
};
const ACCENT: Record<Rarity, number> = { bronze: C.bronze, argent: C.silver, or: C.goldcard, star: C.purple, legende: C.gold };

function text(c: Ctx, s: string, x: number, y: number, px: number, fill: string, maxW: number, align: CanvasTextAlign = 'left', stroke?: string, sw = 4) {
  c.font = `${px}px ${FONT}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  const w = c.measureText(s).width, k = Math.min(1, maxW / w);
  c.save(); c.translate(x, y); c.scale(k, Math.max(k, .82));
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = sw; c.strokeText(s, 0, 0); }
  c.fillStyle = fill; c.fillText(s, 0, 0); c.restore();
}

function paintCard(scene: Phaser.Scene, c: Ctx, p: any) {
  const w = CARD_W, h = CARD_H, r = rarity(p), [hi, mid, lo] = FRAME[r], ink = hex(C.edge);
  c.translate(PAD, PAD);
  notch(c, -1, 4, w + 6, h + 3, 9, 'rgba(8,4,20,.45)');
  notch(c, -3, -3, w + 6, h + 6, 9, ink);
  // cadre métallique en biais
  const g = c.createLinearGradient(0, 0, w, h);
  if (r === 'legende') [[0, hi], [.12, '#e0a92e'], [.3, mid], [.5, '#4a3a62'], [.7, mid], [.88, '#e0a92e'], [1, hi]].forEach(([o, k]) => g.addColorStop(o as number, k as string));
  else [[0, hi], [.25, mid], [.48, hi], [.52, mid], [1, lo]].forEach(([o, k]) => g.addColorStop(o as number, k as string));
  notch(c, 0, 0, w, h, 7, g);
  // bandeau du club
  const [a, b] = (CLUBS as any)[p.club] || ['#445566', '#f4f4f4'], light = lum(a) > .62;
  c.fillStyle = ink; c.fillRect(5, 5, w - 10, 131);
  c.fillStyle = a; c.fillRect(6, 6, w - 12, 15); c.fillStyle = b; c.fillRect(6, 19, w - 12, 2);
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(6, 6, w - 12, 3);
  c.fillStyle = ink; c.fillRect(7, 6.5, 19, 13); c.save(); c.translate(8, 7.5); c.scale(17 / 24, 11 / 16); drawFlag(c, p.nat); c.restore();
  text(c, p.club.toUpperCase(), 30, 17.4, 13, light ? ink : '#fff8e6', w - 40);
  // portrait (le bas des épaules est coupé)
  c.imageSmoothingEnabled = false;
  const src = scene.textures.get(portraitTex(scene, 'j', p.id)).getSourceImage() as HTMLCanvasElement;
  c.drawImage(src, 0, 0, src.width, src.height * (113 / 121), 6, 22, 108, 113);
  // cartouche du nom et des styles
  c.fillStyle = ink; c.fillRect(5, 137, w - 10, 38);
  const pc = POS_BG[p.pos];
  c.fillStyle = r === 'legende' ? '#2a2138' : '#fff4d6'; c.fillRect(6, 138, w - 12, 36);
  c.fillStyle = pc; c.fillRect(6, 138, 29, 17); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(6, 138, 29, 2);
  text(c, p.pos, 20.5, 151.4, 14, '#1a1220', 27, 'center');
  text(c, shortName(p).toUpperCase(), 39, 151.8, 15.5, r === 'legende' ? '#ffd766' : '#1a1220', w - 48);
  c.fillStyle = r === 'legende' ? '#443658' : '#dccba0'; c.fillRect(6, 155, w - 12, 1);
  p.styles.forEach((s: string, i: number) => { c.save(); c.translate(9 + i * 19, 157); paintBadge(c, 16, STYLE_COLOR[s], q => drawStyle(q, s)); c.restore(); });
  // force, dans un écusson en bas à gauche du portrait
  const strong = p.star || p.f >= 65, big = p.f >= 100;
  const sh = (o: number) => new Path2D(`M${8 - o} ${97 - o} L${42 + o} ${97 - o} L${42 + o} ${119 + o * .4} Q${42 + o} ${129 + o} 25 ${135 + o * 1.4} Q${8 - o} ${129 + o} ${8 - o} ${119 + o * .4} Z`);
  c.fillStyle = ink; c.fill(sh(2.5)); c.fillStyle = strong ? '#ffc93c' : p.f >= 35 ? '#d5e0f2' : '#e2a478'; c.fill(sh(0));
  c.save(); c.clip(sh(0)); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(8, 97, 34, 4); c.fillStyle = 'rgba(80,30,10,.2)'; c.fill(new Path2D('M25 97 L42 97 L42 136 L25 136 Z')); c.restore();
  text(c, String(p.f), 25, 122.5, big ? 22 : 26, '#1a1220', 33, 'center');
  if (p.star) paintStar(c, 21, 36, 27);
}
export function cardTex(scene: Phaser.Scene, id: string) {
  return tex(scene, 'carte_' + id, CARD_W + PAD * 2, CARD_H + PAD * 2, c => paintCard(scene, c, (PLAYERS as any)[id]));
}
/** Bandes irisées qui glissent sur les cartes rares. */
function foilTex(scene: Phaser.Scene, holo: boolean) {
  const key = holo ? 'foil_holo' : 'foil_or';
  if (scene.textures.exists(key)) return key;
  const n = 128, t = scene.textures.createCanvas(key, n, n)!, c = t.getContext(), img = c.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = ((x + y) % n) / n, i = (y * n + x) * 4, k = Phaser.Display.Color.HSVToRGB(u, .55, 1) as any;
    const a = holo ? .5 + .5 * Math.sin(u * Math.PI * 6) : Math.max(0, 1 - Math.abs(u - .5) * 9);
    img.data[i] = holo ? k.r : 255; img.data[i + 1] = holo ? k.g : 236; img.data[i + 2] = holo ? k.b : 170; img.data[i + 3] = a * 255;
  }
  c.putImageData(img, 0, 0); t.refresh();
  return key;
}

export class CardView extends Phaser.GameObjects.Container {
  id: string; p: any; selected = false; homeX = 0; homeY = 0; phase = Math.random() * 6;
  pips: Phaser.GameObjects.Graphics; sway = true; hovered = false; private foil?: Phaser.GameObjects.TileSprite; private ring?: Phaser.GameObjects.Graphics; private hint?: Phaser.GameObjects.Graphics; private ups?: Phaser.GameObjects.Container;
  constructor(scene: Phaser.Scene, x: number, y: number, id: string) {
    super(scene, x, y);
    this.id = id; const p = this.p = (PLAYERS as any)[id], r = rarity(p);
    this.add(scene.add.image(0, 0, cardTex(scene, id)).setDisplaySize(CARD_W + PAD * 2, CARD_H + PAD * 2));
    if (p.star || r === 'or') {
      this.foil = scene.add.tileSprite(0, 0, CARD_W - 4, CARD_H - 4, foilTex(scene, p.star)).setBlendMode(Phaser.BlendModes.ADD).setAlpha(r === 'legende' ? 0.2 : p.star ? 0.15 : 0.26);
      this.add(this.foil);
      const fn = (t: number) => { this.foil!.tilePositionX = t * (p.star ? 0.02 : 0.045) + this.x * 0.5 + this.phase * 30; };
      scene.events.on('update', fn); this.once('destroy', () => scene.events.off('update', fn));
    }
    this.pips = scene.add.graphics();
    this.add(this.pips);
    this.drawUps();
    this.setSize(CARD_W, CARD_H);
    scene.add.existing(this);
  }
  setFatigue(used: number, limit: number) {
    const g = this.pips; g.clear();
    for (let i = 0; i < limit; i++) { const x = CARD_W / 2 - 18 - i * 11, y = CARD_H / 2 - 20; g.fillStyle(C.edge, 1).fillRect(x - 1.5, y - 1.5, 10, 13); g.fillStyle(i < limit - used ? C.green : C.red, 1).fillRect(x, y, 7, 10); g.fillStyle(0xffffff, 0.4).fillRect(x, y, 7, 2); }
  }
  /** Contour lumineux de la carte choisie. */
  setSelected(v: boolean) {
    if (this.selected === v) return; this.selected = v;
    if (v && !this.ring) { this.ring = this.scene.add.graphics(); this.ring.lineStyle(4, C.gold, 1).strokeRect(-CARD_W / 2 - 4, -CARD_H / 2 - 4, CARD_W + 8, CARD_H + 8); this.ring.lineStyle(8, C.gold, 0.25).strokeRect(-CARD_W / 2 - 9, -CARD_H / 2 - 9, CARD_W + 18, CARD_H + 18); this.addAt(this.ring, 0); }
    this.ring?.setVisible(v);
  }
  /** Étiquettes des améliorations de la partie en cours, empilées à droite du portrait. */
  drawUps() {
    this.ups?.destroy();
    const u = (S.G?.squad?.includes(this.id) && S.G.up?.[this.id]) || {}, keys = Object.keys(u).filter(k => (UPGRADES as any)[k]);
    if (!keys.length) return;
    const box = this.ups = this.scene.add.container(0, 0); this.add(box);
    keys.forEach((k, i) => {
      const up = (UPGRADES as any)[k], label = k === 'muscu' ? '+' + 25 * u[k] : up.tag, y = -CARD_H / 2 + 30 + i * 21, x = CARD_W / 2 - 6;
      const t = this.scene.add.text(x - 4, y + 9, label, { fontFamily: FONT, fontSize: '14px', color: '#1a1220' }).setOrigin(1, 0.5);
      const w = t.width + 9, g = this.scene.add.graphics();
      g.fillStyle(C.edge, 1).fillRect(x - w - 1, y - 1, w + 2, 20); g.fillStyle(C.gold, 1).fillRect(x - w, y, w, 18); g.fillStyle(0xffffff, 0.35).fillRect(x - w, y, w, 3);
      box.add([g, t]);
    });
  }
  /** Liseré bleu : ce joueur partage le pays d'un joueur choisi. */
  setHint(v: boolean) {
    if (v && !this.hint) { this.hint = this.scene.add.graphics(); this.hint.lineStyle(4, C.sky, 1).strokeRect(-CARD_W / 2 - 3, -CARD_H / 2 - 3, CARD_W + 6, CARD_H + 6); this.hint.lineStyle(8, C.sky, 0.25).strokeRect(-CARD_W / 2 - 7, -CARD_H / 2 - 7, CARD_W + 14, CARD_H + 14); this.addAt(this.hint, 0); }
    this.hint?.setVisible(v);
  }
  setHome(x: number, y: number, rot = 0) { this.homeX = x; this.homeY = y; this.setData('rot', rot); }
  tick(t: number) {
    if (!this.sway) return;
    const lift = this.selected ? -34 : this.hovered ? -12 : 0, dx = (this.homeX - this.x) * 0.25;
    this.x += dx;
    this.y += (this.homeY + lift + Math.sin(t / 700 + this.phase) * 2 - this.y) * 0.25;
    // la carte s'incline dans le sens de sa course
    const rot = (this.selected ? 0 : this.getData('rot') || 0) + Math.sin(t / 900 + this.phase) * 0.014 + Phaser.Math.Clamp(dx * 0.006, -0.25, 0.25);
    this.rotation += (rot - this.rotation) * 0.2;
  }
}

/** Contenu de l'info-bulle d'un joueur. */
export function cardTip(id: string, extra: string[] = []): TipContent {
  const p = (PLAYERS as any)[id];
  const lines = [
    ...(p.power ? [`★ ${p.power.name} : ${p.power.desc}`] : []),
    `Pays : ${p.nat} · poste : ${p.pos}`,
    `${p.club} · années ${p.dec}`,
    ...Object.entries((S.G?.squad?.includes(id) && S.G.up?.[id]) || {}).filter(([k]) => (UPGRADES as any)[k]).map(([k, n]) => `Amélioré · ${(UPGRADES as any)[k].name}${(n as number) > 1 ? ' x' + n : ''} : ${(UPGRADES as any)[k].desc}`),
    ...p.styles.map((s: string) => `${s} : ${STYLE_DESC[s]}`),
    `Salaire ${fmt(p.salary)} par match · valeur ${fmt(p.price)}`,
    ...extra,
  ];
  return { title: p.name, sub: `${p.pos} · force ${p.f}${p.star ? ' · star' : ''}`, lines, accent: ACCENT[rarity(p)], portrait: id };
}

