// Calcul hors ligne des musiques et de la foule. Utilisé seulement par scripts/audio.mjs, jamais livré dans le jeu.
import { BAKED, SFX } from './synth';
import { SONGS, playSong, songLen, type SongId } from './music';

/** Une boucle est rendue avec 0,15 s de débord de chaque côté (voir Sound.loop). */
export async function render(id: string, r = 44100) {
  const song = id in SONGS ? id as SongId : null, bk = song ? null : BAKED[id], loop = !!song || !!bk!.loop, len = song ? songLen(song) : bk!.len;
  const c = new OfflineAudioContext(2, Math.ceil((len + (loop ? 2 : 0)) * r), r), out = c.createGain(); out.connect(c.destination);
  if (song) playSong(c, out, song); else bk!.make(c, out);
  const raw = await c.startRendering(), n = Math.round(len * r), pad = loop ? Math.round(0.15 * r) : 0, tot = loop ? n + pad * 2 : raw.length;
  const chans = [0, 1].map(ch => {
    const s = raw.getChannelData(ch), d = new Float32Array(n), o = new Float32Array(tot); if (!loop) return s;
    d.set(s.subarray(0, n)); const f = Math.min(s.length - n, song ? s.length : r);
    if (song) for (let i = 0; i < f; i++) d[i] += s[n + i]; // la résonance de la fin s'ajoute au début
    else for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * Math.sqrt(k) + s[n + i] * Math.sqrt(1 - k); } // fondu enchaîné
    for (let i = 0; i < tot; i++) o[i] = d[(i - pad + n) % n];
    return o;
  });
  return { chans, rate: r, loop, len };
}
export async function renderSfx(id: string, k: number, r = 44100) { const c = new OfflineAudioContext(2, r * 5, r); SFX[id](c, c.destination, 0.01, k); const b = await c.startRendering(); return { chans: [b.getChannelData(0), b.getChannelData(1)], rate: r, loop: false, len: 5 }; }
export const TRACK_IDS = [...Object.keys(SONGS), ...Object.keys(BAKED)], SFX_IDS = Object.keys(SFX);
