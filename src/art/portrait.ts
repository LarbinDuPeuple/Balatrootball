// Portraits dessinés en vecteurs puis ramenés sur une grille de pixels : aucune dépendance à Phaser.
// Un portrait est décrit par une fiche de mots-clés (voir looks.ts) : « p1 brun degarni barbe3 long ».
// Repère de dessin : 100 x 112, tête centrée en x = 50, menton vers y = 82.

type Ctx = CanvasRenderingContext2D;
export const PW = 100, PH = 112;

// ---------- couleurs ----------
export type RGB = [number, number, number];
export const rgb = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const toHex = (c: RGB) => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/** Mélange deux couleurs (t = 0 : a, t = 1 : b). */
export const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return toHex([0, 1, 2].map(i => x[i] + (y[i] - x[i]) * t) as RGB); };
export const lum = (h: string) => { const [r, g, b] = rgb(h); return (r * 0.299 + g * 0.587 + b * 0.114) / 255; };

const INK = '#1a1220';
// peau : [ombre, base, lumière]
const SKINS: [string, string, string][] = [
  ['#d79a80', '#f6cdb0', '#ffe4cd'], ['#c98a68', '#edba94', '#fbd5b4'], ['#b0744c', '#d9a074', '#eebd93'],
  ['#935b38', '#bd8257', '#d49d72'], ['#6f4229', '#985f3d', '#b27a53'], ['#4e2d1f', '#744530', '#8f5c41'], ['#35201a', '#543228', '#6f4839'],
];
export const SKIN_BASE = SKINS.map(s => s[1]);
export const HAIR: Record<string, string> = {
  noir: '#231c22', brun: '#432a1f', chatain: '#6a432a', miel: '#99683a', blond: '#d9ab52', platine: '#f0dfa4', roux: '#b9562a',
  poivre: '#6d6a70', gris: '#a3a2a8', blanc: '#e6e4e2', rouge: '#d8322c', vert: '#3fae4a', rose: '#e77fb0',
};
const CUTS = ['ras', 'court', 'fade', 'cote', 'arriere', 'banane', 'brosse', 'frange', 'bol', 'boucle', 'bouclelong', 'afro', 'miniafro', 'long', 'milong', 'mulet', 'queue', 'chignon',
  'tresses', 'dreads', 'dreadlong', 'crete', 'degarni', 'couronne', 'chauve', 'toupet', 'divin', 'hightop', 'plaque'] as const;
const FACIAL = ['barbe3', 'barbe', 'barbelongue', 'bouc', 'mouche', 'moustache', 'gauloise', 'collier'] as const;
const SHAPES = { ovale: [22, 17.5, 7.5, 82], rond: [24.5, 21, 11, 81], allonge: [20.5, 16, 7.5, 87], carre: [23.5, 21, 12, 83], fin: [20.5, 14.5, 5.5, 83.5] } as const;

export interface Look { skin: number; hair: string; cut: string; face: string; shape: keyof typeof SHAPES; beard: string; tags: Set<string>; args: Record<string, string> }
const cache = new Map<string, Look>();
/** Lit une fiche : mots reconnus un par un, dans n'importe quel ordre. Les mots inconnus sont des signes (nez, lunettes...). */
export function parseLook(s: string): Look {
  const hit = cache.get(s); if (hit) return hit;
  const L: Look = { skin: 1, hair: HAIR.brun, cut: 'court', face: '', shape: 'ovale', beard: '', tags: new Set(), args: {} };
  for (const w of s.split(/\s+/)) {
    if (!w) continue;
    if (/^p[0-6]$/.test(w)) L.skin = +w[1];
    else if (HAIR[w]) L.hair = HAIR[w];
    else if ((CUTS as readonly string[]).includes(w)) L.cut = w;
    else if ((FACIAL as readonly string[]).includes(w)) L.face = w;
    else if (w in SHAPES) L.shape = w as keyof typeof SHAPES;
    else if (w.includes(':')) { const [k, v] = w.split(':'); L.args[k] = HAIR[v] || (/^[0-9a-f]{6}$/i.test(v) ? '#' + v : v); L.tags.add(k); }
    else L.tags.add(w);
  }
  L.beard = L.args.poil || (lum(L.hair) > 0.6 && L.hair !== HAIR.blanc ? mix(L.hair, '#8a5a30', 0.4) : L.hair);
  cache.set(s, L);
  return L;
}
export const KNOWN_TAGS = ['grosnez', 'longnez', 'finnez', 'nezcrochu', 'oreilles', 'sourcils', 'finssourcils', 'monosourcil', 'sourire', 'dents', 'moue', 'levres', 'age', 'taches', 'cicatrice', 'cernes',
  'bandeau', 'lunettes', 'goggles', 'casque', 'casquette', 'yeuxclairs', 'yeuxverts', 'petitsyeux', 'grandsyeux', 'yeuxfins', 'tombants', 'boucles', 'tatouage', 'favoris', 'xl', 'poil', 'joues', 'machoire',
  'chewing', 'cigare', 'echarpe', 'raie', 'meche', 'fossette', 'mouille', 'severe', 'levesourcil', 'maquillage', 'masque', 'sourcil', 'tenue', 'couleur', 'cravate', 'chemise'];
export const spriteSkin = (L: Look) => SKIN_BASE[L.skin];

// ---------- outils de tracé ----------
const path = (d: string) => new Path2D(d);
/** Ajoute le symétrique d'un tracé par rapport à x = 50. */
function both(ctx: Ctx, fn: () => void) { fn(); ctx.save(); ctx.translate(100, 0); ctx.scale(-1, 1); fn(); ctx.restore(); }
function fillS(ctx: Ctx, p: Path2D, fill: string, stroke = INK, lw = 2) { ctx.lineJoin = 'round'; ctx.lineCap = 'round'; if (stroke && lw) { ctx.strokeStyle = stroke; ctx.lineWidth = lw * 2; ctx.stroke(p); } ctx.fillStyle = fill; ctx.fill(p); }
function line(ctx: Ctx, d: string, c: string, w: number) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(path(d)); }
function dot(ctx: Ctx, x: number, y: number, rx: number, ry: number, c: string) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
function clip(ctx: Ctx, p: Path2D, fn: () => void) { ctx.save(); ctx.clip(p); fn(); ctx.restore(); }
/** Petit générateur stable : même mèche à chaque dessin. */
function rand(seed: number) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

// ---------- tenue ----------
export interface Kit { a: string; b: string; pat?: string; c?: string }
const BODY = 'M2 114 C2 98 12 93 26 90 C35 88 39 86 40 82 L60 82 C61 86 65 88 74 90 C88 93 98 98 98 114 Z';
function drawBody(ctx: Ctx, L: Look, o: PortraitOpts, sk: [string, string, string]) {
  const k = o.kit, body = path(BODY);
  // cou
  const nw = L.shape === 'fin' ? 9 : L.shape === 'carre' || L.shape === 'rond' ? 13 : 11;
  const neck = path(`M${50 - nw} 66 L${50 - nw} 88 Q50 101 ${50 + nw} 88 L${50 + nw} 66 Z`);
  const out = o.outfit || 'maillot';
  fillS(ctx, body, k.a, INK, 2);
  clip(ctx, body, () => {
    if (out === 'maillot') {
      ctx.fillStyle = k.b;
      if (k.pat === 'rayures') for (let x = -1; x < 101; x += 18) ctx.fillRect(x, 78, 9, 40);
      if (k.pat === 'fines') for (let x = 2; x < 101; x += 9) ctx.fillRect(x, 78, 2, 40);
      if (k.pat === 'cerceaux') for (let y = 88; y < 114; y += 11) ctx.fillRect(0, y, 100, 5.5);
      if (k.pat === 'moitie') ctx.fillRect(50, 78, 50, 40);
      if (k.pat === 'bande') ctx.fillRect(38, 78, 24, 40);
      if (k.pat === 'manches') { ctx.fill(path('M0 80 L17 80 L20 116 L0 116 Z M100 80 L83 80 L80 116 L100 116 Z')); }
      if (k.pat === 'echarpe') ctx.fill(path('M16 84 L34 84 L84 116 L58 116 Z'));
      if (k.pat === 'ceinture') ctx.fillRect(0, 102, 100, 8);
      if (k.pat === 'damier') for (let x = 0; x < 100; x += 10) for (let y = 80; y < 116; y += 10) if (((x + y) / 10) % 2) ctx.fillRect(x, y, 10, 10);
      if (k.c && k.pat === 'bande') { ctx.fillStyle = k.c; ctx.fillRect(35.5, 78, 2.5, 40); ctx.fillRect(62, 78, 2.5, 40); }
      if (o.gk) { ctx.fillStyle = mix(k.a, '#000000', 0.28); ctx.fill(path('M0 92 L22 88 L30 116 L0 116 Z M100 92 L78 88 L70 116 L100 116 Z')); }
    }
    // ombre et volume
    ctx.fillStyle = 'rgba(20,10,40,.22)'; ctx.fill(path('M66 80 Q70 98 64 116 L100 116 L100 80 Z'));
    ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fill(path('M4 104 Q10 95 28 91 L24 95 Q12 99 8 114 L4 114 Z'));
  });
  if (out === 'costume' || out === 'chemise') {
    const shirt = o.shirt || '#f2f0ea';
    if (out === 'costume') fillS(ctx, path('M36 86 L50 112 L64 86 Z'), shirt, INK, 1);
    if (!L.tags.has('echarpe') && o.tie !== 'none') { fillS(ctx, path('M46.5 95 L53.5 95 L52 100 L56 114 L44 114 L48 100 Z'), o.tie || '#8c1f2b', INK, 1); }
    if (out === 'costume') both(ctx, () => { fillS(ctx, path('M36 85 L27 91 L34 99 L31 102 L48 114 L38 88 Z'), mix(k.a, '#ffffff', 0.1), INK, 1.1); });
  }
  if (out === 'survet') { line(ctx, 'M50 94 L50 114', mix(k.a, '#000000', 0.45), 1.8); both(ctx, () => { line(ctx, 'M10 101 L22 94', k.b, 2.4); line(ctx, 'M7 106 L20 98', k.b, 1.2); }); }
  if (out === 'doudoune') { [94, 102, 110].forEach(y => line(ctx, `M4 ${y + 4} Q50 ${y - 5} 96 ${y + 4}`, mix(k.a, '#000000', 0.5), 1.8)); line(ctx, 'M50 88 L50 114', mix(k.a, '#ffffff', 0.4), 1.6); }
  fillS(ctx, neck, sk[1], INK, 2);
  clip(ctx, neck, () => { ctx.fillStyle = sk[0]; ctx.fill(path('M30 66 L70 66 L70 78 Q54 90 38 80 Z M56 66 L72 66 L72 100 L57 100 Z')); });
  if (L.tags.has('tatouage')) clip(ctx, neck, () => { line(ctx, `M${50 + nw - 5} 80 q4 3 1 6 q-4 3 0 6 M${50 + nw - 1} 79 q-2 4 1 7`, mix(sk[0], '#1c3340', 0.7), 1.6); });
  // col
  if (out === 'maillot') {
    const col = o.gk ? mix(k.a, '#000000', 0.4) : k.pat === 'rayures' || k.pat === 'moitie' ? (lum(k.a) > lum(k.b) ? k.a : k.b) : k.b;
    const era = o.decade || 2000;
    if (era >= 1980 && era < 2000) { both(ctx, () => fillS(ctx, path('M38 83 L31 90 L43 100 L50 96 L42 90 Z'), col, INK, 1.1)); }
    else if (era < 1980) { ctx.lineWidth = 7; line(ctx, 'M38.5 86 Q50 101 61.5 86', INK, 6.4); line(ctx, 'M38.5 86 Q50 101 61.5 86', col, 3.6); }
    else { line(ctx, 'M38 86 L50 100 L62 86', INK, 6.2); line(ctx, 'M38 86 L50 100 L62 86', col, 3.4); }
  }
  if (out === 'colroule') { fillS(ctx, path('M38 80 Q50 88 62 80 L63 92 Q50 102 37 92 Z'), k.a, INK, 1.6); line(ctx, 'M39 86 Q50 94 61 86', mix(k.a, '#ffffff', 0.18), 1.4); }
  if (out === 'survet' || out === 'doudoune' || out === 'polo') both(ctx, () => fillS(ctx, path('M38 81 L32 90 L43 99 L50 94 L41 88 Z'), out === 'polo' ? k.b : mix(k.a, '#ffffff', 0.12), INK, 1.2));
  if (out === 'chemise') both(ctx, () => fillS(ctx, path('M38 82 L33 91 L44 99 L50 93 L42 88 Z'), mix(k.a, '#ffffff', 0.35), INK, 1.1));
  if (L.tags.has('echarpe')) {
    const e = L.args.echarpe || '#c8102e';
    fillS(ctx, path('M34 82 Q50 98 66 82 L69 92 Q50 108 31 92 Z'), e, INK, 1.4); fillS(ctx, path('M36 96 L48 100 L46 116 L33 116 Z'), e, INK, 1.4);
    line(ctx, 'M36 104 L46 106 M35 110 L46 112', '#f4f1e6', 2); line(ctx, 'M42 88 L41 96 M58 89 L59 96', '#f4f1e6', 2.4);
  }
}

// ---------- cheveux ----------
/** Calotte de cheveux : épaisseur haut/côtés, bas des pattes, ligne du front. */
const FRONT: Record<string, string> = {
  droit: 'Q70 34 62 33 Q50 31 38 33 Q30 34 29.5 43', rond: 'Q69 32 50 31 Q31 32 29.5 43', haut: 'Q69 28 57 27 Q50 26 43 27 Q31 28 29.5 43',
  M: 'C70 36 67 26.5 60 26 Q56 33 50 33 Q44 33 40 26 C33 26.5 30 36 29.5 43', pique: 'Q69 33 64 31 L59 36 L55 31 L50 36.5 L45 31 L41 36 L36 31 Q31 33 29.5 43',
};
function capD(e: number, s: number, yS: number, front: string) {
  return `M${28 - s} ${yS} C${26 - s} 30 ${33 - s} ${19 - e} 50 ${19 - e} C${67 + s} ${19 - e} ${74 + s} 30 ${72 + s} ${yS} L70.5 ${yS} L70.5 43 ${FRONT[front]} L29.5 ${yS} Z`;
}
function strands(ctx: Ctx, shape: Path2D, dirs: string[], c1: string, c2: string, w = 1.5) { clip(ctx, shape, () => dirs.forEach((d, i) => line(ctx, d, i % 2 ? c1 : c2, w))); }
function curls(ctx: Ctx, pts: [number, number, number][], base: string, hi: string, sh: string) {
  pts.forEach(([x, y, r]) => dot(ctx, x, y, r + 2, r + 2, INK));
  pts.forEach(([x, y, r]) => dot(ctx, x, y, r, r, base));
  pts.forEach(([x, y, r]) => { line(ctx, `M${x - r * .5} ${y - r * .1} Q${x - r * .3} ${y - r * .7} ${x + r * .35} ${y - r * .5}`, hi, Math.max(1, r * .26)); line(ctx, `M${x + r * .6} ${y} Q${x + r * .4} ${y + r * .7} ${x - r * .2} ${y + r * .6}`, sh, Math.max(1, r * .26)); });
}
function arcPts(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number, r: number): [number, number, number][] {
  return Array.from({ length: n }, (_, i) => { const a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a), r + (i % 3 === 1 ? .8 : 0)] as [number, number, number]; });
}

function hairBack(ctx: Ctx, L: Look) {
  const h = L.hair, hi = mix(h, '#ffffff', .22), sh = mix(h, '#0a0412', .4), xl = L.tags.has('xl');
  const c = L.cut;
  if (c === 'long') { const p = path('M24 40 C18 60 20 84 17 98 Q26 104 38 98 L62 98 Q74 104 83 98 C80 84 82 60 76 40 Z'); fillS(ctx, p, sh, INK, 2); strands(ctx, p, ['M24 60 Q22 84 23 98', 'M29 60 Q27 84 30 100', 'M76 60 Q78 84 77 98', 'M71 60 Q73 84 70 100'], h, h, 2.2); }
  if (c === 'milong') { const p = path('M25 40 C20 56 21 70 22 80 Q30 86 38 80 L62 80 Q70 86 78 80 C79 70 80 56 75 40 Z'); fillS(ctx, p, sh, INK, 2); strands(ctx, p, ['M26 56 Q24 72 26 82', 'M74 56 Q76 72 74 82'], h, h, 2.4); }
  if (c === 'mulet') { const p = path('M27 48 C23 66 22 82 25 95 Q34 100 40 90 L60 90 Q66 100 75 95 C78 82 77 66 73 48 Z'); fillS(ctx, p, sh, INK, 2); strands(ctx, p, ['M28 62 Q26 80 29 94', 'M33 70 Q32 84 35 94', 'M72 62 Q74 80 71 94', 'M67 70 Q68 84 65 94'], h, hi, 1.8); }
  if (c === 'afro') { const R = xl ? 40 : 33, pts = [...arcPts(50, xl ? 40 : 37, R - 5, R - (xl ? 5 : 6), 140, 400, xl ? 19 : 17, xl ? 7.5 : 6)]; ctx.fillStyle = INK; dot(ctx, 50, xl ? 40 : 37, R, R - 1, INK); curls(ctx, pts, h, hi, sh); dot(ctx, 50, xl ? 40 : 37, R - 4, R - 5, h);
    const rr = rand(7); for (let i = 0; i < (xl ? 60 : 40); i++) { const a = Math.PI * (.75 + rr() * 1.5), d = 20 + rr() * (R - 22), x = 50 + d * Math.cos(a), y = (xl ? 40 : 37) + d * Math.sin(a); line(ctx, `M${x} ${y} q1.6 -2.4 3.4 0`, i % 2 ? hi : sh, 1.4); } }
  if (c === 'miniafro') { curls(ctx, arcPts(50, 37, 24, 21, 170, 370, 13, 5.2), h, hi, sh); dot(ctx, 50, 36, 24, 20, h); }
  if (c === 'bouclelong') { const n = xl ? 6.6 : 5.6; curls(ctx, [...arcPts(50, 38, 27, 24, 165, 375, 13, n), [23, 52, n], [21, 61, n], [22, 70, n], [24, 79, n], [30, 86, n], [77, 52, n], [79, 61, n], [78, 70, n], [76, 79, n], [70, 86, n], [30, 74, n], [70, 74, n]], h, hi, sh); }
  if (c === 'queue') { fillS(ctx, path('M66 28 C84 24 88 40 84 54 C83 60 80 62 78 58 C80 46 76 38 66 40 Z'), h, INK, 2); line(ctx, 'M72 32 Q82 34 81 50', hi, 1.6); }
  if (c === 'chignon') { fillS(ctx, path('M40 14 C38 3 62 3 60 14 C60 20 40 20 40 14 Z'), h, INK, 2); line(ctx, 'M44 12 Q50 6 56 12', hi, 1.6); line(ctx, 'M42 18 L58 18', sh, 2.4); }
  if (c === 'divin') { curls(ctx, [[25, 60, 4.6], [24, 68, 4.4], [75, 60, 4.6], [76, 68, 4.4], [27, 76, 4], [73, 76, 4]], h, hi, sh); fillS(ctx, path('M71 74 Q80 84 76 98 L72 98 Q73 86 66 80 Z'), h, INK, 1.8); line(ctx, 'M73 86 l4 0 M73 92 l4 0', sh, 1.4); }
  if (c === 'dreadlong') { for (let i = 0; i < 7; i++) { const x = 17 + i * 3.2; both(ctx, () => { line(ctx, `M${x + 8} 36 Q${x - 1} 58 ${x} ${98 - i * 2}`, INK, 6.4); line(ctx, `M${x + 8} 36 Q${x - 1} 58 ${x} ${98 - i * 2}`, i % 2 ? h : mix(h, '#ffffff', .1), 3.4); }); } }
  if (c === 'dreads') { for (let i = 0; i < 13; i++) { const a = Math.PI * (1.02 + .96 * i / 12), x = 50 + 21 * Math.cos(a), y = 38 + 18 * Math.sin(a), x2 = 50 + 32 * Math.cos(a) + (i % 2 ? 1.5 : -1.5), y2 = 38 + 30 * Math.sin(a) + 3; line(ctx, `M${x} ${y} L${x2} ${y2}`, INK, 7.6); line(ctx, `M${x} ${y} L${x2} ${y2}`, i % 2 ? h : hi, 4.2); } }
  if (c === 'tresses' && xl) { for (let i = 0; i < 4; i++) both(ctx, () => { const x = 24 + i * 3; line(ctx, `M${x + 3} 50 Q${x - 2} 70 ${x} ${88 + i * 2}`, INK, 5); line(ctx, `M${x + 3} 50 Q${x - 2} 70 ${x} ${88 + i * 2}`, L.args.meche || h, 2.8); }); }
}

function hairFront(ctx: Ctx, L: Look, sk: [string, string, string]) {
  const h = L.hair, hi = mix(h, '#ffffff', lum(h) > .5 ? .45 : .22), sh = mix(h, '#0a0412', .4), base = sk[1];
  const thin = mix(base, h, .55), c = L.cut;
  const shadowOnFace = (d: string) => { ctx.fillStyle = 'rgba(40,10,20,.2)'; ctx.fill(path(d)); };
  const cap = (e: number, s: number, yS: number, front: string, col = h, lw = 2) => { const p = path(capD(e, s, yS, front)); fillS(ctx, p, col, INK, lw); return p; };
  const shine = (p: Path2D, y: number) => clip(ctx, p, () => { line(ctx, `M34 ${y + 7} Q40 ${y} 52 ${y}`, hi, 2.6); });
  switch (c) {
    case 'ras': { const p = cap(.8, 0, 50, 'rond', thin, 2); clip(ctx, p, () => line(ctx, 'M36 26 Q42 21 52 21', mix(thin, '#ffffff', .18), 2.4)); break; }
    case 'plaque': { const p = cap(1.6, .3, 50, 'droit'); shine(p, 23); break; }
    case 'court': { shadowOnFace('M29 40 Q50 32 71 40 L71 44 Q50 36 29 44 Z'); const p = cap(5, 1, 51, L.tags.has('raie') ? 'M' : V.front); shine(p, 20); strands(ctx, p, ['M40 32 Q41 24 46 18', 'M50 33 Q50 25 55 18', 'M60 32 Q60 26 64 21', 'M30 46 Q29 36 33 28', 'M70 46 Q71 36 67 28'], sh, sh, 1.3); break; }
    case 'fade': { cap(1, 0, 52, 'droit', thin, 2); const p = path('M30 36 C29 22 36 13 50 13 C64 13 71 22 70 36 Q68 32 62 32.5 Q50 31 38 32.5 Q32 32 30 36 Z'); fillS(ctx, p, h, INK, 1.4); shine(p, 18); strands(ctx, p, ['M42 31 Q42 24 46 17', 'M54 31 Q54 24 58 18'], sh, sh, 1.2); break; }
    case 'cote': { shadowOnFace('M30 38 Q52 34 71 42 L71 45 Q52 38 30 42 Z'); const p = path('M27 52 C24 32 30 13 50 12 C68 11 77 24 73 52 L70.5 52 L70 42 Q66 36 60 35 Q46 35 38 27 Q35 34 30 40 L29.5 52 Z'); fillS(ctx, p, h, INK, 2); strands(ctx, p, ['M38 27 Q50 20 66 27', 'M40 30 Q54 25 70 36', 'M37 25 Q46 15 60 17', 'M37 27 Q32 32 29 42'], sh, hi, 1.5); break; }
    case 'arriere': { const p = cap(4.5, 1, 52, L.tags.has('raie') ? 'M' : 'haut'); strands(ctx, p, ['M36 30 Q36 20 42 14', 'M42 27 Q42 19 46 13', 'M48 27 Q48 18 50 12', 'M54 27 Q55 18 55 12', 'M60 27 Q62 19 60 13', 'M66 31 Q68 22 65 16', 'M31 42 Q28 32 32 24'], sh, hi, 1.3); break; }
    case 'banane': { cap(1, 0, 52, 'droit', L.tags.has('raie') ? h : thin, 2); shadowOnFace('M31 36 Q50 40 69 36 L69 40 Q50 43 31 40 Z'); const p = path('M30 37 C24 22 32 5 52 6 C70 6 76 20 70 37 Q66 31 58 34 Q46 38 38 32 Q32 31 30 37 Z'); fillS(ctx, p, h, INK, 2); strands(ctx, p, ['M34 33 Q32 18 46 10', 'M42 34 Q40 20 52 10', 'M51 35 Q50 21 60 11', 'M60 33 Q62 22 67 17'], sh, hi, 1.7); break; }
    case 'brosse': { cap(1, .2, 51, 'droit', h, 2); const p = path('M29 38 L27 26 L32 27 L31 17 L38 20 L39 10 L45 15 L50 7 L55 15 L62 10 L62 20 L69 17 L68 27 L73 27 L71 38 Q66 31 60 33 L55 30 L50 34 L45 30 L40 33 Q34 31 29 38 Z'); fillS(ctx, p, h, INK, 2); strands(ctx, p, ['M38 31 L37 22', 'M46 29 L46 18', 'M54 29 L55 18', 'M62 31 L63 22'], sh, hi, 1.6); break; }
    case 'frange': { shadowOnFace('M29 42 Q50 46 71 42 L71 48 Q50 50 29 48 Z'); const p = path('M26 54 C22 30 32 12 50 12 C68 12 78 30 74 54 L70.5 54 L70 44 L64 42 L60 45 L55 41 L50 45 L45 41 L40 45 L35 42 L30 45 L29.5 54 Z'); fillS(ctx, p, h, INK, 2); shine(p, 20); strands(ctx, p, ['M50 14 Q42 26 40 42', 'M52 14 Q50 28 50 43', 'M54 14 Q62 26 61 42', 'M46 14 Q34 24 32 42', 'M58 14 Q69 26 68 42'], sh, sh, 1.3); break; }
    case 'bol': { shadowOnFace('M27 43 Q50 47 73 43 L73 48 Q50 51 27 48 Z'); const p = path('M23 63 C18 30 30 10 50 10 C70 10 82 30 77 63 Q73 66 70 62 L69 45 Q60 40 46 43 Q38 44 32 42 L30 62 Q27 66 23 63 Z'); fillS(ctx, p, h, INK, 2); shine(p, 18); strands(ctx, p, ['M46 12 Q34 24 31 44', 'M50 12 Q46 26 45 42', 'M54 12 Q62 26 60 42', 'M40 14 Q27 28 26 58', 'M60 14 Q75 28 74 58'], sh, sh, 1.4); break; }
    case 'boucle': { shadowOnFace('M29 38 Q50 34 71 38 L71 43 Q50 39 29 43 Z'); curls(ctx, [...arcPts(50, 34, 22, 17, 172, 368, 9, 5.4), [30, 44, 4], [70, 44, 4], [37, 29, 5], [46, 27, 5.4], [55, 27, 5.4], [63, 29, 5]], h, hi, sh); break; }
    case 'bouclelong': { shadowOnFace('M29 38 Q50 34 71 38 L71 43 Q50 39 29 43 Z'); curls(ctx, [[30, 42, 4.6], [70, 42, 4.6], [28, 51, 4.6], [72, 51, 4.6], [35, 30, 5.6], [43, 25, 6], [51, 23, 6], [59, 25, 6], [65, 30, 5.6]], h, hi, sh); break; }
    case 'afro': case 'miniafro': { const big = c === 'afro'; const p = path(capD(big ? 3 : 2, 1, big ? 56 : 52, 'rond')); ctx.fillStyle = h; ctx.fill(p); line(ctx, `M71 ${big ? 56 : 52} L70.5 43 ${FRONT.rond} L29 ${big ? 56 : 52}`, INK, 1.4); const rr = rand(3); for (let i = 0; i < 26; i++) { const x = 30 + rr() * 40, y = 16 + rr() * 13; line(ctx, `M${x} ${y} q1.4 -2.2 3 0`, i % 2 ? hi : sh, 1.3); } break; }
    case 'long': case 'milong': {
      const e = c === 'long' ? 92 : 74, p = path(`M50 15 C30 11 21 28 23 48 C24 62 20 ${e - 8} 22 ${e} Q28 ${e + 3} 31 ${e - 3} C32 70 28 56 31 46 Q36 36 ${L.tags.has('raie') ? 42 : 50} 24 Q64 34 69 46 C72 56 68 70 69 ${e - 3} Q72 ${e + 3} 78 ${e} C80 ${e - 8} 76 62 77 48 C79 28 70 11 50 15 Z`);
      fillS(ctx, p, h, INK, 2); strands(ctx, p, [`M48 17 Q29 22 27 46 Q28 64 26 ${e}`, `M44 23 Q32 32 30 46`, `M52 17 Q71 22 73 46 Q72 64 74 ${e}`, `M58 24 Q68 32 70 46`, 'M36 18 Q27 28 25 42', 'M64 18 Q73 28 75 42'], hi, sh, 1.6); break;
    }
    case 'mulet': { shadowOnFace('M29 40 Q50 36 71 40 L71 45 Q50 40 29 45 Z'); const p = path('M24 58 C20 30 32 9 50 9 C68 9 80 30 76 58 L71 58 L70 43 Q66 34 60 38 L56 33 L50 38 L44 33 L40 38 Q33 34 30 43 L29 58 Z'); fillS(ctx, p, h, INK, 2); shine(p, 16); strands(ctx, p, ['M46 11 Q36 22 34 36', 'M50 11 Q50 24 50 36', 'M54 11 Q64 22 66 36', 'M38 14 Q26 28 26 56', 'M62 14 Q74 28 74 56'], sh, sh, 1.4); break; }
    case 'queue': case 'chignon': { const p = cap(2.5, .4, 50, 'haut'); strands(ctx, p, ['M34 34 Q38 22 48 15', 'M41 28 Q43 20 50 15', 'M50 27 L50 15', 'M59 28 Q57 20 51 15', 'M66 34 Q62 22 52 15', 'M30 44 Q30 32 38 22', 'M70 44 Q70 32 62 22'], sh, hi, 1.3); break; }
    case 'tresses': { const p = cap(1.6, .2, 52, 'rond'); clip(ctx, p, () => { [-18, -12, -6, 0, 6, 12, 18].forEach(d => line(ctx, `M${50 + d * 1.15} 44 Q${50 + d * 1.15} 26 ${50 + d * .5} 14`, mix(base, h, .35), 1.4)); }); if (L.args.meche) both(ctx, () => { line(ctx, 'M38 20 L32 10', INK, 7); line(ctx, 'M38 20 L32 10', L.args.meche, 4); line(ctx, 'M45 17 L43 6', INK, 7); line(ctx, 'M45 17 L43 6', L.args.meche, 4); }); break; }
    case 'dreads': { const p = cap(3, .6, 50, 'rond'); strands(ctx, p, ['M34 34 L30 22', 'M40 31 L37 18', 'M47 30 L46 16', 'M54 30 L55 16', 'M61 31 L64 18', 'M67 34 L71 23'], hi, sh, 2); break; }
    case 'dreadlong': { const p = cap(4, 1.5, 50, 'haut'); strands(ctx, p, ['M34 38 Q36 24 48 16', 'M42 28 Q44 20 50 15', 'M58 28 Q56 20 50 15', 'M66 38 Q64 24 52 16', 'M50 28 L50 14'], sh, hi, 2); both(ctx, () => { line(ctx, 'M31 36 Q22 60 25 84', INK, 6.6); line(ctx, 'M31 36 Q22 60 25 84', h, 3.8); }); break; }
    case 'crete': { cap(.6, 0, 50, 'rond', thin, 2); const p = path('M41 34 C38 20 40 6 50 3 C60 6 62 20 59 34 L55 31 L50 35 L45 31 Z'); fillS(ctx, p, h, INK, 2); strands(ctx, p, ['M46 30 Q45 18 49 8', 'M54 30 Q55 18 52 8'], hi, sh, 1.5); break; }
    case 'hightop': { cap(1, 0, 50, 'droit', thin, 2); const p = path('M29 34 L28 8 Q50 3 72 8 L71 34 Q50 30 29 34 Z'); fillS(ctx, p, h, INK, 2); shine(p, 12); break; }
    case 'toupet': { cap(.6, 0, 50, 'rond', mix(base, h, .28), 2); fillS(ctx, path('M36 33 Q37 23 50 21 Q63 23 64 33 Q57 37 50 37 Q43 37 36 33 Z'), h, INK, 1.2); break; }
    case 'degarni': { const p = path('M27.4 52 C25 32 34 17.5 50 17.5 C66 17.5 75 32 72.6 52 L70.5 52 L70 43 C69 36 68 29 63 24 Q57 27 50 26.5 Q43 27 37 24 C32 29 31 36 30 43 L29.5 52 Z'); fillS(ctx, p, h, INK, 2); clip(ctx, p, () => line(ctx, 'M38 22 Q44 19 54 20', hi, 1.8)); line(ctx, 'M40 32 Q43 29 48 29', sk[2], 1.8); break; }
    case 'couronne': { both(ctx, () => { const p = path('M27 54 C24 46 25 36 30 30 Q33 36 31 42 L30.5 54 Z'); fillS(ctx, p, h, INK, 1.8); line(ctx, 'M28.4 50 Q27 42 29.6 35', hi, 1.2); }); line(ctx, 'M38 29 Q42 24.5 50 24.5', sk[2], 3); break; }
    case 'chauve': { line(ctx, 'M37 30 Q41 24.5 50 24.5', sk[2], 3.2); clip(ctx, path(capD(0, 0, 50, 'haut')), () => { ctx.fillStyle = mix(base, h, .16); ctx.fill(path('M26 50 L26 34 Q30 28 32 34 L31 50 Z M74 50 L74 34 Q70 28 68 34 L69 50 Z')); }); break; }
    case 'divin': { curls(ctx, [...arcPts(50, 33, 21, 15, 175, 365, 9, 5), [29, 44, 4], [71, 44, 4], [28, 52, 3.8], [72, 52, 3.8], [40, 28, 4.6], [50, 26, 5], [60, 28, 4.6]], h, hi, sh); break; }
  }
  if (L.args.meche && c !== 'tresses') { ctx.fillStyle = L.args.meche; if (c === 'crete') ctx.fill(path('M47 28 Q45 14 50 6 Q55 14 53 28 L50 32 Z')); else ctx.fill(path('M40 22 L48 20 L45 31 L38 31 Z')); }
  if (L.tags.has('favoris')) both(ctx, () => { ctx.fillStyle = L.beard; ctx.fill(path('M28 46 L32.5 46 L33.5 64 Q31 66 29.5 62 Z')); });
}

// ---------- visage ----------
/** Petites différences stables d'une personne à l'autre : deux fiches identiques ne donnent pas deux jumeaux. */
interface Vary { eye: number; brow: number; mouth: number; wide: number; chin: number; flip: boolean; front: string }
function vary(seed: number): Vary {
  const r = rand(seed * 7919 + 13); r(); const v = () => r() * 2 - 1;
  return { eye: v() * .9, brow: v() * 1.1, mouth: v() * 1.1, wide: v() * .12, chin: v() * 1.6, flip: r() > .5, front: ['pique', 'pique', 'droit', 'rond', 'M'][Math.floor(r() * 5)] };
}
let V: Vary = vary(1);
function faceD(L: Look) {
  const [w, j, c, b0] = SHAPES[L.shape], b = b0 + V.chin, jj = L.tags.has('machoire') ? j + 2.4 : j;
  return `M50 19 C${50 + w * .8} 19 ${50 + w} 32 ${50 + w} 48 C${50 + w} 58 ${50 + jj + 2} 64 ${50 + jj} 70 C${50 + jj - 2} 76 ${50 + c + 4} ${b} ${50 + c} ${b} Q50 ${b + 2} ${50 - c} ${b} C${50 - c - 4} ${b} ${50 - jj + 2} 76 ${50 - jj} 70 C${50 - jj - 2} 64 ${50 - w} 58 ${50 - w} 48 C${50 - w} 32 ${50 - w * .8} 19 50 19 Z`;
}

function drawFace(ctx: Ctx, L: Look, sk: [string, string, string]) {
  const T = L.tags, w = SHAPES[L.shape][0], B = SHAPES[L.shape][3] + V.chin, [shd, base, lit] = sk, face = path(faceD(L)), dark = L.skin >= 4;
  // oreilles
  const er = T.has('oreilles') ? 1.55 : 1;
  both(ctx, () => { const x = 50 - w; fillS(ctx, path(`M${x + 2} 46 C${x - 5 * er} ${44 - er} ${x - 6 * er} 56 ${x - 1.5} 60 L${x + 3} 60 Z`), base, INK, 2); line(ctx, `M${x} 49 Q${x - 3 * er} 50 ${x - 1} 56`, shd, 1.5); });
  if (T.has('boucles')) dot(ctx, 50 - w - 2, 61, 1.7, 1.7, '#ffe37a');
  fillS(ctx, face, base, INK, 2);
  clip(ctx, face, () => {
    // ombre côté droit, lumière côté gauche
    ctx.fillStyle = shd; ctx.fill(path(`M${50 + w + 2} 24 L${50 + w + 2} 90 L44 90 Q${50 + w - 9} 82 ${50 + w - 6.5} 64 Q${50 + w - 3.5} 46 ${50 + w - 5} 28 Z`));
    ctx.fillStyle = lit; ctx.fill(path(`M${50 - w + 3} 58 Q${50 - w + 5} 53 41 60 Q38 66 ${50 - w + 6} 66 Z`)); ctx.fill(path('M40 34 Q50 31 58 34 Q55 40 48 40 Q41 40 40 34 Z'));
    if (L.skin <= 1) { ctx.globalAlpha = T.has('joues') ? .55 : .24; dot(ctx, 36, 64, 5.5, 3.6, '#e8705e'); dot(ctx, 64, 64, 5, 3.6, '#d85e50'); ctx.globalAlpha = 1; }
    // orbites
    ctx.fillStyle = mix(base, shd, .75); ctx.fill(path('M34 48 Q41 44.5 47.5 49 L46 53 Q40 48.5 34.5 53 Z M66 48 Q59 44.5 52.5 49 L54 53 Q60 48.5 65.5 53 Z'));
    if (T.has('cernes') || T.has('age')) line(ctx, 'M36 59 Q41 61.5 46 59 M54 59 Q59 61.5 64 59', mix(base, shd, .8), 1.3);
    if (T.has('age')) { line(ctx, 'M40 38 Q50 36 60 38 M42 42 Q50 40.4 58 42', mix(base, shd, .8), 1.2); line(ctx, 'M41.5 65 Q38 69 38.5 74 M58.5 65 Q62 69 61.5 74', mix(shd, INK, .15), 1.4); }
    if (T.has('taches')) [[36, 60], [39, 62], [34, 63], [42, 60.5], [58, 60.5], [61, 62], [64, 60], [66, 63], [50, 57]].forEach(([x, y]) => dot(ctx, x, y, .8, .7, mix(shd, '#a04a20', .4)));
    if (T.has('fossette')) line(ctx, `M50 ${B - 5} L50 ${B - 2.5}`, shd, 1.6);
  });

  // ----- barbe (sous la bouche et le nez)
  const f = L.face, bc = L.beard, bsh = mix(bc, '#0a0412', .35), stub = mix(base, dark ? '#120a0c' : bc, dark ? .42 : .34);
  const beardD = (low: number) => `M${50 - w - 1} 52 L${50 - w + 2.6} 52 Q${50 - w + 4} 62 38.5 66 Q42 65 45 64.5 Q50 62.8 55 64.5 Q58 65 61.5 66 Q${50 + w - 4} 62 ${50 + w - 2.6} 52 L${50 + w + 1} 52 Q${50 + w + 2} 74 ${50 + 12} ${B + low} Q50 ${B + low + 4} ${50 - 12} ${B + low} Q${50 - w - 2} 74 ${50 - w - 1} 52 Z`;
  if (f === 'barbe3' || (f === '' && T.has('ombre'))) clip(ctx, face, () => { ctx.fillStyle = stub; ctx.fill(path(beardD(3))); });
  if (f === 'barbe') clip(ctx, face, () => { ctx.fillStyle = bc; ctx.fill(path(beardD(4))); line(ctx, `M34 66 Q38 76 45 80 M66 66 Q62 76 55 80 M44 77 L45 81 M50 77.5 L50 82 M56 77 L55 81`, bsh, 1.4); });
  if (f === 'barbelongue') { const p = path(beardD(L.shape === 'allonge' ? 5 : 8)); fillS(ctx, p, bc, INK, 1.8); clip(ctx, p, () => { line(ctx, `M34 66 Q38 78 44 86 M66 66 Q62 78 56 86 M42 78 L44 90 M50 78 L50 92 M58 78 L56 90 M38 70 L40 84 M62 70 L60 84`, bsh, 1.5); line(ctx, 'M36 68 Q38 76 42 82', mix(bc, '#ffffff', .25), 1.4); }); }
  if (f === 'collier') clip(ctx, face, () => { line(ctx, `M${50 - w + 1} 50 Q${50 - w + 1} 72 ${50 - 9} ${B - .5} Q50 ${B + 1.5} ${50 + 9} ${B - .5} Q${50 + w - 1} 72 ${50 + w - 1} 50`, bc, 5.4); });

  // ----- nez
  const nb = T.has('longnez') || T.has('nezcrochu') ? 65.5 : 63, nwid = T.has('grosnez') ? 6 : T.has('finnez') ? 3.4 : dark ? 5.2 : 4.3, nc = mix(shd, INK, dark ? .3 : .22);
  ctx.fillStyle = mix(base, shd, .8); ctx.fill(path(`M52 50 L54 ${nb - 4} Q${51 + nwid} ${nb - 1} 53 ${nb + .5} L50 ${nb + .5} Q53 56 51 49 Z`));
  if (T.has('nezcrochu')) line(ctx, `M48 51 Q45.4 57 47 ${nb - 4}`, mix(base, shd, .9), 1.6);
  line(ctx, `M${50 - nwid} ${nb - 1} Q${50 - nwid + .6} ${nb + 1.6} 48 ${nb + .7} Q50 ${nb + 2} 52 ${nb + .7} Q${50 + nwid - .6} ${nb + 1.6} ${50 + nwid} ${nb - 1}`, nc, 1.6);
  line(ctx, `M49.2 53 L49.2 ${nb - 3.5}`, lit, T.has('grosnez') ? 2.6 : 1.8);

  // ----- bouche
  const my = (T.has('longnez') ? 72.6 : 71.6) + V.mouth * .7, lip = dark ? mix(base, '#8a3440', .45) : mix(base, '#b8443e', .5), md = mix(lip, INK, .62);
  if (T.has('dents')) { fillS(ctx, path(`M39.5 ${my - 2.4} Q50 ${my} 60.5 ${my - 2.4} Q58 ${my + 6.5} 50 ${my + 6.8} Q42 ${my + 6.5} 39.5 ${my - 2.4} Z`), '#4a1420', md, .9); ctx.fillStyle = '#fffaf0'; ctx.fill(path(`M41 ${my - 1.6} Q50 ${my + .4} 59 ${my - 1.6} Q57.5 ${my + 4} 50 ${my + 4.2} Q42.5 ${my + 4} 41 ${my - 1.6} Z`)); line(ctx, `M46.5 ${my} l0 3.6 M50 ${my} l0 4 M53.5 ${my} l0 3.6`, '#cdbfae', .7); }
  else if (T.has('sourire')) { fillS(ctx, path(`M41 ${my - 1.6} Q50 ${my + .6} 59 ${my - 1.6} Q56.5 ${my + 4.6} 50 ${my + 4.8} Q43.5 ${my + 4.6} 41 ${my - 1.6} Z`), '#fffaf0', md, 1); line(ctx, `M40 ${my - 2.4} Q39 ${my - 1.6} 39.4 ${my - .8} M60 ${my - 2.4} Q61 ${my - 1.6} 60.6 ${my - .8}`, nc, 1.2); }
  else {
    const full = T.has('levres') || dark, wd = 8, up = T.has('moue') ? 1.6 : -.7;
    ctx.fillStyle = lip; ctx.fill(path(`M${50 - wd} ${my + up} Q46 ${my - (full ? 3.4 : 2.2)} 50 ${my - 1.4} Q54 ${my - (full ? 3.4 : 2.2)} ${50 + wd} ${my + up} Q54 ${my + (full ? 5 : 3.2)} 50 ${my + (full ? 5 : 3.2)} Q46 ${my + (full ? 5 : 3.2)} ${50 - wd} ${my + up} Z`));
    line(ctx, `M${50 - wd - .6} ${my + up} Q50 ${my + .8} ${50 + wd + .6} ${my + up}`, md, 1.5);
    if (full) line(ctx, `M47 ${my + 3} L52 ${my + 3}`, mix(lip, '#ffffff', .25), 1.1);
  }
  if (B - my > 9) line(ctx, `M46 ${my + 6.6} Q50 ${my + 7.6} 54 ${my + 6.6}`, f.startsWith('barbe') && f !== 'barbe3' ? bsh : mix(base, shd, .85), 1.3);

  // ----- moustaches et boucs (par-dessus la bouche)
  const mous = (thick: number, drop: number) => { const y = my - 3; const p = path(`M50 ${y - thick * .5} Q45 ${y - thick} 41.5 ${y + .4} Q39 ${y + 2} 38.6 ${y + 2 + drop} Q41 ${y + 3.6 + drop * .8} 44 ${y + 2.4} Q48 ${y + 1.6} 50 ${y + 2} Q52 ${y + 1.6} 56 ${y + 2.4} Q59 ${y + 3.6 + drop * .8} 61.4 ${y + 2 + drop} Q61 ${y + 2} 58.5 ${y + .4} Q55 ${y - thick} 50 ${y - thick * .5} Z`); ctx.fillStyle = bc; ctx.fill(p); line(ctx, `M49.8 ${y - thick * .3} L49.8 ${y + 1.6}`, bsh, 1); };
  if (f === 'moustache') mous(3, 0);
  if (f === 'gauloise') { mous(4.4, 4); both(ctx, () => { ctx.fillStyle = bc; ctx.fill(path(`M38.4 ${my - 2} L41.6 ${my - 1} L41.4 ${my + 6} Q39.6 ${my + 7} 38.8 ${my + 5} Z`)); }); }
  if (f === 'bouc') { ctx.fillStyle = bc; ctx.fill(path(`M44 ${my + 4.6} Q50 ${my + 6.4} 56 ${my + 4.6} Q58 ${B - 2} 54 ${B + 1} Q50 ${B + 3} 46 ${B + 1} Q42 ${B - 2} 44 ${my + 4.6} Z`)); mous(2, 1); line(ctx, `M39.8 ${my - 1} Q39.6 ${my + 5} 45 ${my + 7} M60.2 ${my - 1} Q60.4 ${my + 5} 55 ${my + 7}`, bc, 2.2); }
  if (f === 'mouche') { ctx.fillStyle = bc; ctx.fill(path(`M46.5 ${my + 5} L53.5 ${my + 5} L52.5 ${B} Q50 ${B + 2} 47.5 ${B} Z`)); }
  if (f === 'barbe' || f === 'barbelongue') mous(2.4, .6);
  if (f === 'barbe3') { ctx.globalAlpha = .5; mous(1.6, 0); ctx.globalAlpha = 1; }

  // ----- yeux
  const iris = T.has('yeuxclairs') ? '#4f93c9' : T.has('yeuxverts') ? '#5a9a62' : dark || L.skin >= 3 ? '#2a1610' : '#4a2c1a';
  const eh = T.has('yeuxfins') ? 1.7 : T.has('petitsyeux') ? 2 : T.has('grandsyeux') ? 3.8 : 2.8, tilt = T.has('tombants') ? 1.2 : T.has('yeuxfins') ? -.6 : 0;
  both(ctx, () => {
    ctx.translate(V.eye, 0);
    const p = path(`M35.6 ${54 + tilt} Q41 ${54 - eh * 1.5} 46.2 ${54.4 - tilt * .3} Q41 ${54 + eh * 1.25} 35.6 ${54 + tilt} Z`);
    ctx.fillStyle = '#fffdf6'; ctx.fill(p);
    clip(ctx, p, () => { dot(ctx, 41.2, 54, 2.7, 2.9, iris); dot(ctx, 41.2, 54, 1.4, 1.5, '#0c0608'); });
    line(ctx, `M35 ${54.2 + tilt} Q41 ${53.4 - eh * 1.55} 46.6 ${54.4 - tilt * .3}`, INK, 1.9);
  });
  dot(ctx, 40.4 + V.eye, 53, .8, .8, '#ffffff'); dot(ctx, 58 - V.eye, 53, .8, .8, '#ffffff');
  // ----- sourcils
  const bw = T.has('sourcils') || T.has('monosourcil') ? 3.7 : T.has('finssourcils') ? 1.7 : 2.6;
  const brow = L.args.sourcil || (lum(L.hair) > .5 ? mix(L.hair, '#6a4422', L.hair === HAIR.blanc ? .15 : .45) : L.hair);
  const sev = T.has('severe') ? 1.6 : 0;
  const by = V.brow * .6;
  both(ctx, () => line(ctx, `M34.4 ${48.4 + by - sev * .6} Q38 ${45.4 + by - (T.has('sourcils') ? .4 : 0)} 46.4 ${47.6 + by + sev}`, brow, bw));
  if (T.has('levesourcil')) { line(ctx, 'M34.4 48.4 Q38 45.4 46 47.6', base, bw + 1); line(ctx, 'M34 45 Q39 40.6 46 45', brow, bw); }
  if (sev) line(ctx, 'M48.6 47 L48.8 50 M51.4 47 L51.2 50', mix(base, shd, .95), 1.1);
  if (T.has('maquillage')) both(ctx, () => line(ctx, 'M35 59.4 L45 58.6', '#16121c', 3.4));
  if (T.has('masque')) { const m = path('M30.5 42 Q50 46 69.5 42 L69 58 Q62 62 55 59 L52.5 64 L47.5 64 L45 59 Q38 62 31 58 Z M35.6 54 Q41 59 46.6 54.4 Q41 48.6 35.6 54 Z M64.4 54 Q59 59 53.4 54.4 Q59 48.6 64.4 54 Z'); ctx.fillStyle = '#1b1a22'; ctx.fill(m, 'evenodd'); line(ctx, 'M34 45.5 Q42 47.5 48 47', '#4a4a58', 1.4); }
  if (T.has('monosourcil')) line(ctx, 'M45 47.8 L55 47.8', brow, 2);
  if (T.has('cicatrice')) line(ctx, L.args.cicatrice === 'cou' ? 'M57 82 L61 92' : 'M63 50 Q68 58 62 68', mix(base, '#b04a48', .5), 2);
}

function accessories(ctx: Ctx, L: Look, sk: [string, string, string]) {
  const T = L.tags, w = SHAPES[L.shape][0];
  if (T.has('bandeau')) { const c = L.args.bandeau || '#f4f1e6'; const d = `M${50 - w - 1.6} 39 Q50 29 ${50 + w + 1.6} 39 L${50 + w + 1.2} 34 Q50 24 ${50 - w - 1.2} 34 Z`; fillS(ctx, path(d), c, INK, 1.2); }
  if (T.has('casque')) { fillS(ctx, path('M25 60 C20 30 32 11 50 11 C68 11 80 30 75 60 L70 62 L69 46 Q60 33 50 34 Q40 33 31 46 L30 62 Z'), '#22262f', INK, 2); line(ctx, 'M34 26 Q50 16 66 26 M50 12 L50 33 M28 44 L38 34 M72 44 L62 34', '#4a5568', 2); line(ctx, 'M31 60 Q33 78 44 84 M69 60 Q67 78 56 84', '#22262f', 2.6); }
  if (T.has('casquette')) {
    const c = L.args.casquette || '#26262c', hi = mix(c, '#ffffff', .2);
    fillS(ctx, path('M26 36 C24 14 36 9 50 9 C64 9 76 14 74 36 Q50 26 26 36 Z'), c, INK, 2); line(ctx, 'M50 10 L50 28 M34 16 Q32 24 33 31', mix(c, '#000000', .35), 1.4); line(ctx, 'M38 14 Q34 20 32 28', hi, 2);
    fillS(ctx, path('M22 37 Q50 23 78 37 Q80 43 74 42 Q50 32 26 42 Q20 43 22 37 Z'), mix(c, '#000000', .25), INK, 2);
  }
  if (T.has('lunettes')) { const c = L.args.lunettes || '#2a2630'; ctx.fillStyle = 'rgba(210,235,255,.22)'; both(ctx, () => { ctx.fill(path('M33 49 h14.5 q1 5 -1.4 9 q-6 3 -11.6 0 q-2.4 -4 -1.5 -9 Z')); line(ctx, 'M33 49 h14.5 q1 5 -1.4 9 q-6 3 -11.6 0 q-2.4 -4 -1.5 -9 Z', c, 1.9); line(ctx, `M33 50 L${50 - w - .5} 49`, c, 1.8); }); line(ctx, 'M47 51 Q50 49 53 51', c, 1.8); line(ctx, 'M37 52 l3 -2', '#ffffff', 1.2); }
  if (T.has('goggles')) { fillS(ctx, path('M30.5 48 Q50 43 69.5 48 Q71 58 60 60 Q53 60 50 55.5 Q47 60 40 60 Q29 58 30.5 48 Z'), 'rgba(255,150,60,.42)', '#20222c', 1.7); line(ctx, `M31 50 L${50 - w - 2} 48 M69 50 L${50 + w + 2} 48`, '#20222c', 3.4); line(ctx, 'M35 50 L40 48.4', '#fff3df', 1.8); }
  if (T.has('cigare')) { line(ctx, 'M56 73.6 L70 77', INK, 5); line(ctx, 'M56 73.6 L69 76.8', '#7a4a26', 3); dot(ctx, 70, 77, 1.8, 1.8, '#ff8a3a'); line(ctx, 'M72 73 Q76 68 72 63 Q69 58 73 53', 'rgba(240,240,240,.75)', 2); }
  if (T.has('chewing')) dot(ctx, 53, 72.6, 3.4, 3.1, '#f3a8c0');
  if (T.has('mouille')) line(ctx, 'M37 40 Q35 46 38 48', L.hair, 1.8);
  void sk;
}

// ---------- fond ----------
export interface PortraitOpts { look: string; kit: Kit; bg: string; bg2?: string; gk?: boolean; decade?: number; outfit?: string; tie?: string; shirt?: string; gold?: boolean; seed?: number; clear?: boolean }
function drawBg(ctx: Ctx, o: PortraitOpts) {
  const a = o.bg, b = o.bg2 || mix(a, '#ffffff', .28);
  ctx.fillStyle = a; ctx.fillRect(0, 0, PW, PH);
  if (o.gold) { ctx.fillStyle = b; for (let i = 0; i < 16; i += 2) { const t0 = i * Math.PI / 8, t1 = (i + 1) * Math.PI / 8; ctx.beginPath(); ctx.moveTo(50, 54); ctx.lineTo(50 + 110 * Math.cos(t0), 54 + 110 * Math.sin(t0)); ctx.lineTo(50 + 110 * Math.cos(t1), 54 + 110 * Math.sin(t1)); ctx.fill(); } }
  else { ctx.fillStyle = b; ctx.fill(path('M0 0 L40 0 L0 52 Z M62 0 L84 0 L0 110 L0 80 Z')); ctx.globalAlpha = .5; ctx.fill(path('M96 0 L100 0 L100 12 L22 112 L10 112 Z')); ctx.globalAlpha = 1; }
  ctx.fillStyle = 'rgba(20,10,40,.16)'; for (let y = 58; y < 112; y += 6) for (let x = (y / 6) % 2 ? 0 : 3; x < 100; x += 6) { const r = (y - 52) / 60 * 2.4; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
}

/** Dessine le portrait complet dans un contexte déjà mis à l'échelle (repère 100 x 112). */
export function drawPortraitVector(ctx: Ctx, o: PortraitOpts) {
  const L = parseLook(o.look), sk = SKINS[L.skin], w = SHAPES[L.shape][0];
  V = vary(o.seed ?? 1);
  if (!o.clear) drawBg(ctx, o);
  const flip = V.flip && ['cote', 'court', 'fade', 'frange', 'queue', 'boucle'].includes(L.cut);
  const hairScale = (fn: () => void) => { ctx.save(); ctx.translate(50, 0); ctx.scale(w / 22 * (flip ? -1 : 1), 1); ctx.translate(-50, 0); fn(); ctx.restore(); };
  hairScale(() => hairBack(ctx, L));
  drawBody(ctx, L, o, sk);
  drawFace(ctx, L, sk);
  if (!L.tags.has('casque') && !L.tags.has('casquette')) hairScale(() => hairFront(ctx, L, sk));
  else if (L.tags.has('casquette') && !['chauve', 'ras'].includes(L.cut)) hairScale(() => both(ctx, () => { ctx.fillStyle = L.hair; ctx.fill(path('M27 38 L31.5 38 L31 54 L27.4 54 Z')); }));
  accessories(ctx, L, sk);
}

/** Portrait sur une grille de pw x ph pixels (couleurs franches, sans flou), agrandi par un facteur entier. */
export function renderPortrait(o: PortraitOpts, pw = 100, scale = 3): HTMLCanvasElement {
  const ph = Math.round(pw * PH / PW), ss = 3;
  const big = document.createElement('canvas'); big.width = pw * ss; big.height = ph * ss;
  const b = big.getContext('2d')!; b.scale(pw * ss / PW, ph * ss / PH);
  drawPortraitVector(b, o);
  const small = document.createElement('canvas'); small.width = pw; small.height = ph;
  const s = small.getContext('2d')!;
  // un pixel sur ss, pris au centre : contours nets
  const src = b.getImageData(0, 0, pw * ss, ph * ss).data, dst = s.createImageData(pw, ph);
  for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const i = ((y * ss + 1) * pw * ss + x * ss + 1) * 4, j = (y * pw + x) * 4; dst.data[j] = src[i]; dst.data[j + 1] = src[i + 1]; dst.data[j + 2] = src[i + 2]; dst.data[j + 3] = src[i + 3] > 127 ? 255 : 0; }
  s.putImageData(dst, 0, 0);
  if (scale === 1) return small;
  const out = document.createElement('canvas'); out.width = pw * scale; out.height = ph * scale;
  const c = out.getContext('2d')!; c.imageSmoothingEnabled = false; c.drawImage(small, 0, 0, out.width, out.height);
  return out;
}
