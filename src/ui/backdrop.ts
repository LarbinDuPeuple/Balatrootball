// Décor de stade en nocturne, partagé par toutes les scènes (ambiance différente selon l'écran).
import Phaser from 'phaser';
import { mix } from '../art/portrait';
import { C, H, W, hex, onUpdate } from './theme';

export type Mood = 'titre' | 'match' | 'boss' | 'mercato';
// ciel haut, ciel bas, tribune, pelouse sombre, pelouse claire, halo
const MOODS: Record<Mood, [string, string, string, string, string, string]> = {
  titre: ['#0c1030', '#2c3a86', '#171b40', '#12583f', '#176b49', '#9fd0ff'],
  match: ['#0a1226', '#1c4660', '#122038', '#124f38', '#165f40', '#c8f4ff'],
  boss: ['#1a0618', '#6e1a34', '#2a0f26', '#3a1434', '#46183a', '#ffb0a0'],
  mercato: ['#140c30', '#5a2c80', '#21153f', '#2a1c52', '#322160', '#ffd9a0'],
};
const CROWD = ['#f0523d', '#ffc93c', '#4aa8ff', '#fff4d6', '#8a93c8', '#5fd068', '#b07cff'];

function paint(scene: Phaser.Scene, mood: Mood) {
  const key = 'stade_' + mood;
  if (scene.textures.exists(key)) return key;
  const w = 320, h = 180, [s0, s1, st, g0, g1] = MOODS[mood];
  const t = scene.textures.createCanvas(key, w, h)!, c = t.getContext();
  let seed = 11; const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // ciel en bandes tramées
  for (let y = 0; y < 70; y++) for (let x = 0; x < w; x++) { const v = y / 70 * 6 + ((x + y) % 2 ? .25 : -.25); c.fillStyle = mix(s0, s1, Math.min(1, Math.floor(v) / 6)); c.fillRect(x, y, 1, 1); }
  for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${.15 + r() * .5})`; c.fillRect(Math.floor(r() * w), Math.floor(r() * 40), 1, 1); }
  // toit et tribunes en arc
  const top = (x: number) => 46 + Math.round(12 * (1 - ((x - 160) / 160) ** 2));
  for (let x = 0; x < w; x++) {
    const y0 = top(x); c.fillStyle = mix(st, '#ffffff', .16); c.fillRect(x, y0 - 5, 1, 2); c.fillStyle = mix(st, '#000000', .35); c.fillRect(x, y0 - 3, 1, 5);
    c.fillStyle = st; c.fillRect(x, y0 + 2, 1, 104 - y0);
    if (x % 26 === 0) { c.fillStyle = mix(st, '#ffffff', .1); c.fillRect(x, y0 - 3, 1, 14); }
  }
  for (let y = 50; y < 102; y += 3) for (let x = 0; x < w; x += 2) if (y > top(x) + 5 && y !== 77 && y !== 74 && r() < .8) { c.fillStyle = mix(CROWD[Math.floor(r() * CROWD.length)], st, .42 + r() * .4); c.fillRect(x + (y % 2), y, 1, 2); c.fillStyle = mix('#e8b48c', st, .5); c.fillRect(x + (y % 2), y - 1, 1, 1); }
  c.fillStyle = mix(st, '#000000', .4); for (let x = 0; x < w; x++) c.fillRect(x, Math.max(top(x) + 6, 74), 1, 4);
  // panneaux publicitaires
  for (let i = 0; i < 10; i++) { c.fillStyle = mix([hex(C.gold), hex(C.red), hex(C.sky), hex(C.cream)][i % 4], st, .35); c.fillRect(i * 32, 101, 31, 6); c.fillStyle = 'rgba(0,0,0,.3)'; for (let k = 0; k < 5; k++) c.fillRect(i * 32 + 5 + k * 5, 103, 3, 2); }
  // pelouse en perspective
  for (let y = 107; y < h; y++) { const d = (y - 88) / 92; for (let x = 0; x < w; x++) { const u = (x - 160) / d, band = Math.floor((u + 4000) / 46) % 2; c.fillStyle = mix(band ? g1 : g0, '#000000', Math.max(0, .34 - d * .34)); c.fillRect(x, y, 1, 1); } }
  c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(0, 111, w, 1);
  for (let a = 0; a < 200; a++) { const q = a / 200 * Math.PI; c.fillRect(Math.round(160 + 74 * Math.cos(q)), Math.round(180 - 34 * Math.sin(q)), 1, 1); }
  t.refresh(); t.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return key;
}

function shared(scene: Phaser.Scene) {
  if (scene.textures.exists('faisceau')) return;
  const b = scene.textures.createCanvas('faisceau', 256, 512)!, x = b.getContext(), g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g;
  for (let i = 0; i < 5; i++) { x.globalAlpha = .3; x.beginPath(); x.moveTo(124, 0); x.lineTo(132, 0); x.lineTo(150 + i * 24, 512); x.lineTo(106 - i * 24, 512); x.fill(); }
  b.refresh();
  const v = scene.textures.createCanvas('vignette', 256, 144)!, vc = v.getContext(), grd = vc.createRadialGradient(128, 72, 50, 128, 72, 155);
  grd.addColorStop(0, 'rgba(6,4,20,0)'); grd.addColorStop(1, 'rgba(6,4,20,.72)'); vc.fillStyle = grd; vc.fillRect(0, 0, 256, 144); v.refresh();
  const l = scene.textures.createCanvas('lueur', 128, 128)!, lc = l.getContext(), lg = lc.createRadialGradient(64, 64, 2, 64, 64, 64);
  lg.addColorStop(0, 'rgba(255,255,255,1)'); lg.addColorStop(.25, 'rgba(255,255,255,.4)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); lc.fillStyle = lg; lc.fillRect(0, 0, 128, 128); l.refresh();
  const s = scene.textures.createCanvas('scan', 4, 4)!, sc = s.getContext(); sc.fillStyle = 'rgba(0,0,0,.2)'; sc.fillRect(0, 0, 4, 1); s.refresh();
  const p = scene.textures.createCanvas('px', 8, 8)!, pc = p.getContext(); pc.fillStyle = '#ffffff'; pc.fillRect(0, 0, 8, 8); p.refresh();
}

/** Stade, projecteurs qui balaient, flashs dans la tribune et confettis lents. */
export function backdrop(scene: Phaser.Scene, mood: Mood = 'match') {
  shared(scene);
  const halo = Phaser.Display.Color.HexStringToColor(MOODS[mood][5]).color, add = Phaser.BlendModes.ADD;
  scene.add.image(0, 0, paint(scene, mood)).setOrigin(0).setDisplaySize(W, H);
  [[150, 70, 26], [1130, 70, -26], [470, 50, 10], [810, 50, -10]].forEach(([x, y, a], i) => {
    const beam = scene.add.image(x, y, 'faisceau').setOrigin(0.5, 0).setAngle(-a).setTint(halo).setBlendMode(add).setAlpha(i < 2 ? 0.34 : 0.16).setDisplaySize(420, 780);
    scene.tweens.add({ targets: beam, angle: -a + (i % 2 ? 9 : -9), duration: 5200 + i * 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const lamp = scene.add.image(x, y, 'lueur').setTint(halo).setBlendMode(add).setDisplaySize(150, 90).setAlpha(0.85);
    scene.tweens.add({ targets: lamp, alpha: 0.6, duration: 1700 + i * 300, yoyo: true, repeat: -1 });
    const g = scene.add.graphics(); g.fillStyle(C.edge, 1).fillRect(x - 30, y - 14, 60, 26); for (let k = 0; k < 8; k++) g.fillStyle(0xffffff, 0.95).fillRect(x - 26 + (k % 4) * 14, y - 10 + Math.floor(k / 4) * 10, 10, 7);
  });
  const flash = scene.add.image(0, 0, 'lueur').setBlendMode(add).setAlpha(0);
  let next = 400;
  onUpdate(scene, (_t, dt) => { next -= dt; flash.alpha = Math.max(0, flash.alpha - dt / 160); if (next < 0) { next = 250 + Math.random() * 900; flash.setPosition(Math.random() * W, 230 + Math.random() * 150).setDisplaySize(46, 46).setAlpha(1); } });
  scene.add.particles(0, 0, 'px', { x: { min: 0, max: W }, y: -10, lifespan: 9000, speedY: { min: 40, max: 90 }, speedX: { min: -25, max: 25 }, scale: { min: 0.4, max: 0.9 }, rotate: { min: 0, max: 360 }, alpha: { start: 0.5, end: 0 }, tint: [C.gold, C.red, C.sky, C.cream], frequency: 420, advance: 8000 });
  scene.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(W, H);
}
/** Lignes d'écran cathodique, très légères. */
export function crt(scene: Phaser.Scene) { scene.add.tileSprite(0, 0, W, H, 'scan').setOrigin(0).setDepth(1000).setAlpha(0.28); }

/** Explosion de confettis. */
export function burst(scene: Phaser.Scene, x: number, y: number, tint: number[] = [C.gold, C.red, 0xffffff, C.sky], n = 110, depth = 720) {
  const em = scene.add.particles(x, y, 'px', { speed: { min: 140, max: 680 }, angle: { min: 0, max: 360 }, lifespan: { min: 600, max: 1500 }, scaleX: { start: 1.5, end: 0.2 }, scaleY: { start: 1, end: 0.6 }, rotate: { start: 0, end: 540 }, gravityY: 620, tint, emitting: false }).setDepth(depth);
  em.explode(n); scene.time.delayedCall(1700, () => em.destroy());
}
