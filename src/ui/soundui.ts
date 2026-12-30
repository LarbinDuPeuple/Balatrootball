// Bouton haut-parleur et fenêtre des réglages du son (mémorisés sur l'appareil).
import Phaser from 'phaser';
import { sound, onSound, type SoundPrefs } from '../audio';
import { W, H, C, big, txt, shade, notchG, Button, modal } from './theme';

const LINES: [keyof Omit<SoundPrefs, 'muet'>, string, number][] = [['musique', 'Musique', C.purple], ['effets', 'Bruitages', C.sky], ['foule', 'Foule', C.green]];

export function soundButton(scene: Phaser.Scene, x: number, y: number, depth = 0) {
  const g = scene.add.graphics(), box = scene.add.container(x, y, [g]).setDepth(depth).setSize(52, 48);
  const draw = () => {
    const off = sound.prefs.muet, c = off ? C.panel2 : C.gold, ink = off ? C.muted : C.ink;
    g.clear(); notchG(g, -20, -17, 40, 38, 7, C.edge); notchG(g, -17, -12, 34, 30, 5, shade(c, -0.4)); notchG(g, -17, -14, 34, 28, 5, c);
    g.fillStyle(ink, 1).fillRect(-11, -4, 5, 8).fillRect(-6, -6, 3, 12).fillRect(-3, -9, 3, 18);
    if (off) for (let i = 0; i < 4; i++) g.fillRect(3 + i * 2, -4 + i * 2, 3, 2).fillRect(3 + i * 2, 2 - i * 2, 3, 2);
    else g.fillRect(3, -3, 2, 6).fillRect(7, -6, 2, 12);
  };
  draw(); const un = onSound(draw); box.once('destroy', un); scene.events.once('shutdown', un);
  box.setInteractive({ useHandCursor: true }).on('pointerup', () => { sound.play('clic'); openSound(scene); });
  return box;
}

export function openSound(scene: Phaser.Scene) {
  const w = 620, h = 370, ox = 34, { layer, x, y, close } = modal(scene, w, h, C.gold), g = scene.add.graphics();
  layer.add([big(scene, W / 2, y + 42, 'Son', 28).setOrigin(0.5), g]);
  const bx = x + 214 + ox, draw = () => {
    g.clear();
    LINES.forEach(([k, , c], r) => { for (let i = 0; i < 10; i++) { const on = i < sound.prefs[k], bh = 14 + i * 2; notchG(g, bx + i * 25, y + 128 + r * 62 - bh, 20, bh, 4, on ? (sound.prefs.muet ? C.muted : c) : C.panel2); } });
  };
  const put = (k: typeof LINES[number][0], v: number) => {
    v = Phaser.Math.Clamp(v, 0, 10); if (v === sound.prefs[k] && !sound.prefs.muet) return;
    sound.set({ [k]: v, muet: false }); draw(); mute.setLabel('Tout couper');
    if (k === 'foule') { if (v) sound.cheer('rate', 0.5); } else if (k === 'effets') sound.play('choix', v);
  };
  LINES.forEach(([k, name], r) => {
    const cy = y + 113 + r * 62;
    layer.add([txt(scene, x + ox + 28, cy, name, 20).setOrigin(0, 0.5), new Button(scene, x + 182 + ox, cy, 42, 40, '–', C.panel2, () => put(k, sound.prefs[k] - 1), 22), new Button(scene, x + 502 + ox, cy, 42, 40, '+', C.panel2, () => put(k, sound.prefs[k] + 1), 22)]);
    const zone = scene.add.rectangle(bx - 4, cy - 24, 254, 48, 0, 0).setOrigin(0).setInteractive({ useHandCursor: true }), at = (p: Phaser.Input.Pointer) => put(k, Math.ceil((p.worldX - bx) / 25));
    zone.on('pointerdown', at).on('pointermove', (p: Phaser.Input.Pointer) => { if (p.isDown) at(p); }); layer.add(zone);
  });
  const mute = new Button(scene, W / 2 - 115, H / 2 + h / 2 - 46, 210, 46, sound.prefs.muet ? 'Remettre le son' : 'Tout couper', C.red, () => { sound.set({ muet: !sound.prefs.muet }); mute.setLabel(sound.prefs.muet ? 'Remettre le son' : 'Tout couper'); draw(); }, 19);
  layer.add([mute, new Button(scene, W / 2 + 115, H / 2 + h / 2 - 46, 210, 46, 'Fermer', C.gold, close, 19)]); draw();
}
