// Fabrique public/son/*.mp3 et src/audio/tracks.ts à partir des partitions de src/audio/music.ts et synth.ts.
//   node scripts/audio.mjs            toutes les musiques et la foule (ffmpeg requis)
//   node scripts/audio.mjs --sfx dir  écrit chaque bruitage en WAV dans dir, pour l'écouter ou le mesurer
import { createRequire } from 'module'; import { mkdirSync, writeFileSync } from 'fs'; import { execFileSync } from 'child_process'; import { build } from 'esbuild';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node-tools/node_modules/playwright'); }
// volume visé de chaque piste (LUFS)
const LOUD = { titre: -14, mercato: -16.5, match: -15.5, boss: -14.5, foule: -20, but: -14, rate: -16, sifflets: -18 };
const js = (await build({ entryPoints: ['src/audio/bake.ts'], bundle: true, write: false, format: 'iife', globalName: 'Bake' })).outputFiles[0].text;
const b = await pw.chromium.launch(), first = await b.newPage(); await first.addScriptTag({ content: js });
const sfx = process.argv[2] === '--sfx' ? process.argv[3] : null, ids = await first.evaluate(s => s ? Bake.SFX_IDS : Bake.TRACK_IDS, !!sfx), lens = {};
mkdirSync(sfx || 'public/son', { recursive: true });
async function one(pg, id) {
  const r = await pg.evaluate(async ([id, s]) => {
    const { chans: [L, R], rate, loop, len } = s ? await Bake.renderSfx(id, 2) : await Bake.render(id), f = new Float32Array(L.length * 2); let pk = 0, bad = 0;
    for (let i = 0; i < L.length; i++) { f[i * 2] = L[i]; f[i * 2 + 1] = R[i]; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); if (!Number.isFinite(L[i] + R[i])) bad++; }
    const u = new Uint8Array(f.buffer); let o = ''; for (let i = 0; i < u.length; i += 32768) o += String.fromCharCode(...u.subarray(i, i + 32768)); return { d: btoa(o), rate, loop, len, pk, bad };
  }, [id, !!sfx]);
  if (r.bad) throw new Error('échantillons invalides : ' + id);
  const input = Buffer.from(r.d, 'base64'), io = ['-hide_banner', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', String(r.rate), '-ac', '2', '-i', '-'];
  if (sfx) { execFileSync('ffmpeg', [...io, `${sfx}/${id}.wav`], { input }); console.log(id, 'crête', r.pk.toFixed(2)); return; }
  const log = execFileSync('sh', ['-c', `ffmpeg -hide_banner -f f32le -ar ${r.rate} -ac 2 -i - -af ebur128 -f null - 2>&1 | grep -E '^ +I:' | tail -1`], { input }).toString(), I = parseFloat(log.split(':')[1]), gain = LOUD[id] - I;
  execFileSync('ffmpeg', [...io, '-af', `volume=${gain.toFixed(2)}dB,alimiter=limit=0.89:level=false:latency=true`, '-codec:a', 'libmp3lame', '-b:a', r.loop && id !== 'foule' ? '112k' : '80k', '-map_metadata', '-1', `public/son/${id}.mp3`], { input });
  if (r.loop) lens[id] = r.len; console.log(id, `${I} LUFS, gain ${gain.toFixed(1)} dB, crête ${r.pk.toFixed(2)}`);
}
const todo = ids.slice(); await Promise.all([first, await b.newPage(), await b.newPage()].map(async (pg, i) => { if (i) await pg.addScriptTag({ content: js }); let id; while ((id = todo.shift())) await one(pg, id); }));
if (!sfx) writeFileSync('src/audio/tracks.ts', `// Écrit par scripts/audio.mjs : durée exacte des boucles, en secondes.\nexport const TRACKS: Record<string, number> = ${JSON.stringify(Object.fromEntries(Object.entries(lens).sort()))};\n`);
await b.close();
