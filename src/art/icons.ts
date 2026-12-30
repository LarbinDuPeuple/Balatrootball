// Pictogrammes : tableau tactique pour les mouvements, dessins pour les styles et les consignes. Repère 24 x 24.
import type { Ctx } from './canvas';
import { mix } from './portrait';
const INK = '#1a1220', WHITE = '#fff8e6', GOLD = '#ffc93c', RED = '#f0523d', SKY = '#4aa8ff', GREEN = '#5fd068';

const P = (c: Ctx, d: string, f: string, o = 1.1) => { const p = new Path2D(d); c.lineJoin = 'round'; if (o) { c.strokeStyle = INK; c.lineWidth = o * 2; c.stroke(p); } c.fillStyle = f; c.fill(p); };
const S = (c: Ctx, d: string, col: string, w = 2, o = 1) => { const p = new Path2D(d); c.lineCap = 'round'; c.lineJoin = 'round'; if (o) { c.strokeStyle = INK; c.lineWidth = w + o * 2; c.stroke(p); } c.strokeStyle = col; c.lineWidth = w; c.stroke(p); };
const O = (c: Ctx, x: number, y: number, r: number, f: string, o = 1) => { if (o) { c.fillStyle = INK; c.beginPath(); c.arc(x, y, r + o, 0, 7); c.fill(); } c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const T = (c: Ctx, s: string, x: number, y: number, px: number, f: string) => { c.font = `${px}px "Jersey 25"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.6; c.strokeText(s, x, y); c.fillStyle = f; c.fillText(s, x, y); };
const ball = (c: Ctx, x: number, y: number, r = 3) => { O(c, x, y, r, WHITE); c.fillStyle = INK; c.beginPath(); c.arc(x, y, r * .38, 0, 7); c.fill(); };
function arrow(c: Ctx, x1: number, y1: number, cx: number, cy: number, x2: number, y2: number, col: string) {
  S(c, `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`, col, 1.7, .9);
  const a = Math.atan2(y2 - cy, x2 - cx), q = (d: number) => `${x2 + 3.6 * Math.cos(a + d)} ${y2 + 3.6 * Math.sin(a + d)}`;
  P(c, `M${x2 + 2 * Math.cos(a)} ${y2 + 2 * Math.sin(a)} L${q(2.3)} L${q(-2.3)} Z`, col, .8);
}

// Mouvements : o joueur, k gardien, x adversaire, b ballon, > flèche (x1 y1 cx cy x2 y2), G but, * étoile, t texte
const MOVE: Record<string, string> = {
  frappe: 'G|> 8 18 11 13 12 9|b 7 19', passe: 'o 5 17|o 19 8|> 8 15 12 12 15 10', unedeux: 'o 5 16|o 18 12|> 7 13 12 7 15 9|> 15 15 11 20 8 18', cpa: 'G|x 8 12|x 12 12|x 16 12|> 6 20 0 10 8 7|b 6 21',
  centre: 'G|o 12 11|> 21 20 23 8 15 9|b 21 21', triangle: 'o 5 18|o 19 18|o 12 6|> 7 15 8 12 10 9|> 14 9 16 12 17 15|> 16 19 12 20 8 19', relance: 'k 12 20|o 5 9|o 19 9|> 10 17 8 15 6 12|> 14 17 16 15 18 12', recup: 'x 12 12|o 4 5|o 20 5|o 12 21|> 6 6 8 8 9 9|> 18 6 16 8 15 9',
  long: 'o 4 20|o 20 5|> 5 17 8 3 16 4', contre: 'o 4 19|> 6 17 10 12 12 5|> 9 20 16 16 19 6|b 5 20', solo: '*|b 12 20', tiki: 'o 4 12|o 12 5|o 20 12|o 12 19|> 5 9 7 6 9 5|> 15 5 18 7 19 9|> 19 15 17 18 15 19', montee: 'k 12 21|o 12 15|o 12 9|> 12 7 12 5 12 3', totale: 'G|o 4 19|o 12 20|o 20 19|> 4 16 5 12 8 8|> 12 17 12 13 12 9|> 20 16 19 12 16 8',
  tete: 'G|o 9 15|b 13 10|> 14 9 15 8 15 6', loin: 'G|o 12 21|> 12 18 12 14 12 8', duo: 'o 7 13|o 17 13|> 7 10 7 8 7 4|> 17 10 17 8 17 4', charniere: 'x 12 5|o 7 16|o 17 16|t = 12 16', relais: 'o 6 12|o 18 12|> 9 10 12 7 15 10|> 15 14 12 17 9 14', degagement: 'k 5 20|o 19 5|> 7 17 9 5 15 5',
  debord: 'G|o 19 20|> 20 17 23 9 17 8|> 16 19 8 16 9 8', compat: 'F|o 8 14|o 16 14', coequip: 'M', libero: 'k 12 14|> 12 11 12 8 12 4|o 4 17|o 20 17', panenka: 'G|> 6 20 4 2 12 7|b 6 21', chevauchee: 'o 4 20|> 6 18 18 20 19 5', indirect: 'x 12 8|o 5 19|o 19 17|> 8 19 12 20 16 18|> 19 14 18 10 16 5',
  quatuor: 'o 5 17|o 10 10|o 14 17|o 19 10|> 10 7 10 6 10 3|> 19 7 19 6 19 3', generation: '*|t 90 12 13', selnat: 'F|o 5 14|o 12 16|o 19 14', blocclub: 'o 6 8|o 18 8|o 12 17|t C 12 10', brassard: 'A', duel: 'o 8 12|x 16 12|> 3 19 5 20 8 18|> 21 19 19 20 16 18', contrepress: 'x 12 12|> 3 4 5 6 8 8|> 21 4 19 6 16 8|> 12 22 12 20 12 17',
  carre: 'o 6 6|o 18 6|o 6 18|o 18 18|> 9 6 12 6 15 6|> 18 9 18 12 18 15|> 15 18 12 18 9 18', vieille: 't 70 12 12', vague: 't 20 12 9|> 4 19 9 14 12 19|> 12 19 17 23 20 18', dream: '* 6 14 4|* 18 14 4|* 12 8 5', melting: 'o 12 5|o 4 11|o 20 11|o 7 19|o 17 19|b 12 12', beton: 'W', clubleg: 'M|* 12 8 3', onzenat: 'F|* 12 12 5',
};
const star = (c: Ctx, x: number, y: number, r: number, f = GOLD) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; d += (i ? 'L' : 'M') + (x + q * Math.cos(a)) + ' ' + (y + q * Math.sin(a)); } P(c, d + 'Z', f); };
export function drawMove(c: Ctx, k: string, color: string) {
  // tableau noir de vestiaire teinté par la rareté
  c.fillStyle = mix(color, '#0c1a26', .62); c.fillRect(0, 0, 24, 24); c.fillStyle = mix(color, '#0c1a26', .5); for (let y = 0; y < 24; y += 8) c.fillRect(0, y, 24, 4);
  for (const s of (MOVE[k] || '').split('|')) {
    const [t, ...r] = s.split(' '), n = r.map(Number);
    if (t === 'G') { S(c, 'M6 6 L6 2 L18 2 L18 6', WHITE, 1.6, .8); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = .6; c.stroke(new Path2D('M9 2 V6 M12 2 V6 M15 2 V6 M6 4 H18')); }
    if (t === 'o') O(c, n[0], n[1], 2.7, SKY); if (t === 'k') O(c, n[0], n[1], 2.7, GOLD); if (t === 'b') ball(c, n[0], n[1], 2);
    if (t === 'x') S(c, `M${n[0] - 2} ${n[1] - 2} l4 4 m0 -4 l-4 4`, RED, 1.8);
    if (t === '>') arrow(c, n[0], n[1], n[2], n[3], n[4], n[5], GOLD);
    if (t === '*') star(c, n[0] || 12, n[1] || 11, n[2] || 8);
    if (t === 't') T(c, r[0], n[1], n[2], r[0].length > 1 ? 13 : 11, WHITE);
    if (t === 'F') { S(c, 'M4 21 L4 3', '#c9a26a', 1.6); P(c, 'M5 3 Q12 1 20 4 L20 11 Q12 8 5 10 Z', RED); }
    if (t === 'M') { P(c, 'M8 5 L4 8 L6 12 L8 11 L8 20 L16 20 L16 11 L18 12 L20 8 L16 5 Q12 8 8 5 Z', SKY); }
    if (t === 'A') { P(c, 'M4 8 Q12 5 20 8 L20 17 Q12 14 4 17 Z', GOLD); T(c, 'C', 12, 11.6, 10, WHITE); }
    if (t === 'W') for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { c.fillStyle = INK; c.fillRect(2 + x * 7 - (y % 2 ? 2 : 0), 5 + y * 5, 7, 5); c.fillStyle = '#d0774e'; c.fillRect(2.7 + x * 7 - (y % 2 ? 2 : 0), 5.7 + y * 5, 5.6, 3.6); }
  }
}

const STYLE: Record<string, (c: Ctx) => void> = {
  Vitesse: c => P(c, 'M14 2 L5 13 L11 13 L9 22 L19 10 L13 10 Z', '#fff3b0'),
  Technique: c => { ball(c, 12, 14, 6); S(c, 'M4 8 Q12 -1 20 8', WHITE, 2); star(c, 19, 5, 3); },
  Physique: c => P(c, 'M4 20 L4 12 Q3 6 8 4 L11 5 L11 8 L8 9 L9 12 Q14 8 19 11 Q22 15 19 20 Z', '#ffd2ae'),
  Leader: c => P(c, 'M3 19 L3 7 L8 12 L12 4 L16 12 L21 7 L21 19 Z', '#fff3b0'),
  Pressing: c => { S(c, 'M3 6 L10 12 L3 18', WHITE, 3); S(c, 'M21 6 L14 12 L21 18', WHITE, 3); },
  'Spécialiste': c => { O(c, 12, 12, 9, WHITE); O(c, 12, 12, 6, RED, 0); O(c, 12, 12, 3, WHITE, 0); O(c, 12, 12, 1.2, RED, 0); },
};
const gloves = (c: Ctx, f: string) => P(c, 'M7 21 L6 13 L4 10 L6 9 L8 11 L8 4 L10.5 4 L11 9 L12 3 L14.5 3 L14.4 9 L16 5 L18 6 L17 14 L16 21 Z', f);
const shirt = (c: Ctx, f: string) => P(c, 'M8 3 L2 7 L5 12 L7 11 L7 21 L17 21 L17 11 L19 12 L22 7 L16 3 Q12 7 8 3 Z', f);
const clock = (c: Ctx) => { O(c, 12, 13, 8, WHITE); S(c, 'M12 8 L12 13 L16 15', INK, 1.6, 0); P(c, 'M10 1 L14 1 L14 4 L10 4 Z', RED, .8); };
const ITEM: Record<string, (c: Ctx) => void> = {
  pressing: c => { P(c, 'M12 2 Q20 9 18 15 Q17 22 12 22 Q6 22 6 15 Q6 11 9 9 Q9 12 11 12 Q13 8 12 2 Z', RED); P(c, 'M12 12 Q16 16 14 19 Q12 21 10 19 Q9 16 12 12 Z', GOLD, 0); },
  blocbas: c => { P(c, 'M3 5 L12 2 L21 5 Q21 16 12 22 Q3 16 3 5 Z', SKY); S(c, 'M12 7 L12 16 M8 12 L12 16 L16 12', WHITE, 2); },
  coaching: c => { P(c, 'M5 3 L19 3 L19 21 L5 21 Z', '#d9a066'); P(c, 'M7 6 L17 6 L17 19 L7 19 Z', WHITE, .5); S(c, 'M9 10 L15 10 M9 13 L15 13 M9 16 L12 16', INK, 1.2, 0); },
  tactique: c => { S(c, 'M7 20 L7 6', GREEN, 3); P(c, 'M7 1 L2 8 L12 8 Z', GREEN); S(c, 'M17 4 L17 17', RED, 3); P(c, 'M17 23 L12 16 L22 16 Z', RED); },
  remontada: c => { P(c, 'M12 2 L21 12 L16 12 L16 21 L8 21 L8 12 L3 12 Z', GOLD); T(c, 'x2', 12, 14, 8, WHITE); },
  recup: c => { P(c, 'M8 3 L16 3 L16 6 L18 9 L18 21 L6 21 L6 9 L8 6 Z', '#8fe0ff'); P(c, 'M6 13 L18 13 L18 18 L6 18 Z', SKY, .4); },
  ballonlong: c => { S(c, 'M3 20 Q8 4 17 6', GOLD, 2); ball(c, 18, 7, 4); },
  profondeur: c => { S(c, 'M4 12 L17 12', RED, 3); P(c, 'M22 12 L14 6 L14 18 Z', RED); S(c, 'M3 6 L9 6 M3 18 L9 18', WHITE, 1.6); },
  defhaute: c => { P(c, 'M3 4 L12 2 L21 4 Q21 15 12 22 Q3 15 3 4 Z', SKY); T(c, 'D', 12, 11, 12, WHITE); },
  losange: c => { S(c, 'M12 4 L20 12 L12 20 L4 12 Z', WHITE, 1.4); [[12, 4], [20, 12], [12, 20], [4, 12]].forEach(([x, y]) => O(c, x, y, 2.6, GREEN)); },
  volant: c => { gloves(c, GOLD); S(c, 'M2 6 L4 4 M1 13 L3 13', WHITE, 1.4); }, capitaine: c => { P(c, 'M3 7 Q12 3 21 7 L21 18 Q12 14 3 18 Z', GOLD); T(c, 'C', 12, 11.4, 12, WHITE); },
  chapeau: c => { P(c, 'M7 3 L17 3 L17 15 L7 15 Z', '#4a3a6a'); P(c, 'M2 15 L22 15 L22 19 L2 19 Z', '#4a3a6a'); P(c, 'M7 11 L17 11 L17 14 L7 14 Z', RED, .4); },
  causerie: c => { P(c, 'M3 4 L21 4 L21 16 L12 16 L7 21 L7 16 L3 16 Z', WHITE); T(c, '!', 12, 9.6, 12, RED); }, vestiaire: c => { [[6, 8], [18, 8], [12, 6]].forEach(([x, y]) => O(c, x, y, 3.2, '#ffd2ae')); P(c, 'M2 21 Q2 12 7 12 Q12 9 17 12 Q22 12 22 21 Z', SKY); },
  pluie: c => { P(c, 'M6 13 Q1 12 3 8 Q5 5 8 6 Q11 1 16 4 Q22 5 21 10 Q20 13 17 13 Z', '#c8d4ea'); S(c, 'M7 16 L5 21 M13 16 L11 21 M19 16 L17 21', SKY, 1.8); },
  additionnel: c => { clock(c); T(c, '+2', 18, 19, 9, GOLD); }, horsjeu: c => { S(c, 'M5 22 L5 2', '#d9a066', 1.8); P(c, 'M6 3 L21 3 L21 13 L6 13 Z', GOLD); P(c, 'M6 3 L13.5 3 L13.5 8 L6 8 Z M13.5 8 L21 8 L21 13 L13.5 13 Z', RED, 0); },
  faute: c => { c.save(); c.translate(12, 12); c.rotate(.2); P(c, 'M-6 -9 L6 -9 L6 9 L-6 9 Z', GOLD); c.restore(); }, express: c => { P(c, 'M4 6 L13 4 L16 19 L7 21 Z', SKY); P(c, 'M11 4 L20 6 L17 21 L8 19 Z', WHITE); T(c, '+2', 14, 12.6, 9, GREEN); },
  rotation: c => { S(c, 'M19 9 Q16 3 10 4 Q4 5 4 12', GREEN, 2.6); S(c, 'M5 15 Q8 21 14 20 Q20 19 20 12', GREEN, 2.6); P(c, 'M1 11 L7 11 L4 16 Z', GREEN, .8); P(c, 'M17 13 L23 13 L20 8 Z', GREEN, .8); },
  derby: c => { shirt(c, RED); P(c, 'M12 5 L16 3 L22 7 L19 12 L17 11 L17 21 L12 21 Z', SKY, 0); }, hymne: c => { O(c, 7, 18, 3.4, GOLD); O(c, 18, 16, 3.4, GOLD); S(c, 'M10 18 L10 5 L21 3 L21 16', GOLD, 2); },
  prime: c => { O(c, 12, 12, 9, GOLD); T(c, '€', 12, 11.6, 15, WHITE); }, videoadv: c => { P(c, 'M2 6 L16 6 L16 18 L2 18 Z', '#8a93c8'); P(c, 'M16 10 L22 6 L22 18 L16 14 Z', '#8a93c8'); O(c, 9, 12, 3.4, RED); },
  tab: c => { S(c, 'M3 15 L3 3 L21 3 L21 15', WHITE, 2); O(c, 12, 20, 1, WHITE); ball(c, 12, 13, 4); }, presstout: c => { [4, 11, 18].forEach(x => S(c, `M${x - 1} 6 L${x + 3} 12 L${x - 1} 18`, RED, 2.6)); },
  double: c => { ball(c, 8, 9, 5); ball(c, 16, 16, 5); }, sangfroid: c => S(c, 'M12 2 L12 22 M3.4 7 L20.6 17 M20.6 7 L3.4 17 M9 3 L12 6 L15 3 M9 21 L12 18 L15 21', '#bfe9ff', 2),
  douzieme: c => { P(c, 'M4 10 L14 5 L14 18 L4 14 Z', RED); S(c, 'M18 7 Q21 12 18 17', GOLD, 2); T(c, '12', 9, 11.4, 8, WHITE); },
};
export const drawStyle = (c: Ctx, s: string) => STYLE[s]?.(c);
export const drawItem = (c: Ctx, k: string) => ITEM[k]?.(c);
export const HAS = { move: (k: string) => k in MOVE, item: (k: string) => k in ITEM, style: (k: string) => k in STYLE };
export { star as drawStar };
