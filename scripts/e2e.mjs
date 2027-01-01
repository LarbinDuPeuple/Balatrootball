// Test de bout en bout dans Chromium, après npm run build :
//   node scripts/e2e.mjs [dossier des captures] [pc|phone] [1|2]
// Partie 1 : menus et match. Partie 2 : mercato et sauvegardes. Elles sont indépendantes et peuvent tourner en parallèle.
// Les boutons sont cherchés par leur texte dans les scènes Phaser, pas par leur position.
import { createRequire } from 'module';
import { mkdirSync } from 'fs';
import { preview } from 'vite';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node-tools/node_modules/playwright'); }
const out = process.argv[2] || '/tmp/e2e', tag = process.argv[3] || 'pc', part = process.argv[4] || '1';
mkdirSync(out, { recursive: true });
const port = 4170 + (tag === 'pc' ? 0 : 2) + Number(part), [vw, vh] = tag === 'pc' ? [1280, 720] : [844, 390];
const server = await preview({ preview: { port, strictPort: true } }), url = `http://localhost:${port}/`;
const b = await pw.chromium.launch(), errs = [];
const pg = await b.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 });
pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
const check = (ok, msg) => { if (!ok) errs.push(msg); };
const wait = ms => pg.waitForTimeout(ms);
const shot = n => pg.screenshot({ path: `${out}/${tag}-${n}.png` });
let box, s;
const heard = id => pg.evaluate(i => i in window.__sound.last, id);
const song = async id => { for (let i = 0; i < 25 && await pg.evaluate(() => window.__sound.state.song) !== id; i++) await wait(200); const st = await pg.evaluate(() => window.__sound.state); check(st.ctx === 'running' && st.song === id, `musique ${id} attendue, ${JSON.stringify(st)}`); };
const load = async (go) => { await go(); await pg.waitForFunction(() => window.game?.scene.getScenes(true).length, null, { timeout: 20000 }); await wait(1300); box = await pg.locator('canvas').boundingBox(); s = box.width / 1280; };
const click = async (x, y, ms = 250) => { await pg.mouse.move(box.x + x * s, box.y + y * s); await pg.mouse.down(); await pg.mouse.up(); await wait(ms); };
const hover = async (x, y) => { await pg.mouse.move(box.x + x * s, box.y + y * s); await wait(500); };
/** Position du bouton dont le texte commence par label (le dernier créé gagne : fenêtre au premier plan). */
const find = label => pg.evaluate(l => {
  let hit = null;
  const walk = list => list.forEach(o => { if (o.label && o.onClick && o.active && o.enabled && o.label.text.startsWith(l)) { const m = o.getWorldTransformMatrix(); hit = [m.tx, m.ty]; } if (o.list) walk(o.list); });
  window.game.scene.getScenes(true).forEach(sc => walk(sc.children.list)); return hit;
}, label);
const press = async (label, ms = 700, twice = false) => {
  let p = null; for (let i = 0; i < 25 && !(p = await find(label)); i++) await wait(200);
  if (!p) { errs.push('bouton absent : ' + label); return; }
  await click(p[0], p[1], twice ? 20 : ms); if (twice) await click(p[0], p[1], ms);
};
const opened = async () => { for (let i = 0; i < 40 && !await find('Ne rien prendre'); i++) await wait(150); await wait(1100); };
const scene = () => pg.evaluate(() => window.game.scene.getScenes(true).map(x => x.sys.settings.key).join(','));

await load(() => pg.goto(url)); await shot('01-titre');
// profil de test au format actuel : la collection doit survivre à tout
const PROFILE = { unlocked: ['zinedine-zidane', 'thierry-henry', 'paolo-maldini'], won: { saison: 1 }, runs: 1, coaches: [] };
await pg.evaluate(p => localStorage.setItem('mercato-profil-v1', JSON.stringify(p)), PROFILE);
await load(() => pg.reload());
if (part === '1') {
// son : démarre au premier appui, réglages mémorisés
await click(38, 38, 600); await song('titre'); await shot('00-son'); await press('–', 300); await press('Tout couper', 300);
await load(() => pg.reload()); const pr = await pg.evaluate(() => window.__sound.prefs); check(pr.muet && pr.foule === 5, 'réglages du son perdus ' + JSON.stringify(pr));
await pg.keyboard.press('m'); check(!await pg.evaluate(() => window.__sound.prefs.muet), 'touche M sans effet');
await press('Collection'); await shot('02-collection');
await press('Entraîneurs ('); await hover(640, 210); await shot('03-entraineurs'); await press('×');
await press('Nouvelle partie'); await shot('04-campagnes');
await press('Jouer', 2600); await shot('06-tirage');
await press('Nouveau tirage', 2600); await press('Commencer la saison', 1800, true);
check(await scene() === 'match', 'pas de match lancé'); await shot('07-intro');
await press('Jouer', 700); await shot('08-match');
const hand = () => pg.evaluate(() => window.game.scene.getScene('match').views.map(v => [v.x, v.y]));
await pg.waitForFunction(() => window.game.scene.getScene('match').views.length >= 8, null, { timeout: 8000 }); await wait(700);
let h = await hand(); await hover(...h[2]); await shot('09-infobulle'); await hover(1000, 175); await shot('10-infobulle-mouvement');
// choisit la meilleure action possible et joue jusqu'à la fin
for (let k = 0; k < 9; k++) {
  if (await pg.evaluate(() => !!window.__S.M.over)) break;
  h = await hand(); const n = Math.min(h.length, 3 + (k % 2));
  for (let i = 0; i < n; i++) await click(h[i][0], h[i][1], 60);
  if (k === 0) { await wait(250); await shot('11-selection'); }
  await press('Jouer l\'action', k === 0 ? 1100 : 200); if (k === 0) await shot('12-decompte');
  await pg.waitForFunction(() => { const sc = window.game.scene.getScene('match'); return !sc.busy || window.__S.M.over; }, null, { timeout: 40000 }).catch(() => errs.push('action bloquée'));
  await wait(150);
}
await song('match'); for (const id of ['carte', 'choix', 'force', 'precision', 'danger', 'tir', 'jette', 'coupdenvoi']) check(await heard(id), 'son absent : ' + id);
// bannière de but, puis victoire forcée pour voir la suite
await pg.evaluate(() => { const sc = window.game.scene.getScene('match'); sc.goalBanner('kylian-mbappe', 'DOUBLÉ !', 'Le stade explose pour Mbappé !'); }); await wait(650); await shot('13-but');
// une partie perdue n'a plus de sauvegarde : la reprise ne se teste que si la partie continue
if (await pg.evaluate(() => !!localStorage.getItem('mercato-partie-combos'))) { await load(() => pg.reload()); await press('Continuer', 1800); check(await scene() === 'match' || await scene() === 'mercato', 'reprise impossible'); }
} else {
// saison préparée directement, victoire forcée au premier match
await pg.evaluate(() => { const t = window.game.scene.getScene('title'); t.startSeason('saison'); t.openDraw(0); t.scene.start('match'); }); await wait(2500);
if (await scene() === 'match') {
  await press('Jouer', 500, true);
  await pg.evaluate(() => { const M = window.__S.M; M.goals = M.oppGoals + 1; M.over = 'win'; window.game.scene.getScene('match').endMatch(); }); await wait(900); await shot('14-fin');
  const st = await pg.evaluate(() => window.__S.G.stage); await press('Aller au mercato', 1800, true);
  check(await pg.evaluate(() => window.__S.G.stage) === st, 'double appui : étape sautée');
}
for (let i = 0; i < 20 && await scene() !== 'mercato'; i++) await wait(250);
check(await scene() === 'mercato', 'pas de mercato'); await song('mercato'); check(await heard('fin'), 'sifflet final absent'); await shot('15-mercato');
await pg.evaluate(() => { const G = window.__S.G; G.budget = 90; G.staff = ['domenech', 'happel', 'trapattoni', 'hitzfeld', 'mister']; G.items = ['remontada']; window.game.scene.getScene('mercato').render(); }); await wait(300);
await press('Relancer', 500); await shot('16-mercato-riche');
// booster : rechargement après paiement, il doit se rouvrir
await click(378, 490, 300); await opened(); await shot('17-booster');
const pend = await pg.evaluate(() => window.__S.G.pendingPack?.content.join()); check(!!pend, 'booster non mémorisé');
await load(() => pg.reload()); await press('Continuer', 300); await opened();
check(await pg.evaluate(() => window.__S.G.pendingPack?.content.join()) === pend, 'booster perdu au rechargement');
const n0 = await pg.evaluate(() => window.__S.G.squad.length); await click(640, 375, 20); await click(640, 375, 1800);
check(await pg.evaluate(() => window.__S.G.squad.length) === n0 + 1, 'un seul joueur attendu');
await click(614, 490, 300); await opened(); await shot('18-entrainement'); await press('Ne rien prendre');
await click(850, 490, 300); await opened(); await shot('19-consignes'); await press('Ne rien prendre');
// préparation : une amélioration, puis le joueur qui la reçoit (gardée au rechargement)
await click(1086, 490, 300); await opened(); await shot('19b-preparation'); await click(640, 375, 1400);
check(await pg.evaluate(() => !!window.__S.G.pendingUp), 'amélioration non mémorisée');
await load(() => pg.reload()); await press('Continuer', 1500); await shot('19c-choix-joueur'); await press('Améliorer', 900);
check(await pg.evaluate(() => !window.__S.G.pendingUp && Object.keys(window.__S.G.up).length === 1), 'amélioration non appliquée');
await press('Ton effectif'); await shot('20-effectif');
const n1 = await pg.evaluate(() => window.__S.G.squad.length); await press('Vendre', 900, true); check(await pg.evaluate(() => window.__S.G.squad.length) === n1 - 1, 'double vente');
check(!await find('Vendre'), 'vente possible sans recrue');
await press('×'); await hover(60, 408); await shot('21-infobulle-coach');
await press('Prochain match', 1800); await press('Jouer', 700); await shot('22-match2');
}
// une sauvegarde d'une ancienne version est ignorée sans casser le jeu, le profil reste intact
await pg.evaluate(() => localStorage.setItem('mercato-partie-combos', JSON.stringify({ v: 0, where: 'match', G: { squad: ['inconnu'] } })));
await load(() => pg.reload());
check(!await pg.evaluate(() => localStorage.getItem('mercato-partie-combos')), 'ancienne sauvegarde non effacée');
const prof = await pg.evaluate(() => JSON.parse(localStorage.getItem('mercato-profil-v1'))); check(PROFILE.unlocked.every(i => prof.unlocked.includes(i)) && prof.won.saison === 1, 'profil abîmé');
console.log(tag, part, errs.length ? 'ERREURS ' + JSON.stringify(errs, null, 1) : 'OK');
await b.close(); server.httpServer.close(); process.exit(errs.length ? 1 : 0);
