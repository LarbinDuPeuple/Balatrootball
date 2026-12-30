// Vérifie les fiches visuelles : node scripts/check-looks.mjs
// Chaque joueur et chaque entraîneur célèbre a sa fiche, chaque mot est connu, aucune fiche n'est orpheline.
import { build } from 'esbuild';
import { PLAYERS, STAFF, CLUBS } from '../src/game/logic.js';
const load = async entry => { const r = await build({ entryPoints: [entry], bundle: true, write: false, format: 'esm' }); return import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64')); };
const { PLAYER_LOOKS, COACH_LOOKS } = await load('src/art/looks.ts');
const { parseLook, KNOWN_TAGS } = await load('src/art/portrait.ts');
const errs = [];
for (const id of Object.keys(PLAYERS)) if (!PLAYER_LOOKS[id]) errs.push('sans fiche : ' + id);
for (const id of Object.keys(PLAYER_LOOKS)) if (!PLAYERS[id]) errs.push('fiche orpheline : ' + id);
const famous = Object.keys(STAFF).filter(k => !STAFF[k].group);
for (const k of famous) if (!COACH_LOOKS[k]) errs.push('entraîneur sans fiche : ' + k);
for (const k of Object.keys(COACH_LOOKS)) if (!famous.includes(k)) errs.push('entraîneur orphelin : ' + k);
for (const [id, s] of [...Object.entries(PLAYER_LOOKS), ...Object.entries(COACH_LOOKS)]) for (const t of parseLook(s).tags) if (!KNOWN_TAGS.includes(t)) errs.push(`mot inconnu « ${t} » : ${id}`);
for (const p of Object.values(PLAYERS)) if (!CLUBS[p.club]) errs.push('club sans couleurs : ' + p.club);
const same = {}; Object.entries(PLAYER_LOOKS).forEach(([id, s]) => { const k = s.split(' ').sort().join(' '); (same[k] ??= []).push(id); });
const dup = Object.values(same).filter(v => v.length > 1);
console.log(Object.keys(PLAYER_LOOKS).length, 'joueurs,', famous.length, 'entraîneurs,', Object.keys(same).length, 'visages différents ;', 'plus grand groupe identique :', Math.max(...dup.map(v => v.length)));
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
