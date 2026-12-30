// Icônes et bulles d'info des mouvements, styles, entraîneurs et consignes.
import Phaser from 'phaser';
import { C, K, hex, shade } from './theme';
import { MOVES, STAFF, ITEMS, unlockText } from '../game/logic.js';
import { drawItem, drawMove, drawStar, drawStyle } from '../art/icons';
import { coachPortrait, playerPortrait } from '../art/kits';
import { renderPortrait } from '../art/portrait';
import { drawFlag } from '../art/flags';
import { notch, pic, pixelate, tex, type Ctx } from '../art/canvas';

export const TIER_NAME: Record<string, string> = { base: 'Base', commun: 'Commun', rare: 'Rare', epique: 'Épique', legende: 'Légendaire' };
export const TIER_COLOR: Record<string, number> = { base: 0x8d97bd, commun: C.green, rare: C.sky, epique: C.purple, legende: C.gold };
export const STYLE_COLOR: Record<string, number> = { Vitesse: C.sky, Technique: C.purple, Physique: C.red, Leader: 0xe0a020, Pressing: 0x3fae58, 'Spécialiste': C.orange };
export const STYLE_DESC: Record<string, string> = {
  Vitesse: '3 dans l\'action : +1 précision (+2 à la première possession)',
  Technique: '3 dans l\'action : +1 changement (une fois par match)',
  Physique: '3 dans l\'action : mur -15 %',
  Leader: 'Calme la règle Ego quand 3 stars jouent ensemble',
  Pressing: '3 dans l\'action : mur -10 % jusqu\'à la fin du match',
  'Spécialiste': 'Permet le Coup de pied arrêté (joueur seul)',
};

/** Pastille carrée : contour, couleur, relief, puis le dessin en gros pixels. */
export function paintBadge(ctx: Ctx, size: number, color: number, draw: (c: Ctx) => void, full = false) {
  const n = Math.max(3, Math.round(size / 10)), b = Math.max(1.5, size / 18);
  notch(ctx, 0, 0, size, size, n, hex(C.edge)); notch(ctx, b, b, size - 2 * b, size - 2 * b, n * .7, hex(color));
  const px = Math.min(32, Math.round(size * K * .8)), art = pixelate(24, px, draw), m = full ? b * 1.9 : b * 1.6;
  if (!full) { ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(b * 2, b, size - 4 * b, b); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(b * 2, size - 2 * b, size - 4 * b, b); }
  ctx.imageSmoothingEnabled = false; ctx.drawImage(art, m, m, size - 2 * m, size - 2 * m);
}
const badge = (scene: Phaser.Scene, x: number, y: number, key: string, size: number, color: number, draw: (c: Ctx) => void, full = false) =>
  pic(scene, x, y, tex(scene, `${key}_${size}`, size, size, c => paintBadge(c, size, color, draw, full)), size);

export const moveIcon = (scene: Phaser.Scene, x: number, y: number, k: string, size = 32) => { const col = TIER_COLOR[(MOVES as any)[k].tier]; return badge(scene, x, y, 'mv_' + k, size, col, c => drawMove(c, k, hex(col)), true); };
export const itemIcon = (scene: Phaser.Scene, x: number, y: number, k: string, size = 32) => badge(scene, x, y, 'it_' + k, size, shade(C.sky, -0.35), c => drawItem(c, k));
export const styleIcon = (scene: Phaser.Scene, x: number, y: number, s: string, size = 18) => badge(scene, x, y, 'st_' + s, size, STYLE_COLOR[s], c => drawStyle(c, s));
export const paintStar = (c: Ctx, x: number, y: number, size: number) => { const a = pixelate(24, Math.min(24, Math.round(size * K * .7)), q => drawStar(q, 12, 12.6, 10.4)); c.imageSmoothingEnabled = false; c.drawImage(a, x - size / 2, y - size / 2, size, size); };
export const flagIcon = (scene: Phaser.Scene, x: number, y: number, nat: string, w = 24) => pic(scene, x, y, tex(scene, 'fl_' + nat, 24, 16, c => drawFlag(c, nat)), w, w * 2 / 3);

/** Portrait seul (100 x 112), en gros pixels nets. */
export function portraitTex(scene: Phaser.Scene, kind: 'j' | 'c', id: string) {
  const key = `pt_${kind}_${id}`;
  if (!scene.textures.exists(key)) scene.textures.addCanvas(key, renderPortrait(kind === 'j' ? playerPortrait(id) : coachPortrait(id), 72, 4));
  return key;
}
/** Joueur détouré, sans fond, pour les bannières de but. */
export function cutoutTex(scene: Phaser.Scene, id: string) {
  const key = 'dt_' + id;
  if (!scene.textures.exists(key)) scene.textures.addCanvas(key, renderPortrait({ ...playerPortrait(id), clear: true }, 72, 5));
  return key;
}
/** Entraîneur en carré, encadré de la couleur de sa rareté. */
export function staffIcon(scene: Phaser.Scene, x: number, y: number, k: string, size = 32) {
  const col = STAFF_TIER_COLOR[(STAFF as any)[k]?.tier || 'commun'];
  return pic(scene, x, y, tex(scene, `sb_${k}_${size}`, size, size, c => {
    const n = Math.max(3, Math.round(size / 10)), b = Math.max(1.5, size / 20);
    notch(c, 0, 0, size, size, n, hex(C.edge)); notch(c, b, b, size - 2 * b, size - 2 * b, n * .7, hex(col));
    // cadrage serré sur le visage
    const src = renderPortrait(coachPortrait(k), 72, 1); c.imageSmoothingEnabled = size * K < 60; c.drawImage(src, 7, 6, 58, 58, 2 * b, 2 * b, size - 4 * b, size - 4 * b);
  }), size);
}
export const STAFF_TIER_COLOR = TIER_COLOR, STAFF_TIER_NAME = TIER_NAME;

const strength = (k: string, lv: number) => `${(MOVES as any)[k].base + 10 * lv} base × ${String(Math.round(((MOVES as any)[k].prec + 0.5 * lv) * 10) / 10).replace('.', ',')} précision`;
export function moveTip(k: string, lv: number) {
  const mv = (MOVES as any)[k];
  return { title: mv.name + (lv ? ` niv. ${lv + 1}` : ''), sub: 'Mouvement ' + (mv.tier === 'base' ? 'de base' : TIER_NAME[mv.tier].toLowerCase()), lines: [mv.desc, ...(mv.ex ? [mv.ex] : []), strength(k, lv)], accent: TIER_COLOR[mv.tier] };
}
export function staffTip(k: string, locked = false, cost?: number) {
  const s = (STAFF as any)[k], c = cost ?? s.cost;
  return { title: s.name, sub: `${s.role} · ${TIER_NAME[s.tier].toLowerCase()}`, lines: [s.desc, locked ? `Verrouillé : ${unlockText(k)}` : `Prix : ${c} M€ · revente ${Math.floor(s.cost / 2)} M€`], accent: STAFF_TIER_COLOR[s.tier] };
}
export function itemTip(k: string, inMatch = false) { const s = (ITEMS as any)[k]; return { title: s.name, sub: 'Consigne à usage unique', lines: [s.desc, ...(inMatch ? ['Touche pour l\'utiliser maintenant'] : [])], accent: C.sky }; }
