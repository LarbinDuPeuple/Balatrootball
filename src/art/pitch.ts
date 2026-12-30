// Terrain animé du match (480 x 272) : joueurs, passes en cloche, tir, plongeon du gardien et filet qui tremble.
import type { Ctx } from './canvas';
import { PLAYERS } from '../game/logic.js';
import { PLAYER_LOOKS } from './looks';
import { lum, mix, parseLook, rgb, spriteSkin } from './portrait';

export const PITCH_W = 480, PITCH_H = 272;
const GY = 137, GOAL = 27, SW = 22, SH = 28;
interface Skin { shirt: string; trim: string; shorts: string; hair: string; skin: string; cut: string }
interface Actor { x: number; y: number; hx: number; hy: number; tx: number; ty: number; s: Skin; dir: 1 | -1; pose: 'run' | 'kick' | 'joie' | 'plonge'; poseT: number; ph: number; id?: string }
const HOME = [[26, 137], [92, 84], [92, 190], [156, 112], [156, 164], [206, 72], [206, 202], [222, 137]];

const cache = new Map<string, HTMLCanvasElement>();
function sprite(s: Skin, pose: string, f: number): HTMLCanvasElement {
  const key = [s.shirt, s.trim, s.shorts, s.hair, s.skin, s.cut, pose, f].join();
  let out = cache.get(key); if (out) return out;
  const a = document.createElement('canvas'); a.width = SW; a.height = SH; const c = a.getContext('2d')!;
  const r = (x: number, y: number, w: number, h: number, k: string) => { c.fillStyle = k; c.fillRect(x, y, w, h); };
  if (pose === 'plonge') { r(3, 14, 10, 7, s.shirt); r(12, 15, 5, 5, s.skin); r(12, 14, 5, 2, s.hair); r(15, 9, 3, 6, s.shirt); r(16, 6, 4, 4, '#fff4d6'); r(0, 15, 4, 3, s.shorts); r(0, 19, 3, 2, '#1a1220'); }
  else {
    const up = pose === 'joie' ? [0, -2, -3, -1][f] : f % 2 ? -1 : 0, y = 5 + up;
    // jambes
    const L = pose === 'kick' ? [[-1, 5], [5, 3]] : pose === 'joie' ? [[0, 4], [4, 4]] : [[[0, 5], [4, 3]], [[1, 4], [3, 4]], [[2, 3], [3, 5]], [[1, 4], [3, 4]]][f];
    [[7, L[0]], [7, L[1]]].forEach(([x, l]: any, i) => { r(x + l[0], y + 15, 3, l[1], i ? mix(s.skin, '#2a1020', .25) : s.skin); r(x + l[0], y + 14 + l[1], 3, 2, s.trim); r(x + l[0], y + 16 + l[1], 4, 1, '#1a1220'); });
    r(7, y + 12, 8, 4, s.shorts); r(6, y + 5, 10, 8, s.shirt); r(9, y + 5, 4, 1, s.trim); r(14, y + 6, 2, 7, mix(s.shirt, '#0a0418', .25));
    if (pose === 'joie') { r(3, y - 1, 3, 7, s.shirt); r(16, y - 1, 3, 7, s.shirt); r(3, y - 3, 3, 3, s.skin); r(16, y - 3, 3, 3, s.skin); }
    else { const d = [0, 1, 0, -1][f]; r(4, y + 6 + d, 2, 4, s.shirt); r(4, y + 10 + d, 2, 2, s.skin); r(16, y + 6 - d, 2, 4, s.shirt); r(16, y + 10 - d, 2, 2, s.skin); }
    // tête et coupe reconnaissable
    r(8, y - 2, 7, 7, s.skin); r(14, y - 1, 1, 5, mix(s.skin, '#2a1020', .25)); r(12, y + 1, 1, 1, '#1a1220');
    if (!['chauve'].includes(s.cut)) { if (s.cut === 'couronne') { r(7, y, 2, 3, s.hair); } else { r(8, y - 3, 7, 2, s.hair); r(7, y - 2, 2, 4, s.hair); } }
    if (['afro', 'miniafro', 'boucle', 'bouclelong'].includes(s.cut)) { r(7, y - 5, 9, 3, s.hair); r(6, y - 4, 2, 6, s.hair); r(15, y - 4, 1, 4, s.hair); }
    if (['long', 'milong', 'mulet', 'dreadlong', 'bouclelong', 'queue', 'divin'].includes(s.cut)) r(5, y - 1, 3, 8, s.hair);
    if (['crete', 'brosse', 'banane', 'hightop'].includes(s.cut)) r(10, y - 5, 4, 3, s.hair);
    if (s.cut === 'chignon') r(6, y - 5, 4, 3, s.hair);
  }
  out = document.createElement('canvas'); out.width = SW; out.height = SH; const o = out.getContext('2d')!;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) o.drawImage(a, dx, dy);
  o.globalCompositeOperation = 'source-in'; o.fillStyle = '#141024'; o.fillRect(0, 0, SW, SH); o.globalCompositeOperation = 'source-over'; o.drawImage(a, 0, 0);
  cache.set(key, out); return out;
}
const far = (a: string, b: string) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };

export class Pitch {
  private bg = document.createElement('canvas'); private ours: Actor[] = []; private opp: Actor[] = [];
  private ball = { x: 240, y: 137, z: 0 }; private path: { a: { x: number; y: number }; b: { x: number; y: number }; h: number; d: number; from: number }[] = [];
  private seg = -1; private st = 0; private t = 0; private net = 0; private goal = false; private done: (() => void) | null = null; private spark: { x: number; y: number; vx: number; vy: number; l: number; c: string }[] = [];
  /** Prévenu à chaque contact : passe, tir, filet ou arrêt. */
  onHit: (kind: 'passe' | 'tir' | 'filet' | 'arret', k: number) => void = () => { /* muet par défaut */ };
  flash = 0; cheer = 0; private kit: { shirt: string; trim: string; shorts: string };
  constructor(squad: string[], private oppColor: string) {
    this.kit = far(oppColor, '#3f8fe8') < 130 ? { shirt: '#fff4d6', trim: '#3f8fe8', shorts: '#26429c' } : { shirt: '#3f8fe8', trim: '#fff4d6', shorts: '#fff4d6' };
    this.paint(); this.lineUp(squad);
    const os = lum(oppColor) > .7 ? '#26222e' : '#fff4d6';
    this.opp = HOME.map(([x, y], i) => this.actor(480 - x, y, { shirt: i ? oppColor : '#ffc93c', trim: i ? os : '#1a1220', shorts: i ? os : '#26222e', hair: ['#231c22', '#432a1f', '#d9ab52', '#6a432a'][i % 4], skin: ['#f6cdb0', '#d9a074', '#985f3d', '#edba94'][(i * 3) % 4], cut: ['court', 'long', 'crete', 'chauve'][(i * 5) % 4] }, -1));
  }
  private actor(x: number, y: number, s: Skin, dir: 1 | -1, id?: string): Actor { return { x, y, hx: x, hy: y, tx: x, ty: y, s, dir, pose: 'run', poseT: 0, ph: Math.random() * 60, id }; }
  private skinOf(id: string): Skin { const l = parseLook(PLAYER_LOOKS[id] || ''), gk = (PLAYERS as any)[id].pos === 'GAR'; return { ...(gk ? { shirt: '#5fd068', trim: '#1a1220', shorts: '#26222e' } : this.kit), hair: l.hair, skin: spriteSkin(l), cut: l.cut }; }
  private lineUp(ids: string[]) {
    const order = ['GAR', 'DEF', 'DEF', 'MIL', 'MIL', 'ATT', 'ATT', 'MIL'], pool = ids.slice();
    this.ours = HOME.map(([x, y], i) => { let k = pool.findIndex(id => (PLAYERS as any)[id].pos === order[i]); if (k < 0) k = i ? pool.findIndex(id => (PLAYERS as any)[id].pos !== 'GAR') : 0; const id = pool.splice(Math.max(0, k), 1)[0]; return this.actor(x, y, this.skinOf(id || ids[0]), 1, id); });
  }

  /** Joue l'action : passes d'un joueur à l'autre, puis tir (but ou arrêt). */
  play(ids: string[], goals: number, done: () => void) {
    const lineX: Record<string, number> = { GAR: 40, DEF: 130, MIL: 240, ATT: 345 }, seen: Record<string, number> = {};
    this.ours.forEach(a => { a.tx = a.hx + 40; a.ty = a.hy; });
    const run = ids.map((id, i) => {
      const pos = (PLAYERS as any)[id].pos, k = seen[pos] = (seen[pos] || 0) + 1;
      let a = this.ours.find(q => q.id === id); if (!a) { a = this.ours.find(q => !ids.includes(q.id || '') && (pos === 'GAR') === (q === this.ours[0])) || this.ours[i % 8]; a.id = id; a.s = this.skinOf(id); }
      a.tx = lineX[pos] + (k - 1) * 34; a.ty = 78 + ((i * 53 + k * 31) % 118); return a;
    });
    this.goal = goals > 0; this.path = [];
    run.slice(0, -1).forEach((a, i) => this.path.push({ a: { x: a.tx + 6, y: a.ty }, b: { x: run[i + 1].tx + 6, y: run[i + 1].ty }, h: 10 + Math.hypot(run[i + 1].tx - a.tx, run[i + 1].ty - a.ty) * .12, d: 270, from: this.ours.indexOf(a) }));
    const last = run[run.length - 1], side = Math.random() < .5 ? -1 : 1, ty = GY + side * (this.goal ? 17 : 9);
    this.path.push({ a: { x: last.tx + 6, y: last.ty }, b: { x: this.goal ? 473 : 455, y: ty }, h: 14, d: 330, from: this.ours.indexOf(last) });
    const gk = this.opp[0]; gk.tx = 456; gk.ty = GY; this.seg = -1; this.st = -260; this.done = done;
    this.opp.slice(1).forEach((o, i) => { o.tx = Math.min(430, o.hx + 24 + i * 6); o.ty = o.hy + ((i * 29) % 26 - 13); });
    void ty;
  }
  /** Tout le monde rentre en position. */
  reset() { [...this.ours, ...this.opp].forEach(a => { a.tx = a.hx; a.ty = a.hy; a.pose = 'run'; }); this.seg = -1; this.done = null; this.cheer = 0; this.path = []; Object.assign(this.ball, { x: 240, y: 137, z: 0 }); }

  update(dt: number) {
    dt = Math.min(dt, 60); this.t += dt; this.flash = Math.max(0, this.flash - dt / 500); this.net = Math.max(0, this.net - dt / 700); this.cheer = Math.max(0, this.cheer - dt / 2600);
    [...this.ours, ...this.opp].forEach(a => { const k = 1 - Math.pow(.994, dt); a.x += (a.tx - a.x) * k; a.y += (a.ty - a.y) * k; if (a.poseT > 0 && (a.poseT -= dt) <= 0) a.pose = 'run'; });
    this.spark = this.spark.filter(p => (p.l -= dt) > 0); this.spark.forEach(p => { p.x += p.vx * dt / 16; p.y += p.vy * dt / 16; p.vy += .12 * dt / 16; });
    if (!this.path.length || !this.done) return;
    this.st += dt;
    if (this.seg < 0) { this.ball.x += (this.path[0].a.x - this.ball.x) * .25; this.ball.y += (this.path[0].a.y - this.ball.y) * .25; if (this.st >= 0) this.next(); return; }
    const p = this.path[this.seg], u = Math.min(1, this.st / p.d);
    this.ball.x = p.a.x + (p.b.x - p.a.x) * u; this.ball.y = p.a.y + (p.b.y - p.a.y) * u; this.ball.z = 4 * p.h * u * (1 - u);
    if (u >= 1) this.next();
  }
  private next() {
    this.seg++; this.st = 0;
    if (this.seg < this.path.length) {
      const p = this.path[this.seg], a = this.ours[p.from]; if (a) { a.pose = 'kick'; a.poseT = 200; } this.onHit(this.seg === this.path.length - 1 ? 'tir' : 'passe', this.seg);
      if (this.seg === this.path.length - 1) { const gk = this.opp[0]; gk.pose = 'plonge'; gk.poseT = 1100; gk.ty = this.goal ? 2 * GY - p.b.y : p.b.y; gk.tx = 452; }
      return;
    }
    const f = this.done, last = this.path[this.path.length - 1]; this.done = null; this.ball.z = 0; this.onHit(this.goal ? 'filet' : 'arret', 0);
    if (this.goal) { this.net = 1; this.flash = .7; this.cheer = 1; this.ours.forEach(a => { a.pose = 'joie'; a.poseT = 1600; }); const s = this.ours[last.from]; this.ours.forEach(a => { if (a !== s && a !== this.ours[0]) { a.tx = s.tx + (Math.random() - .5) * 60; a.ty = s.ty + (Math.random() - .5) * 46; } }); }
    for (let i = 0; i < (this.goal ? 46 : 14); i++) this.spark.push({ x: last.b.x, y: last.b.y, vx: -Math.random() * (this.goal ? 5 : 2.4), vy: (Math.random() - .6) * 5, l: 500 + Math.random() * 600, c: ['#ffc93c', '#fff4d6', '#f0523d', '#4aa8ff'][i % 4] });
    if (!this.goal) { this.path = []; this.ball.x = 448; }
    f?.();
  }

  // ---------- dessin ----------
  private paint() {
    this.bg.width = PITCH_W; this.bg.height = PITCH_H; const c = this.bg.getContext('2d')!;
    c.fillStyle = '#171b38'; c.fillRect(0, 0, 480, 272);
    for (let y = 36; y < 242; y++) for (let x = 0; x < 480; x += 2) { const b = Math.floor((x + 8) / 40) % 2, n = ((x * 7 + y * 13) % 23) < 2; c.fillStyle = n ? (b ? '#53b05a' : '#439a4e') : b ? '#4aa653' : '#3c9148'; c.fillRect(x, y, 2, 1); }
    c.strokeStyle = '#f0fae0'; c.lineWidth = 2; c.strokeRect(14, 44, 452, 190);
    c.beginPath(); c.moveTo(240, 44); c.lineTo(240, 234); c.stroke(); c.beginPath(); c.arc(240, 139, 30, 0, 7); c.stroke(); c.fillStyle = '#f0fae0'; c.fillRect(238, 137, 4, 4);
    c.strokeRect(14, 86, 58, 106); c.strokeRect(408, 86, 58, 106); c.strokeRect(14, 110, 22, 58); c.strokeRect(444, 110, 22, 58);
    c.beginPath(); c.arc(56, 139, 26, -.9, .9); c.stroke(); c.beginPath(); c.arc(424, 139, 26, Math.PI - .9, Math.PI + .9); c.stroke();
    // panneaux
    const ad = ['#ffc93c', '#f0523d', '#4aa8ff', '#fff4d6', '#5fd068', '#b07cff'];
    for (let i = 0; i < 12; i++) for (const y of [28, 242]) { c.fillStyle = '#0a0a16'; c.fillRect(i * 40, y, 40, 9); c.fillStyle = mix(ad[(i + (y > 99 ? 3 : 0)) % 6], '#171b38', .15); c.fillRect(i * 40 + 1, y + 1, 38, 7); c.fillStyle = 'rgba(10,10,22,.55)'; for (let k = 0; k < 4; k++) c.fillRect(i * 40 + 7 + k * 7, y + 3, 5, 3); }
    c.fillStyle = 'rgba(8,8,30,.3)'; c.fillRect(0, 37, 480, 4);
  }
  draw(c: Ctx) {
    c.imageSmoothingEnabled = false; c.drawImage(this.bg, 0, 0);
    // public qui saute (plus fort après un but)
    const tones = ['#e8b48c', '#8a5a3a', '#f6cdb0'], shirts = [this.kit.shirt, '#ffc93c', this.kit.trim, this.oppColor, '#8a93c8'];
    for (let i = 0; i < 200; i++) {
      const top = i < 104, col = top ? i % 52 : (i - 104) % 48, row = top ? Math.floor(i / 52) : Math.floor((i - 104) / 48), x = col * (top ? 9.3 : 10) + row * 4, j = Math.max(0, Math.sin(this.t / (this.cheer ? 90 : 420) + i * 1.7)) * (this.cheer ? 4 : 1);
      const y = (top ? 7 + row * 11 : 256 + row * 11) - j; c.fillStyle = shirts[(i * 7) % 5]; c.fillRect(Math.round(x), Math.round(y) + 5, 7, 6); c.fillStyle = tones[(i * 5) % 3]; c.fillRect(Math.round(x) + 1, Math.round(y), 5, 5); c.fillStyle = '#231c22'; c.fillRect(Math.round(x) + 1, Math.round(y), 5, 2);
    }
    this.goalMouth(c, 0);
    const all = [...this.ours, ...this.opp].sort((a, b) => a.y - b.y);
    all.forEach(a => { c.fillStyle = 'rgba(8,20,20,.35)'; c.beginPath(); c.ellipse(a.x, a.y + 2, 8, 3, 0, 0, 7); c.fill(); });
    const moving = (a: Actor) => Math.hypot(a.tx - a.x, a.ty - a.y) > 3;
    all.forEach(a => {
      const f = a.pose === 'joie' ? Math.floor((this.t + a.ph * 9) / 90) % 4 : moving(a) ? Math.floor((this.t + a.ph * 7) / 80) % 4 : Math.floor((this.t + a.ph * 40) / 460) % 2 ? 1 : 3;
      const im = sprite(a.s, a.pose, a.pose === 'kick' || a.pose === 'plonge' ? 0 : f), up = a.pose === 'plonge' && a.ty < GY;
      c.save(); c.translate(Math.round(a.x), Math.round(a.y) - 11); c.scale(a.dir, up || a.pose !== 'plonge' ? 1 : 1); if (a.pose === 'plonge') c.rotate(a.ty < GY ? .5 : -.35); c.drawImage(im, -SW / 2, -SH / 2); c.restore();
    });
    const b = this.ball; c.fillStyle = 'rgba(8,20,20,.4)'; c.beginPath(); c.ellipse(b.x, b.y + 3, 4, 1.8, 0, 0, 7); c.fill();
    const bx = Math.round(b.x), by = Math.round(b.y - b.z); c.fillStyle = '#141024'; c.beginPath(); c.arc(bx, by, 4.6, 0, 7); c.fill(); c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(bx, by, 3.5, 0, 7); c.fill(); c.fillStyle = '#26222e'; c.fillRect(bx - 1 + (Math.floor(this.t / 70) % 2), by - 1, 2, 2);
    this.goalMouth(c, 1);
    this.spark.forEach(p => { c.fillStyle = p.c; c.fillRect(p.x, p.y, 3, 3); });
    if (this.flash > 0) { c.fillStyle = `rgba(255,244,190,${this.flash})`; c.fillRect(0, 0, 480, 272); }
  }
  private goalMouth(c: Ctx, right: number) {
    const q = right ? Math.sin(this.t / 40) * 4 * this.net : 0, x0 = right ? 466 : 14, x1 = right ? 479 + q : 1;
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1; c.beginPath();
    for (let y = GY - GOAL; y <= GY + GOAL; y += 6) { c.moveTo(x0, y + .5); c.lineTo(x1, y - 4.5 + q / 2); } for (let i = 1; i < 4; i++) { const x = x0 + (x1 - x0) * i / 3; c.moveTo(x, GY - GOAL - 1.6 * i); c.lineTo(x, GY + GOAL - 1.6 * i); } c.stroke();
    c.fillStyle = '#141024'; c.fillRect(x0 - 2, GY - GOAL - 3, 5, 2 * GOAL + 6); c.fillStyle = '#ffffff'; c.fillRect(x0 - 1, GY - GOAL - 2, 3, 2 * GOAL + 4);
  }
}
