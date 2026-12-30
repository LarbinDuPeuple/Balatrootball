// Quatre musiques originales, écrites en données : accords, mélodie et motifs de batterie.
// Chaque boucle est calculée par scripts/audio.mjs et livrée en MP3 dans public/son.
import { NOTE, agogo, bass, brass, clap, cymbal, filt, hat, keys, kick, lead, pad, pan, rim, room, shaker, snare, surdo, tom, type Ac, type Out } from './synth';

export type SongId = 'titre' | 'mercato' | 'match' | 'boss';
/** Accord : fondamentale (midi grave) et intervalles. */
const Q: Record<string, number[]> = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], '6': [0, 4, 7, 9], m6: [0, 3, 7, 9] };
interface Chord { root: number; iv: number[] }
const chords = (s: string): Chord[] => s.trim().split(/\s+/).map(x => { const m = /^([A-G][#b]?)(.*)$/.exec(x)!; let r = NOTE(m[1] + '2'); if (r > 45) r -= 12; return { root: r, iv: Q[m[2]] }; });
/** Notes d'accord resserrées autour du do central, pour des enchaînements doux. */
const voicing = (c: Chord, lo = 55) => c.iv.map(i => { let n = c.root + i; while (n < lo) n += 12; return n; });
/** Mélodie : « note:durée » en doubles croches, « - » pour un silence. */
export function parseTune(s: string) {
  let at = 0; const out: { at: number; m: number; len: number }[] = [];
  s.split('|').forEach((bar, i) => { let n = 0; bar.trim().split(/\s+/).forEach(tk => { const [a, l] = tk.split(':'); if (a !== '-') out.push({ at: at + n, m: NOTE(a), len: Number(l) }); n += Number(l); }); if (n !== 16) throw new Error(`mesure ${i + 1} : ${n}/16`); at += 16; });
  return out;
}
interface Song { bpm: number; ch: string; tune: string; play: (x: Bar) => void; voice: (c: Ac, o: Out, t: number, m: number, len: number, bar: number) => void; wet: number; lead: number }
interface Bar { c: Ac; o: Out; w: Out; i: number; ch: Chord; at: (step: number) => number; st: number }
const on = (x: Bar, steps: number[], f: (t: number, k: number) => void) => steps.forEach((s, k) => f(x.at(s), k));

export const SONGS: Record<SongId, Song> = {
  // hymne de stade sur un rythme de samba
  titre: { bpm: 114, wet: 0.22, lead: 1.3, ch: 'F Dm Bb C F Am Bb C7 Dm Bb F C Dm Gm Bb C7',
    tune: `C5:3 C5:1 D5:4 C5:4 A4:4 | F4:2 A4:2 D5:6 C5:2 A4:4 | Bb4:3 Bb4:1 C5:4 D5:4 F5:4 | E5:6 D5:2 C5:6 -:2
      | C5:3 C5:1 F5:4 E5:4 C5:4 | A4:2 C5:2 E5:6 D5:2 C5:4 | D5:3 D5:1 F5:4 D5:4 Bb4:4 | C5:4 D5:2 E5:2 G5:6 -:2
      | A5:6 G5:2 F5:4 D5:4 | F5:6 D5:2 Bb4:6 -:2 | A4:2 C5:2 F5:4 A5:4 G5:2 F5:2 | G5:8 E5:4 C5:4
      | A5:6 G5:2 F5:4 D5:4 | Bb5:6 A5:2 G5:4 D5:4 | F5:4 D5:4 E5:4 G5:4 | C5:12 -:4`,
    voice: (c, o, t, m, len, bar) => { brass(c, o, t, m, len * 0.92, 0.1); if (bar > 7) brass(c, pan(c, o, 0.3), t, m - 12, len * 0.92, 0.05); },
    play: x => {
      const { c, o, w, ch } = x, v = voicing(ch);
      on(x, [4, 12], t => surdo(c, o, t, 0.8)); on(x, [0, 8, 14], t => surdo(c, o, t, 0.4));
      for (let s = 0; s < 16; s++) shaker(c, pan(c, o, 0.4), x.at(s), s % 4 === 0 ? 0.9 : s % 2 ? 0.4 : 0.6);
      on(x, [0, 3, 6, 8, 11, 14], (t, k) => agogo(c, pan(c, w, -0.45), t, [true, true, false, true, false, false][k], 0.55));
      on(x, [2, 5, 7, 10, 13, 15], t => snare(c, o, t, 0.16)); if (x.i > 7) on(x, [4, 12], t => clap(c, w, t, 0.35));
      if (x.i % 8 === 0) cymbal(c, w, x.at(0), 0.6); if (x.i % 8 === 7) on(x, [10, 12, 13, 14, 15], (t, k) => tom(c, o, t, 0.35 + k * 0.08));
      on(x, [0, 3, 6, 8, 11, 14], (t, k) => bass(c, o, t, ch.root + [0, 0, 7, 0, 7, 12][k] - 0, x.st * 1.8, 0.26));
      on(x, [0, 3, 6, 10, 12], t => v.forEach((n, k) => keys(c, pan(c, o, k * 0.3 - 0.3), t, n, 0.16, 0.05)));
    } },
  // bureau du directeur sportif : bossa tranquille
  mercato: { bpm: 94, wet: 0.3, lead: 2.1, ch: 'CM7 Am7 Dm7 G7 Em7 A7 Dm7 G7 FM7 Fm6 Em7 A7 Dm7 G7 C6 G7',
    tune: `-:4 E5:3 G5:3 B5:6 | A5:6 G5:2 E5:8 | -:4 F5:3 A5:3 C6:6 | B5:6 A5:2 F5:4 D5:4
      | -:2 G5:4 B5:4 D6:6 | C#6:6 A5:2 G5:4 E5:4 | F5:3 E5:3 D5:2 A5:8 | G5:6 F5:2 B4:8
      | A5:6 C6:2 E6:8 | D6:6 C6:2 Ab5:8 | B5:3 G5:3 E5:2 D5:8 | C#5:4 E5:4 G5:4 A5:4
      | F5:6 E5:2 D5:8 | -:4 B4:4 D5:4 F5:4 | E5:12 G5:4 | D5:6 -:10`,
    voice: (c, o, t, m, len) => keys(c, o, t, m, Math.min(1, len), 0.12, 1.7),
    play: x => {
      const { c, o, w, ch } = x, v = voicing(ch, 52);
      on(x, x.i % 2 ? [0, 4, 8, 11, 14] : [0, 3, 6, 10, 13], t => rim(c, pan(c, w, -0.3), t, 0.45));
      for (let s = 0; s < 16; s += 2) shaker(c, pan(c, o, 0.35), x.at(s), s % 4 ? 0.4 : 0.65);
      on(x, [0, 8], t => kick(c, o, t, 0.32)); on(x, [7, 15], t => kick(c, o, t, 0.18));
      on(x, [0, 6, 8, 14], (t, k) => bass(c, o, t, ch.root + [0, 7, 7, 0][k], x.st * (k % 2 ? 1.6 : 5), 0.26));
      on(x, x.i % 2 ? [2, 5, 10, 13] : [0, 3, 6, 11], t => v.forEach((n, k) => keys(c, pan(c, o, k * 0.25 - 0.4), t, n, 0.28, 0.048)));
      v.slice(1).forEach(n => pad(c, w, x.at(0), n, x.st * 15, 0.012));
    } },
  // match : groove funk, mélodie seulement une moitié du temps pour ne pas lasser
  match: { bpm: 116, wet: 0.16, lead: 1.9, ch: 'Am7 Am7 D7 D7 Am7 Am7 FM7 E7 Am7 Am7 D7 D7 Am7 Am7 FM7 E7',
    tune: `-:16 | -:16 | -:16 | -:16 | -:16 | -:16 | -:16 | -:8 E4:2 G#4:2 B4:2 D5:2
      | E5:3 D5:1 C5:2 A4:2 -:2 C5:2 D5:4 | E5:6 G5:2 E5:4 -:4 | F#5:3 E5:1 D5:2 A4:2 -:2 D5:2 E5:4 | F#5:4 A5:4 F#5:4 -:4
      | A5:3 G5:1 E5:2 C5:2 -:2 D5:2 E5:4 | G5:4 E5:4 D5:4 C5:4 | A4:4 C5:4 E5:4 A5:4 | G#5:6 E5:6 -:4`,
    voice: (c, o, t, m, len) => lead(c, o, t, m, len * 0.85, 0.055),
    play: x => {
      const { c, o, w, ch } = x, v = voicing(ch, 57), min = ch.iv[1] === 3, top = ch.iv[3];
      on(x, x.i % 2 ? [0, 7, 10] : [0, 3, 10], t => kick(c, o, t, 0.75)); on(x, [4, 12], t => { snare(c, o, t, 0.6); clap(c, w, t, 0.22); }); on(x, [7, 9, 15], t => snare(c, o, t, 0.1));
      for (let s = 0; s < 16; s++) hat(c, pan(c, o, 0.3), x.at(s), s % 4 === 2 ? 0.8 : s % 2 ? 0.25 : 0.5);
      on(x, [0, 3, 6, 8, 10, 11, 14], (t, k) => bass(c, o, t, ch.root + [0, 0, min ? 3 : 4, 5, 7, top === 11 ? 9 : top, 7][k], x.st * [2, 0.9, 1.6, 1.6, 0.9, 1.6, 1][k], 0.28));
      on(x, x.i % 2 ? [2, 5, 13] : [2, 6, 9, 14], t => v.slice(1).forEach((n, k) => keys(c, pan(c, o, k * 0.3 - 0.5), t, n, 0.07, 0.055, 1.6)));
      if (x.i % 8 === 0) cymbal(c, w, x.at(0), 0.5); if (x.i % 8 === 7) on(x, [8, 10, 11, 13, 14, 15], (t, k) => snare(c, o, t, 0.2 + k * 0.06));
      if (x.i > 3 && x.i < 8) v.forEach(n => pad(c, w, x.at(0), n, x.st * 15, 0.016));
    } },
  // clubs légendaires : marche sombre, cuivres et tambours
  boss: { bpm: 138, wet: 0.24, lead: 1.3, ch: 'Dm Dm Bb A Dm Gm Eb A7 Dm Dm Bb A Dm Gm Eb A7',
    tune: `D4:6 F4:2 A4:8 | G4:4 F4:4 E4:4 F4:4 | D4:6 F4:2 Bb4:8 | A4:8 C#5:8 | D5:6 C5:2 A4:8 | Bb4:4 A4:4 G4:4 D5:4 | Eb5:6 D5:2 Bb4:8 | A4:12 -:4
      | D4:6 F4:2 A4:8 | G4:4 F4:4 E4:4 F4:4 | D4:6 F4:2 Bb4:8 | A4:8 C#5:8 | D5:6 F5:2 A5:8 | G5:4 F5:4 D5:4 Bb4:4 | Eb5:6 G5:2 Bb5:8 | A5:6 G5:2 E5:4 C#5:4`,
    voice: (c, o, t, m, len, bar) => { brass(c, o, t, m, len * 0.94, 0.1); if (bar > 7) lead(c, pan(c, o, -0.3), t, m, len * 0.9, 0.028); },
    play: x => {
      const { c, o, w, ch } = x, v = voicing(ch, 62);
      on(x, [0, 6, 8], t => kick(c, o, t, 0.8)); on(x, [4, 12], t => snare(c, w, t, 0.55)); on(x, x.i % 2 ? [0, 3, 6, 10, 12, 14] : [0, 3, 6, 8], t => tom(c, o, t, 0.36));
      for (let s = 0; s < 16; s += 2) { hat(c, pan(c, o, 0.3), x.at(s), s % 4 ? 0.65 : 0.4); bass(c, o, x.at(s), ch.root + (s === 14 ? 12 : 0), x.st * 1.4, 0.26); }
      on(x, [0, 6], (t, k) => ch.iv.slice(0, 3).forEach(n => brass(c, pan(c, w, 0.25), t, ch.root + 12 + n, k ? 0.1 : 0.2, 0.055)));
      if (x.i > 7) for (let s = 0; s < 16; s++) keys(c, pan(c, o, s % 2 ? 0.5 : -0.5), x.at(s), v[s % v.length] + (s % 8 > 3 ? 12 : 0), 0.08, 0.045, 1.8);
      if (x.i % 8 === 0) cymbal(c, w, x.at(0), 0.8);
    } },
};

/** Durée exacte d'une boucle, en secondes. */
export const songLen = (id: SongId) => SONGS[id].ch.split(' ').length * 16 * 15 / SONGS[id].bpm;
/** Programme toute la boucle sur un contexte hors ligne. */
export function playSong(c: Ac, out: Out, id: SongId) {
  const s = SONGS[id], st = 15 / s.bpm;
  // égalisation pensée pour les haut-parleurs de téléphone : graves tenus, mélodie et percussions devant
  const hi = filt(c, out, 'highshelf', 3200), mid = filt(c, hi, 'peaking', 1200, 0.6), low = filt(c, mid, 'lowshelf', 170); hi.gain.value = 7; mid.gain.value = 4; low.gain.value = -8; out = low;
  const w = c.createGain(), tune = c.createGain(), wet = room(c, out, 1.1, s.wet * 2.2); tune.gain.value = s.lead; tune.connect(w); w.connect(out); w.connect(wet);
  chords(s.ch).forEach((ch, i) => s.play({ c, o: out, w, i, ch, st, at: k => (i * 16 + k) * st }));
  parseTune(s.tune).forEach(n => s.voice(c, tune, n.at * st, n.m, n.len * st, Math.floor(n.at / 16)));
}
