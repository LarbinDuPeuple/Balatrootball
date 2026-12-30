// Génère src/game/classics.js à partir de data/joueurs-classiques.txt (Nom;Poste;Club;Décennie;Force).
// Les styles sont tirés d'un hachage du nom (à corriger à la main un jour). L'apparence est dans src/art/looks.ts.
import fs from 'fs';
const h = s => { let x = 0; for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x; };
const STY = { GAR: ['Leader', 'Technique', 'Spécialiste'], DEF: ['Physique', 'Vitesse', 'Pressing', 'Leader'], MIL: ['Technique', 'Pressing', 'Spécialiste', 'Physique'], ATT: ['Vitesse', 'Physique', 'Technique', 'Spécialiste'] };
const NAT = { 'URSS / Russie': 'URSS' };
const out = [];
let nat = null;
for (const l of fs.readFileSync('data/joueurs-classiques.txt', 'utf8').split('\n')) {
  if (!l.trim() || l.startsWith('# ')) continue;
  if (l.startsWith('#')) { nat = NAT[l.slice(1)] || l.slice(1); continue; }
  const [name, pos, club, dec, f] = l.split(';');
  const s = STY[pos], k = h(name + 's');
  const styles = [s[k % s.length]];
  if (k % 3 === 0) { const t = s[(k >>> 3) % s.length]; if (t !== styles[0]) styles.push(t); }
  out.push([name, pos, club, nat, +dec, +f, styles]);
}
fs.writeFileSync('src/game/classics.js', '// Généré par scripts/classics.mjs, ne pas modifier à la main.\n// [nom, poste, club, nation, décennie, force, styles]\nexport const CLASSICS = [\n' + out.map(r => '  ' + JSON.stringify(r)).join(',\n') + ',\n];\n');
console.log(out.length, 'joueurs');
