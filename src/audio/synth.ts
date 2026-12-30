// Instruments et bruitages synthétisés (Web Audio). Aucun fichier son : tout est calculé, donc original et léger.
// Chaque fonction programme ses nœuds sur un contexte (temps réel ou hors ligne) à l'instant t.
export type Ac = BaseAudioContext;
export type Out = AudioNode;

export const NOTE = (s: string) => { const m = /^([A-G])([#b]?)(-?\d)$/.exec(s)!; return 12 * (Number(m[3]) + 1) + ({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as any)[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
export const HZ = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

const noiseOf = new WeakMap<Ac, AudioBuffer>();
/** Six secondes de bruit blanc, partagées par tous les sons d'un contexte. */
function noiseBuf(c: Ac) {
  let b = noiseOf.get(c);
  if (!b) { b = c.createBuffer(1, c.sampleRate * 6, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noiseOf.set(c, b); }
  return b;
}
/** Gain avec attaque puis extinction exponentielle. */
export function env(c: Ac, out: Out, t: number, vol: number, a: number, d: number, hold = 0) {
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a);
  if (hold) g.gain.setValueAtTime(vol, t + a + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + d); g.connect(out); return g;
}
export function filt(c: Ac, out: Out, type: BiquadFilterType, f: number, q = 0.7) { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(out); return b; }
export function pan(c: Ac, out: Out, x: number): Out { if (!x || !c.createStereoPanner) return out; const p = c.createStereoPanner(); p.pan.value = x; p.connect(out); return p; }

export interface ToneO { type?: OscillatorType; vol?: number; a?: number; d?: number; hold?: number; to?: number; bend?: number; lp?: number; det?: number }
/** Une note simple ; `to` : fréquence d'arrivée du glissement. */
export function tone(c: Ac, out: Out, t: number, f: number, o: ToneO = {}) {
  const a = o.a ?? 0.004, d = o.d ?? 0.15, hold = o.hold ?? 0, g = env(c, o.lp ? filt(c, out, 'lowpass', o.lp) : out, t, o.vol ?? 0.2, a, d, hold), s = c.createOscillator();
  s.type = o.type ?? 'sine'; s.frequency.setValueAtTime(f, t); if (o.det) s.detune.value = o.det;
  if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.bend ?? a + hold + d));
  s.connect(g); s.start(t); s.stop(t + a + hold + d + 0.02);
}
/** Bruit filtré ; `to` : balayage du filtre. */
export function noise(c: Ac, out: Out, t: number, o: { type?: BiquadFilterType; f: number; to?: number; q?: number; vol?: number; a?: number; d?: number; hold?: number }) {
  const a = o.a ?? 0.002, d = o.d ?? 0.1, hold = o.hold ?? 0, g = env(c, out, t, o.vol ?? 0.2, a, d, hold), b = filt(c, g, o.type ?? 'bandpass', o.f, o.q ?? 1), s = c.createBufferSource();
  if (o.to) { b.frequency.setValueAtTime(o.f, t); b.frequency.exponentialRampToValueAtTime(o.to, t + a + hold + d); }
  s.buffer = noiseBuf(c); s.loop = true; s.connect(b); s.start(t, Math.random() * 5); s.stop(t + a + hold + d + 0.02);
}

// ---------- instruments ----------
export function bass(c: Ac, out: Out, t: number, m: number, len: number, vol = 0.3) {
  const f = HZ(m), g = env(c, out, t, vol, 0.006, 0.07, Math.max(0.02, len - 0.05)), l = filt(c, g, 'lowpass', 900, 3); l.frequency.setValueAtTime(1100, t); l.frequency.exponentialRampToValueAtTime(260, t + len + 0.05);
  (['triangle', 'square'] as OscillatorType[]).forEach((ty, i) => { const s = c.createOscillator(), k = c.createGain(); s.type = ty; s.frequency.value = f; k.gain.value = i ? 0.3 : 1; s.connect(k); k.connect(l); s.start(t); s.stop(t + len + 0.1); });
}
/** Piano électrique (modulation de fréquence). */
export function keys(c: Ac, out: Out, t: number, m: number, len: number, vol = 0.1, bright = 1) {
  const f = HZ(m), g = env(c, out, t, vol, 0.004, len * 0.9 + 0.25), s = c.createOscillator(), mo = c.createOscillator(), mg = c.createGain();
  mo.frequency.value = f * (bright > 1.5 ? 4 : 2); mg.gain.setValueAtTime(f * 1.1 * bright, t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 0.28);
  s.frequency.value = f; mo.connect(mg); mg.connect(s.frequency); s.connect(g); [s, mo].forEach(x => { x.start(t); x.stop(t + len + 0.5); });
}
/** Cuivre : deux dents de scie, filtre qui s'ouvre à l'attaque. */
export function brass(c: Ac, out: Out, t: number, m: number, len: number, vol = 0.12) {
  const f = HZ(m), g = env(c, out, t, vol, 0.025, 0.12, Math.max(0.02, len - 0.1)), l = filt(c, g, 'lowpass', 500, 1.2);
  l.frequency.setValueAtTime(400, t); l.frequency.linearRampToValueAtTime(Math.min(5200, f * 5 + 700), t + 0.05); l.frequency.exponentialRampToValueAtTime(Math.min(3000, f * 3 + 400), t + len + 0.1);
  [-7, 6].forEach(dt => { const s = c.createOscillator(); s.type = 'sawtooth'; s.frequency.setValueAtTime(f * 0.97, t); s.frequency.linearRampToValueAtTime(f, t + 0.03); s.detune.value = dt; s.connect(l); s.start(t); s.stop(t + len + 0.2); });
}
/** Voix principale façon console, avec un léger vibrato sur les notes tenues. */
export function lead(c: Ac, out: Out, t: number, m: number, len: number, vol = 0.08) {
  const f = HZ(m), g = env(c, filt(c, out, 'lowpass', 2800), t, vol, 0.008, 0.1, Math.max(0.02, len - 0.08)), s = c.createOscillator(); s.type = 'square'; s.frequency.value = f; s.connect(g); s.start(t); s.stop(t + len + 0.15);
  if (len > 0.3) { const v = c.createOscillator(), k = c.createGain(); v.frequency.value = 5.5; k.gain.setValueAtTime(0, t + 0.16); k.gain.linearRampToValueAtTime(f * 0.008, t + 0.3); v.connect(k); k.connect(s.frequency); v.start(t); v.stop(t + len + 0.15); }
}
export function pad(c: Ac, out: Out, t: number, m: number, len: number, vol = 0.03) {
  const g = env(c, filt(c, out, 'lowpass', 1100), t, vol, 0.12, 0.3, Math.max(0.02, len - 0.2));
  [-9, 8].forEach(dt => { const s = c.createOscillator(); s.type = 'sawtooth'; s.frequency.value = HZ(m); s.detune.value = dt; s.connect(g); s.start(t); s.stop(t + len + 0.45); });
}
type Drum = (c: Ac, out: Out, t: number, v?: number) => void;
export const kick: Drum = (c, o, t, v = 1) => { tone(c, o, t, 150, { to: 46, bend: 0.09, vol: 0.62 * v, d: 0.24, a: 0.002 }); noise(c, o, t, { type: 'lowpass', f: 1800, vol: 0.12 * v, d: 0.015 }); };
export const snare: Drum = (c, o, t, v = 1) => { noise(c, o, t, { type: 'highpass', f: 1500, vol: 0.26 * v, d: 0.14 }); tone(c, o, t, 210, { type: 'triangle', to: 150, vol: 0.2 * v, d: 0.08 }); };
export const hat: Drum = (c, o, t, v = 1) => noise(c, o, t, { type: 'highpass', f: 7500, vol: 0.1 * v, d: 0.04 });
export const shaker: Drum = (c, o, t, v = 1) => noise(c, o, t, { type: 'bandpass', f: 6200, q: 1.4, vol: 0.11 * v, a: 0.018, d: 0.05 });
export const clap: Drum = (c, o, t, v = 1) => [0, 0.011, 0.023].forEach((d, i) => noise(c, o, t + d, { f: 1300, q: 1.1, vol: 0.34 * v, d: i === 2 ? 0.13 : 0.012 }));
export const rim: Drum = (c, o, t, v = 1) => { tone(c, o, t, 1750, { type: 'triangle', vol: 0.13 * v, d: 0.03 }); noise(c, o, t, { f: 2600, q: 3, vol: 0.12 * v, d: 0.02 }); };
export const surdo: Drum = (c, o, t, v = 1) => tone(c, o, t, 92, { to: 60, bend: 0.12, vol: 0.55 * v, d: 0.38, a: 0.004 });
export const tom: Drum = (c, o, t, v = 1) => { tone(c, o, t, 130, { to: 72, bend: 0.2, vol: 0.5 * v, d: 0.4, a: 0.003 }); noise(c, o, t, { type: 'lowpass', f: 700, vol: 0.16 * v, d: 0.05 }); };
export const agogo = (c: Ac, o: Out, t: number, hi: boolean, v = 1) => [1, 1.51].forEach((k, i) => tone(c, filt(c, o, 'bandpass', hi ? 1350 : 950, 1.5), t, (hi ? 900 : 660) * k, { type: 'square', vol: (i ? 0.035 : 0.07) * v, d: 0.13 }));
export const cymbal: Drum = (c, o, t, v = 1) => noise(c, o, t, { type: 'highpass', f: 4800, vol: 0.17 * v, d: 1.3 });

/** Petite salle : réponse impulsionnelle calculée. */
export function room(c: Ac, out: Out, sec: number, wet: number) {
  const n = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, n, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.45; d[i] = lp * (1 - i / n) ** 2.6; } }
  const v = c.createConvolver(), g = c.createGain(); v.buffer = b; g.gain.value = wet; v.connect(g); g.connect(out); return v;
}

// ---------- foule ----------
const VOY: Record<'a' | 'o', number[][]> = { a: [[720, 7, 1], [1200, 9, 0.6], [2600, 10, 0.2]], o: [[430, 7, 1], [820, 9, 0.6], [2500, 10, 0.08]] };
/** Chœur de n voix : hauteur, glissement et formants d'une foule qui crie « aaa » ou « ooo ». */
function voices(c: Ac, out: Out, t: number, n: number, v: 'a' | 'o', len: number, vol: number, from: number, to: number, attack: number) {
  for (let k = 0; k < n; k++) {
    const f0 = (105 + Math.random() * 90) * (Math.random() < 0.35 ? 1.9 : 1), st = t + Math.random() * attack, L = len * (0.65 + Math.random() * 0.35), dst = pan(c, out, Math.random() * 1.8 - 0.9), g = env(c, dst, st, vol / Math.sqrt(n), attack, L * 0.55, L * 0.4), s = c.createOscillator(), q = 0.9 + Math.random() * 0.2;
    s.type = 'sawtooth'; s.frequency.setValueAtTime(f0 * from, st); s.frequency.linearRampToValueAtTime(f0 * Math.max(from, to), st + L * 0.3); s.frequency.linearRampToValueAtTime(f0 * to, st + L);
    const j = c.createOscillator(), jg = c.createGain(); j.frequency.value = 4 + Math.random() * 4; jg.gain.value = f0 * 0.025; j.connect(jg); jg.connect(s.frequency);
    VOY[v].forEach(([f, Q, a]) => { const b = c.createBiquadFilter(), x = c.createGain(); b.type = 'bandpass'; b.frequency.value = f * q; b.Q.value = Q; x.gain.value = a * 3; s.connect(b); b.connect(x); x.connect(g); });
    [s, j].forEach(x => { x.start(st); x.stop(st + attack + L + 0.1); });
  }
}
const breath = (c: Ac, out: Out, t: number, len: number, vol: number, a: number) => { [[520, 1.1, 1], [1150, 1.3, 0.8], [2400, 1.2, 0.3]].forEach(([f, q, k]) => [-0.7, 0.7].forEach(p => noise(c, pan(c, out, p), t, { f, q, vol: vol * k, a, hold: len * 0.35, d: len * 0.65 }))); };

/** Sons longs, calculés une fois hors ligne puis rejoués : la foule compte des dizaines de voix. */
export const BAKED: Record<string, { len: number; loop?: boolean; make: (c: Ac, out: Out) => void }> = {
  // rumeur continue : murmure, voix isolées, tambour au loin
  foule: { len: 14, loop: true, make: (c, o) => {
    [[330, 0.8, 0.12], [620, 1, 0.12], [1100, 1.2, 0.06], [2100, 1.2, 0.018]].forEach(([f, q, v]) => [-0.8, 0.8].forEach(p => noise(c, pan(c, o, p), 0, { f, q, vol: v, a: 0.01, hold: 17, d: 0.3 })));
    for (let i = 0; i < 26; i++) voices(c, o, i * 0.62, 3, Math.random() < 0.5 ? 'o' : 'a', 1.2 + Math.random(), 0.035 + Math.random() * 0.04, 1 + Math.random() * 0.3, 0.9 + Math.random() * 0.3, 0.3);
    const lo = filt(c, o, 'lowpass', 420); [0, 1, 2, 2.5, 3, 7, 8, 9, 9.5, 10].forEach(b => tom(c, lo, 1 + b * 0.55, 0.16));
  } },
  but: { len: 5.5, make: (c, o) => { breath(c, o, 0, 5, 0.34, 0.12); voices(c, o, 0, 34, 'a', 3.6, 0.62, 1.25, 1.75, 0.14); voices(c, o, 0.5, 16, 'a', 3.8, 0.4, 1.5, 1.3, 0.3); for (let i = 0; i < 5; i++) { const t = 0.5 + i * 0.6 + Math.random() * 0.3, f = 2500 + Math.random() * 700; tone(c, pan(c, o, Math.random() * 1.6 - 0.8), t, f, { to: f * 1.25, vol: 0.022, a: 0.05, d: 0.45 }); } } },
  rate: { len: 2.8, make: (c, o) => { breath(c, o, 0, 2.2, 0.13, 0.1); voices(c, o, 0, 30, 'o', 1.9, 0.6, 1.4, 0.82, 0.1); } },
  sifflets: { len: 2.6, make: (c, o) => { breath(c, o, 0, 2.2, 0.08, 0.2); voices(c, o, 0, 14, 'o', 2, 0.3, 1.1, 0.8, 0.2); for (let i = 0; i < 16; i++) { const f = 2100 + Math.random() * 1300; tone(c, pan(c, o, Math.random() * 1.8 - 0.9), Math.random() * 1.1, f, { to: f * 0.86, vol: 0.035, a: 0.06, d: 0.5, hold: 0.4 }); } } },
};

// ---------- bruitages ----------
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const seq = (c: Ac, o: Out, t: number, f: typeof brass, notes: [string, number, number][], v: number) => notes.forEach(([n, at, len]) => f(c, o, t + at, NOTE(n), len, v));
const sifflet = (c: Ac, o: Out, t: number, len: number) => { // sifflet à bille : deux hauteurs proches et un roulement rapide
  const g = env(c, o, t, 0.09, 0.012, 0.06, len), tr = c.createGain(), l = c.createOscillator(), lg = c.createGain(); tr.gain.value = 0.65; l.type = 'square'; l.frequency.value = 38; lg.gain.value = 0.35; l.connect(lg); lg.connect(tr.gain); tr.connect(g); l.start(t); l.stop(t + len + 0.1);
  [2790, 2960].forEach(f => { const s = c.createOscillator(); s.type = 'triangle'; s.frequency.setValueAtTime(f * 0.93, t); s.frequency.linearRampToValueAtTime(f, t + 0.03); s.connect(tr); s.start(t); s.stop(t + len + 0.1); }); noise(c, g, t, { f: 2900, q: 2, vol: 0.5, d: 0.05, hold: len });
};
const paper = (c: Ac, o: Out, t: number, v: number, f = 2600) => { noise(c, o, t, { f, to: f * 0.45, q: 0.9, vol: v, a: 0.006, d: 0.07 }); noise(c, o, t + 0.05, { type: 'highpass', f: 3500, vol: v * 0.35, d: 0.02 }); };

/** k : rang dans une série (hauteur qui monte) ou force de l'effet. */
export const SFX: Record<string, (c: Ac, o: Out, t: number, k: number) => void> = {
  survol: (c, o, t) => tone(c, o, t, 1250, { type: 'triangle', vol: 0.025, d: 0.025 }),
  clic: (c, o, t) => { tone(c, o, t, 420, { type: 'square', to: 620, bend: 0.05, vol: 0.055, d: 0.06, lp: 2600 }); noise(c, o, t, { f: 2200, vol: 0.12, d: 0.018 }); },
  refus: (c, o, t) => [0, 0.09].forEach(d => tone(c, o, t + d, 155, { type: 'square', to: 130, vol: 0.09, d: 0.08, lp: 1200 })),
  fenetre: (c, o, t) => noise(c, o, t, { f: 500, to: 1700, q: 0.8, vol: 0.1, a: 0.06, d: 0.12 }),
  carte: (c, o, t, k) => { paper(c, o, t, 0.2, 2300 + k * 130); tone(c, o, t + 0.01, 190, { to: 120, vol: 0.1, d: 0.05 }); },
  choix: (c, o, t, k) => { paper(c, o, t, 0.12, 3000); tone(c, o, t, HZ(69 + PENTA[Math.min(10, k)]), { type: 'triangle', vol: 0.13, d: 0.12 }); },
  repose: (c, o, t) => { paper(c, o, t, 0.12, 1900); tone(c, o, t, 330, { type: 'triangle', to: 247, vol: 0.1, d: 0.1 }); },
  jette: (c, o, t) => { noise(c, o, t, { f: 900, to: 3400, q: 0.8, vol: 0.2, a: 0.05, d: 0.16 }); paper(c, o, t + 0.1, 0.12); },
  force: (c, o, t, k) => { const f = HZ(64 + PENTA[Math.min(10, k)]); keys(c, o, t, 64 + PENTA[Math.min(10, k)], 0.16, 0.2, 2); tone(c, o, t, f * 2, { type: 'square', vol: 0.03, d: 0.08, lp: 4000 }); noise(c, o, t, { f: 1800, vol: 0.1, d: 0.02 }); },
  bonus: (c, o, t, k) => { const m = 71 + PENTA[Math.min(10, k)]; keys(c, o, t, m, 0.12, 0.13, 2); keys(c, o, t + 0.05, m + 7, 0.14, 0.1, 2); },
  star: (c, o, t) => [0, 4, 7, 12, 16].forEach((s, i) => keys(c, pan(c, o, (i - 2) * 0.25), t + i * 0.045, 79 + s, 0.3, 0.09, 2)),
  precision: (c, o, t) => { kick(c, o, t, 0.7); brass(c, o, t, 57, 0.12, 0.13); brass(c, o, t, 64, 0.12, 0.11); clap(c, o, t, 0.4); },
  // le danger monte : roulement dont la hauteur grimpe, plus haut si le tir est cadré
  danger: (c, o, t, k) => { for (let i = 0; i < 12; i++) tone(c, o, t + i * 0.042, HZ(52 + i * (k ? 1.5 : 1)), { type: 'square', vol: 0.035 + i * 0.003, d: 0.05, lp: 2400 }); if (k) { tom(c, o, t + 0.5, 0.8); cymbal(c, o, t + 0.5, 0.45); } else tone(c, o, t + 0.5, 110, { to: 70, vol: 0.25, d: 0.2 }); },
  passe: (c, o, t, k) => { tone(c, o, t, 210 + k * 12, { to: 85, bend: 0.05, vol: 0.4, d: 0.07, a: 0.001 }); noise(c, o, t, { type: 'lowpass', f: 2400, vol: 0.2, d: 0.022 }); },
  tir: (c, o, t) => { tone(c, o, t, 240, { to: 52, bend: 0.08, vol: 0.62, d: 0.16, a: 0.001 }); noise(c, o, t, { f: 1500, vol: 0.4, d: 0.035 }); noise(c, o, t + 0.03, { f: 700, to: 2600, q: 0.8, vol: 0.12, a: 0.08, d: 0.2 }); },
  filet: (c, o, t) => { noise(c, o, t, { f: 3600, to: 1500, q: 0.7, vol: 0.24, d: 0.3 }); for (let i = 0; i < 4; i++) noise(c, o, t + 0.05 + i * 0.055, { type: 'highpass', f: 4200, vol: 0.06, d: 0.03 }); },
  arret: (c, o, t) => { tone(c, o, t, 170, { to: 58, bend: 0.06, vol: 0.55, d: 0.14, a: 0.001 }); noise(c, o, t, { f: 1000, q: 0.8, vol: 0.4, d: 0.06 }); },
  annule: (c, o, t) => seq(c, o, t, brass, [['Eb4', 0, 0.2], ['D4', 0.22, 0.2], ['C#4', 0.44, 0.5]], 0.13),
  // but : corne de stade puis fanfare, plus longue pour un doublé
  but: (c, o, t, k) => { [233, 294, 349].forEach(f => tone(c, o, t + 0.05, f, { type: 'sawtooth', vol: 0.075, a: 0.03, hold: 0.55, d: 0.25, lp: 2200 })); const T = t + 0.42; [['F4', 0], ['Bb4', 0.13], ['D5', 0.26]].forEach(([n, d]) => brass(c, o, T + Number(d), NOTE(n as string), 0.12, 0.13)); ['F4', 'Bb4', 'D5', 'F5'].forEach(n => brass(c, o, T + 0.4, NOTE(n), k > 1 ? 0.3 : 0.7, 0.1)); [0, 0.13, 0.26, 0.4].forEach(d => snare(c, o, T + d, 0.7)); cymbal(c, o, T + 0.4, 0.8); if (k > 1) { ['G4', 'C5', 'E5', 'G5'].forEach(n => brass(c, o, T + 0.78, NOTE(n), 0.8, 0.11)); tom(c, o, T + 0.78); cymbal(c, o, T + 0.78); } },
  coupdenvoi: (c, o, t) => sifflet(c, o, t, 0.42),
  fin: (c, o, t) => { sifflet(c, o, t, 0.2); sifflet(c, o, t + 0.36, 0.2); sifflet(c, o, t + 0.72, 0.75); },
  boss: (c, o, t) => { [0, 0.3, 0.6, 0.72, 0.84].forEach(d => tom(c, o, t + d, 0.9)); [['D3', 0], ['A3', 0], ['Eb3', 0.6], ['Bb3', 0.6], ['D3', 0.96], ['A3', 0.96], ['F4', 0.96]].forEach(([n, d]) => brass(c, o, t + Number(d), NOTE(n as string), d === 0.96 ? 0.9 : 0.4, 0.13)); cymbal(c, o, t + 0.96); },
  victoire: (c, o, t) => { seq(c, o, t, brass, [['C5', 0, 0.12], ['C5', 0.16, 0.12], ['C5', 0.32, 0.12], ['F5', 0.48, 0.34], ['E5', 0.86, 0.16], ['F5', 1.04, 0.16], ['A5', 1.22, 0.9]], 0.12); seq(c, o, t, brass, [['A4', 0, 0.12], ['A4', 0.16, 0.12], ['A4', 0.32, 0.12], ['C5', 0.48, 0.34], ['C5', 0.86, 0.34], ['F5', 1.22, 0.9], ['C5', 1.22, 0.9]], 0.08); bass(c, o, t + 0.48, 41, 0.5); bass(c, o, t + 1.22, 41, 0.9); [0, 0.16, 0.32, 0.48, 1.22].forEach(d => snare(c, o, t + d, 0.6)); cymbal(c, o, t + 1.22); },
  titre: (c, o, t) => { SFX.victoire(c, o, t, 0); seq(c, o, t + 2.2, brass, [['F5', 0, 0.2], ['G5', 0.24, 0.2], ['A5', 0.48, 0.2], ['C6', 0.72, 1.3]], 0.12); seq(c, o, t + 2.2, brass, [['Bb4', 0, 0.4], ['C5', 0.48, 0.2], ['A5', 0.72, 1.3], ['F5', 0.72, 1.3]], 0.09); bass(c, o, t + 2.92, 41, 1.2); [0, 0.24, 0.48, 0.72].forEach(d => tom(c, o, t + 2.2 + d)); cymbal(c, o, t + 2.92); },
  defaite: (c, o, t) => { seq(c, o, t, brass, [['A4', 0, 0.32], ['G4', 0.4, 0.32], ['F4', 0.8, 0.32], ['D4', 1.2, 1.1]], 0.11); seq(c, o, t, brass, [['F4', 0, 0.32], ['Eb4', 0.4, 0.32], ['D4', 0.8, 0.32], ['A3', 1.2, 1.1]], 0.08); bass(c, o, t + 1.2, 38, 1.1); },
  achat: (c, o, t) => { rim(c, o, t, 0.9); [83, 88].forEach((m, i) => tone(c, o, t + 0.05 + i * 0.075, HZ(m), { type: 'square', vol: 0.065, d: i ? 0.28 : 0.07, lp: 5000 })); noise(c, o, t + 0.04, { type: 'highpass', f: 6000, vol: 0.07, d: 0.12 }); },
  vente: (c, o, t) => { [88, 83, 86, 91].forEach((m, i) => tone(c, o, t + i * 0.055, HZ(m), { type: 'triangle', vol: 0.12, d: 0.09 })); noise(c, o, t, { type: 'highpass', f: 5500, vol: 0.08, d: 0.2 }); },
  relance: (c, o, t) => { for (let i = 0; i < 7; i++) paper(c, pan(c, o, i / 3 - 1), t + i * 0.04, 0.12, 1900 + i * 260); tone(c, o, t + 0.28, 660, { type: 'triangle', vol: 0.1, d: 0.1 }); },
  secoue: (c, o, t) => { for (let i = 0; i < 9; i++) noise(c, pan(c, o, i % 2 ? 0.35 : -0.35), t + i * 0.055, { f: 1700 + i * 220, q: 1.2, vol: 0.07 + i * 0.018, d: 0.045 }); },
  ouvre: (c, o, t) => { noise(c, o, t, { type: 'highpass', f: 1800, vol: 0.3, d: 0.22 }); kick(c, o, t, 0.9); [0, 4, 7, 12].forEach((s, i) => keys(c, o, t + 0.04 + i * 0.04, 72 + s, 0.4, 0.1, 2)); },
  legende: (c, o, t) => { [60, 67, 72, 76, 79].forEach(m => brass(c, o, t + 0.1, m, 0.9, 0.06)); [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => keys(c, pan(c, o, i / 3 - 1), t + 0.1 + i * 0.05, 84 + s - 12, 0.5, 0.07, 2)); cymbal(c, o, t + 0.1, 0.8); },
  niveau: (c, o, t) => [0, 4, 7, 12].forEach((s, i) => tone(c, o, t + i * 0.07, HZ(72 + s), { type: 'square', vol: 0.06, d: i === 3 ? 0.3 : 0.08, lp: 4200 })),
  consigne: (c, o, t) => { rim(c, o, t, 0.8); [67, 74, 79].forEach((m, i) => keys(c, o, t + i * 0.05, m, 0.25, 0.13, 1.4)); },
  debloque: (c, o, t) => [0, 7, 12, 16, 19].forEach((s, i) => { keys(c, o, t + i * 0.09, 72 + s, 0.5, 0.11, 2); }),
};
