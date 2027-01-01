// Palette, textes et composants d'interface partagés par toutes les scènes.
import Phaser from 'phaser';
import { K, W, H } from './screen';
import { mix } from '../art/portrait';
import { sound } from '../audio';

export { W, H, K };
export const C = {
  night: 0x0b0d1a, panel: 0x1c2140, panel2: 0x2d3566, edge: 0x0a0a16,
  cream: 0xfff4d6, cream2: 0xe6d9b4, ink: 0x1a1220, muted: 0xa3abd6,
  gold: 0xffc93c, red: 0xf0523d, green: 0x5fd068, sky: 0x4aa8ff, purple: 0xb07cff, orange: 0xff9a3c,
  bronze: 0xc98350, silver: 0xbccbe0, goldcard: 0xf5c242,
};
export const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
export const num = (h: string) => parseInt(h.slice(1), 16);
export const shade = (n: number, t: number) => num(mix(hex(n), t < 0 ? '#0a0418' : '#ffffff', Math.abs(t)));
export const FONT = '"Jersey 25", "Jersey 10", monospace';

type Style = Partial<Phaser.Types.GameObjects.Text.TextStyle>;
/** Texte courant. */
export function txt(scene: Phaser.Scene, x: number, y: number, s: string, size = 18, color = C.cream, opts: Style = {}) {
  return scene.add.text(x, y, s, { fontFamily: FONT, fontSize: Math.round(size * 1.18) + 'px', color: hex(color), resolution: K, ...opts, fontStyle: 'normal' });
}
/** Titres et chiffres : grand, avec une ombre dure. */
export function big(scene: Phaser.Scene, x: number, y: number, s: string, size = 24, color = C.gold, opts: Style = {}) {
  const px = Math.round(size * 1.5);
  return scene.add.text(x, y, s, { fontFamily: FONT, fontSize: px + 'px', color: hex(color), resolution: K, shadow: { offsetX: 0, offsetY: Math.max(2, Math.round(px / 14)) * K, color: '#0a0a16', fill: true, stroke: true }, ...opts });
}
/** Réduit un texte trop large pour qu'il tienne sur une ligne. */
export function fit<T extends Phaser.GameObjects.Text>(t: T, w: number) { t.setScale(1); if (t.width > w) t.setScale(w / t.width); return t; }

/** Forme à coins en escalier. */
export function notchG(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, n: number, color: number, alpha = 1) {
  const m = n / 2;
  g.fillStyle(color, alpha).fillRect(x + n, y, w - 2 * n, m).fillRect(x + m, y + m, w - n, m).fillRect(x, y + n, w, h - 2 * n).fillRect(x + m, y + h - n, w - n, m).fillRect(x + n, y + h - m, w - 2 * n, m);
  return g;
}
/** Panneau : ombre, contour, liseré coloré et léger relief. */
export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, fill = C.panel, inner = C.panel2) {
  const g = scene.add.graphics();
  notchG(g, x - 3, y + 2, w + 6, h + 6, 10, C.edge, 0.55);
  notchG(g, x - 3, y - 3, w + 6, h + 6, 10, C.edge);
  notchG(g, x, y, w, h, 8, inner);
  notchG(g, x + 3, y + 3, w - 6, h - 6, 6, fill, 1);
  g.fillStyle(0xffffff, 0.05).fillRect(x + 8, y + 5, w - 16, 3);
  g.fillStyle(0x000000, 0.16).fillRect(x + 8, y + h - 9, w - 16, 4);
  return g;
}
/** Petite étiquette pleine, pour les titres de panneaux. */
export function tag(scene: Phaser.Scene, x: number, y: number, s: string, color = C.panel2, ink = C.cream) {
  const t = txt(scene, 0, 0, s.toUpperCase(), 13, ink), w = t.width + 20, g = scene.add.graphics();
  notchG(g, 0, 0, w, 21, 6, color); t.setPosition(10, (21 - t.height) / 2);
  return scene.add.container(x, y, [g, t]);
}

export class Button extends Phaser.GameObjects.Container {
  bg: Phaser.GameObjects.Graphics; label: Phaser.GameObjects.Text; face: Phaser.GameObjects.Container;
  w: number; h: number; color: number; enabled = true; onClick: () => void; private down = false; private dead = false;
  constructor(scene: Phaser.Scene, x: number, y: number, w: number, h: number, label: string, color: number, onClick: () => void, size = 18) {
    super(scene, x, y);
    this.w = w; this.h = h; this.color = color; this.onClick = onClick;
    this.bg = scene.add.graphics();
    this.label = txt(scene, 0, 0, label, size, C.ink).setOrigin(0.5);
    this.face = scene.add.container(0, 0, [this.label]);
    this.add([this.bg, this.face]);
    this.setSize(w, h).setInteractive({ useHandCursor: true });
    this.on('pointerover', (p: Phaser.Input.Pointer) => { if (this.enabled) { this.zoom(1.04); if (!p.wasTouch) sound.play('survol'); } });
    this.on('pointerout', () => { this.press(false); this.zoom(1); });
    this.on('pointerdown', () => { if (this.enabled && !this.dead) this.press(true); else if (!this.dead) sound.play('refus'); });
    // seul un appui commencé sur le bouton compte ; un doigt qui glisse dehors annule
    this.on('pointerup', () => { if (!this.down) return; this.press(false); if (this.enabled && !this.dead) { sound.play('clic'); this.onClick(); } });
    this.draw();
    scene.add.existing(this);
  }
  private zoom(s: number) { if (this.active) this.scene.tweens.add({ targets: this, scale: s, duration: 80 }); }
  private press(v: boolean) { if (this.down !== v) { this.down = v; this.draw(); } }
  /** Le bouton ne répond plus (fenêtre en train de se fermer). */
  kill() { this.dead = true; if (this.input) this.disableInteractive(); }
  draw() {
    const { w, h } = this, g = this.bg, c = this.enabled ? this.color : C.panel2, d = this.down ? 4 : 0, x = -w / 2, y = -h / 2 + d;
    g.clear();
    notchG(g, x - 3, -h / 2 - 3 + d, w + 6, h + 11 - d, 8, C.edge);
    notchG(g, x, y + 5 - d, w, h, 6, shade(c, -0.42));
    notchG(g, x, y, w, h, 6, c);
    if (this.enabled) { g.fillStyle(0xffffff, 0.35).fillRect(x + 6, y + 2, w - 12, 3); g.fillStyle(0xffffff, 0.12).fillRect(x + 3, y + 5, w - 6, h * 0.36); }
    const light = Phaser.Display.Color.IntegerToColor(c);
    this.label.setColor(hex(!this.enabled ? C.muted : (light.red * 0.3 + light.green * 0.59 + light.blue * 0.11) > 115 ? C.ink : C.cream));
    fit(this.label, w - 14);
    this.face.y = d;
  }
  setEnabled(v: boolean) { if (this.enabled !== v) { this.enabled = v; if (!v) this.down = false; this.draw(); } return this; }
  setLabel(s: string) { this.label.setText(s); fit(this.label, this.w - 14); return this; }
}

/** Abonnement à la boucle de mise à jour, retiré automatiquement quand la scène s'arrête. */
export function onUpdate(scene: Phaser.Scene, fn: (t: number, dt: number) => void) {
  scene.events.on('update', fn);
  scene.events.once('shutdown', () => scene.events.off('update', fn));
}

/** Fenêtre modale : voile sombre + boîte centrée. close() ne compte qu'une fois et coupe tous les boutons. */
export function modal(scene: Phaser.Scene, w: number, h: number, accent = C.gold) {
  // Le voile est hors du conteneur : Phaser trie mal l'entrée entre enfants d'un même conteneur.
  const veil = scene.add.rectangle(0, 0, W, H, 0x060614, 0.78).setOrigin(0).setInteractive().setDepth(499);
  const layer = scene.add.container(0, 0).setDepth(500);
  const x = (W - w) / 2, y = (H - h) / 2;
  layer.add(panel(scene, x, y, w, h, C.panel, accent));
  layer.setAlpha(0); veil.setAlpha(0); layer.y = 14;
  scene.tweens.add({ targets: veil, alpha: 1, duration: 150 });
  scene.tweens.add({ targets: layer, alpha: 1, y: 0, duration: 200, ease: 'Back.out' });
  scene.events.emit('modal'); sound.play('fenetre');
  let closed = false;
  const close = () => {
    if (closed) return; closed = true;
    layer.each((o: any) => { if (o instanceof Button) o.kill(); else if (o.input) o.disableInteractive(); });
    scene.tweens.add({ targets: [layer, veil], alpha: 0, duration: 120, onComplete: () => { layer.destroy(); veil.destroy(); } });
  };
  return { layer, x, y, close };
}

/** Texte flottant qui monte et disparaît (gains, bonus). */
export function floatText(scene: Phaser.Scene, x: number, y: number, s: string, color = C.gold, size = 22) {
  const t = big(scene, x, y, s, size, color, { stroke: hex(C.edge), strokeThickness: 7 }).setOrigin(0.5).setDepth(700).setScale(0.4);
  scene.tweens.add({ targets: t, scale: 1, duration: 140, ease: 'Back.out' });
  scene.tweens.add({ targets: t, y: y - 40, alpha: 0, delay: 520, duration: 450, onComplete: () => t.destroy() });
  return t;
}

export const fmt = (n: number) => (Math.round(n * 10) / 10).toString().replace('.', ',') + ' M€';
export const dec = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
/** Grand nombre lisible : 12 345, puis 1,43 M et 2,1 Md. */
export const nb = (n: number) => {
  const a = Math.abs(n);
  if (a >= 1e9) return (Math.round(n / 1e7) / 100).toString().replace('.', ',') + ' Md';
  if (a >= 1e6) return (Math.round(n / 1e4) / 100).toString().replace('.', ',') + ' M';
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
};
/** Précision : deux décimales pour les petites valeurs, un grand nombre ensuite. */
export const pr = (n: number) => n >= 1000 ? nb(n) : String(Math.round(n * (n >= 100 ? 1 : 100)) / (n >= 100 ? 1 : 100)).replace('.', ',');
