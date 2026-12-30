// Maillots (couleurs dans logic.js, motifs ici), maillots de gardien, et assemblage du portrait d'une personne.
import { CLUBS, PLAYERS, STAFF } from '../game/logic.js';
import { COACH_LOOKS, PLAYER_LOOKS } from './looks';
import { mix, parseLook, renderPortrait, type Kit, type PortraitOpts } from './portrait';

const PATTERNS: Record<string, string[]> = {
  rayures: ['Juventus', 'AC Milan', 'FC Barcelone', 'Inter Milan', 'Newcastle', 'Atlético Madrid', 'Real Sociedad', 'Betis', 'Udinese', 'Atalanta', 'Bologne', 'Brighton', 'Botafogo', 'Stoke City',
    'Sunderland', 'Brentford', 'Espanyol', 'Crystal Palace', 'Peñarol', 'Porto', 'Gamba Osaka', 'Étoile rouge', 'Club Bruges', 'IFK Göteborg', 'Real Oviedo', 'Pachuca'],
  cerceaux: ['Celtic', 'Sporting', 'Flamengo', 'Pohang'],
  moitie: ['Feyenoord', 'Blackburn', 'Cagliari', 'Monaco'],
  bande: ['PSG', 'Ajax'],
  manches: ['Arsenal', 'West Ham', 'Aston Villa', 'Reims', 'RB Leipzig'],
  echarpe: ['River Plate'],
  ceinture: ['Boca Juniors', 'Sampdoria', 'Stuttgart', 'Dukla Prague'],
  fines: ['Fiorentina', 'PSV'],
};
const patOf: Record<string, string> = {};
Object.entries(PATTERNS).forEach(([p, l]) => l.forEach(c => patOf[c] = p));
patOf['Fiorentina'] = '';

export function clubKit(club: string): Kit {
  const [a, b] = (CLUBS as any)[club] || ['#5a8fd0', '#f4f4f4'];
  return { a, b, pat: patOf[club] || undefined, c: club === 'PSG' ? '#f4f4f4' : undefined };
}
const GK_KITS = ['#2f9e5a', '#f08a24', '#3a3f4d', '#e9c531', '#2b8fb8', '#8a4fb0', '#7d8794'];
const hash = (s: string) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
export const POS_BG: Record<string, string> = { GAR: '#eebf45', DEF: '#5fa8dc', MIL: '#6fbb62', ATT: '#ea7d68' };

export function playerPortrait(id: string): PortraitOpts {
  const p = (PLAYERS as any)[id], gk = p.pos === 'GAR';
  const kit: Kit = id === 'lev-yachine' ? { a: '#24222b', b: '#f4f4f4' } : gk ? { a: GK_KITS[hash(p.club) % GK_KITS.length], b: '#f4f4f4' } : clubKit(p.club);
  return { look: PLAYER_LOOKS[id] || 'p2 brun court', kit, bg: POS_BG[p.pos], bg2: p.star ? mix(POS_BG[p.pos], '#fff3b0', .5) : undefined, gk, decade: p.dec, gold: p.star, seed: hash(id) + 1 };
}
const TIER_BG: Record<string, string> = { commun: '#7fbf6a', rare: '#5fa8dc', epique: '#a57ad6', legende: '#eebf45' };
const SEL_LOOKS = ['p0 poivre cote age ovale', 'p1 gris arriere age carre', 'p2 noir cote moustache rond', 'p1 poivre couronne age lunettes ovale', 'p3 noir ras age carre', 'p4 poivre ras age bouc allonge'];
/** Entraîneur célèbre (fiche dédiée) ou sélectionneur anonyme (visage stable tiré de son nom). */
export function coachPortrait(k: string): PortraitOpts {
  const st = (STAFF as any)[k], look = COACH_LOOKS[k] || SEL_LOOKS[hash(k) % SEL_LOOKS.length] + ' tenue:survet couleur:' + ['1b4f9c', 'a8202f', '1d7a3a', '2a2e3d'][hash(k + 'x') % 4];
  const a = parseLook(look).args, col = a.couleur || '#2a2e3d';
  return { look, kit: { a: col, b: '#f4f1e6' }, bg: TIER_BG[st.tier], outfit: a.tenue || 'costume', tie: a.cravate, shirt: a.chemise, gold: st.tier === 'legende' || st.tier === 'epique', seed: hash(k) + 1 };
}
export const GRID = 72;
export const playerCanvas = (id: string, scale = 3) => renderPortrait(playerPortrait(id), GRID, scale);
export const coachCanvas = (k: string, scale = 3) => renderPortrait(coachPortrait(k), GRID, scale);
