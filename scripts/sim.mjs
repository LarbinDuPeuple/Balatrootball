// Simulation d'équilibrage : node scripts/sim.mjs [parties] [campagne]
// Un bot joue des saisons entières : au match, il cherche l'action qui marque le plus ;
// au mercato, il achète simplement (entraîneurs, entraînements, un joueur de son pays principal).
// Affiche le taux de passage de chaque match, le danger médian et le record par match.
const L = await import('../src/game/logic.js');
const N = +(process.argv[2] || 200), campaign = process.argv[3] || 'saison';
const P = L.PLAYERS;
function subsets(a) { const r = []; const n = a.length; for (let mask = 1; mask < (1 << n); mask++) { const s = []; for (let i = 0; i < n; i++) if (mask & (1 << i)) s.push(a[i]); if (s.length <= 5) r.push(s); } return r; }
const mainNat = G => { const c = {}; G.squad.forEach(id => c[P[id].nat] = (c[P[id].nat] || 0) + 1); return Object.entries(c).sort((a, b) => b[1] - a[1])[0][0]; };
function playMatch(G) {
  const m = L.newMatch(G), dangers = [];
  while (!m.over) {
    let best = null;
    for (const s of subsets(m.hand)) { const e = L.evaluate(s, m, G); const score = e.goals * 1e12 + e.danger; if (!best || score > best.score) best = { s, score, e }; }
    // rien ne marque et le tir use peu le mur : on change les cartes qui ne comptent pas
    if (!best.e.goals && m.changes > 0 && best.e.danger < best.e.need / (m.poss + 1)) {
      const drop = m.hand.filter(id => !best.e.scoring.includes(id)).slice(0, 5);
      if (drop.length && L.changeCards(drop, m, G)) continue;
    }
    dangers.push(best.e.danger);
    L.playAction(best.s, m, G);
  }
  return { m, dangers };
}
function shop(G) {
  const nat = mainNat(G);
  const buy = (cost, fn) => { if (G.budget >= cost) { G.budget = L.money(G.budget - cost); fn(); return true; } return false; };
  // vendre les joueurs les plus faibles hors du pays principal quand l'effectif grossit
  // entraîneurs : ceux qui touchent le pays principal d'abord, puis n'importe lequel
  const score = k => { const s = L.STAFF[k]; if (s.nat && s.nat !== nat) return -1; if (s.group === 'sel' || s.group === 'fed') return 10; if (!s.card && !s.after && !s.retrig) return 1; return { commun: 3, rare: 5, epique: 7, legende: 9 }[s.tier]; };
  G.offer.staff.map((k, i) => [k, i]).filter(([k]) => k && score(k) > 0).sort((a, b) => score(b[0]) - score(a[0])).forEach(([k, i]) => {
    if (G.staff.length >= L.STAFF_SLOTS) { const worst = G.staff.slice().sort((a, b) => score(a) - score(b))[0]; if (score(worst) >= score(k)) return; L.sellStaff(G, worst); }
    buy(L.staffCost(G, k), () => { G.staff.push(k); G.offer.staff[i] = null; });
  });
  // joueur du pays principal
  if (G.squad.length < L.MAX_SQUAD) buy(L.PACKS.joueurs.price(G), () => {
    const c = L.packContent(G, 'joueurs'); const pickId = c.sort((a, b) => (P[b].nat === nat) - (P[a].nat === nat) || P[b].f - P[a].f)[0];
    if (pickId) L.recruit(G, pickId);
  });
  // préparation : la meilleure amélioration sur le meilleur joueur du pays principal
  buy(5, () => { const c = L.packContent(G, 'prepa'), pref = ['bis', 'brassard', 'binat', 'vision', 'titu', 'muscu', 'poly']; const k = pref.find(x => c.includes(x));
    const id = G.squad.filter(i => P[i].nat === nat && L.canUpgrade(G, i, k)).sort((a, b) => P[b].f - P[a].f)[0]; if (id) L.upgrade(G, id, k); });
  // entraînements : la combinaison la plus jouée
  const fav = Object.entries(G.handsPlayed || {}).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  G.offer.moves.forEach((o, i) => { if (o && fav.slice(0, 3).includes(o.k)) buy(L.movePrice(o.k), () => { L.train(G, o.k); G.offer.moves[i] = null; }); });
  buy(4, () => { const c = L.packContent(G, 'entrainement'); const k = c.sort((a, b) => fav.indexOf(a === -1 ? 99 : a) - fav.indexOf(b))[0]; L.train(G, fav.find(f => c.includes(f)) || k); });
  // trop de joueurs faibles hors pays : on vend
  while (G.squad.length > 16) { const w = G.squad.filter(id => P[id].nat !== nat).sort((a, b) => P[a].f - P[b].f)[0]; if (!w || !L.sellPlayer(G, w)) break; }
}
const len = L.CAMPAIGNS.find(c => c.id === campaign).stages.length;
const reached = Array(len).fill(0), passed = Array(len).fill(0), med = Array.from({ length: len }, () => []), top = Array(len).fill(0);
for (let r = 0; r < N; r++) {
  const G = L.newGame(campaign); L.makeOffer(G);
  for (let st = 0; st < len; st++) {
    G.stage = st; reached[st]++;
    const { m, dangers } = playMatch(G);
    dangers.sort((a, b) => a - b); med[st].push(dangers[Math.floor(dangers.length / 2)] || 0); top[st] = Math.max(top[st], ...dangers);
    L.settle(m, G); G.history.push({ won: m.over === 'win' });
    if (m.over !== 'win') break;
    passed[st]++;
    L.makeOffer(G); shop(G);
  }
}
const mid = a => a.sort((x, y) => x - y)[Math.floor(a.length / 2)] || 0;
console.log('campagne', campaign, '| murs', L.CAMPAIGNS.find(c => c.id === campaign).stages.map(s => s.wall).join(' '));
console.log('match     ' + reached.map((_, i) => String(i + 1).padStart(8)).join(''));
console.log('passé %   ' + reached.map((n, i) => String(n ? Math.round(passed[i] / n * 100) : '-').padStart(8)).join(''));
console.log('danger m. ' + med.map(a => String(mid(a)).padStart(8)).join(''));
console.log('record    ' + top.map(a => String(a).padStart(8)).join(''));
console.log('saisons gagnées', Math.round(passed[len - 1] / N * 100) + ' %');
