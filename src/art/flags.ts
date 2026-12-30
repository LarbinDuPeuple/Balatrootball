// Drapeaux 24 x 16, avec les vrais motifs quand trois bandes ne suffisent pas.
import { NATIONS } from '../game/logic.js';
import type { Ctx } from './canvas';
const W = 24, H = 16;
const R = (c: Ctx, x: number, y: number, w: number, h: number, f: string) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const D = (c: Ctx, x: number, y: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const P = (c: Ctx, d: string, f: string) => { c.fillStyle = f; c.fill(new Path2D(d)); };
const cross = (c: Ctx, bg: string, f: string, x = 7) => { R(c, 0, 0, W, H, bg); R(c, x, 0, 4, H, f); R(c, 0, 6, W, 4, f); };
const star = (c: Ctx, x: number, y: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; c.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } c.fill(); };
const moon = (c: Ctx, x: number, y: number, r: number, f: string, bg: string) => { D(c, x, y, r, f); D(c, x + r * .4, y, r * .8, bg); };
const SPECIAL: Record<string, (c: Ctx) => void> = {
  'Brésil': c => { R(c, 0, 0, W, H, '#1d8a43'); P(c, 'M12 1.5 L22 8 L12 14.5 L2 8 Z', '#f8d82e'); D(c, 12, 8, 3.5, '#26429c'); R(c, 9, 7.4, 6, 1, '#f4f4f4'); },
  'Portugal': c => { R(c, 0, 0, 10, H, '#1d7a3a'); R(c, 10, 0, 14, H, '#d8202c'); D(c, 10, 8, 3.4, '#f8d82e'); R(c, 8.6, 6.2, 2.8, 3.4, '#f4f4f4'); },
  'Angleterre': c => { R(c, 0, 0, W, H, '#f8f8f8'); R(c, 10, 0, 4, H, '#d0142c'); R(c, 0, 6, W, 4, '#d0142c'); },
  'Irlande du Nord': c => { R(c, 0, 0, W, H, '#f8f8f8'); R(c, 10, 0, 4, H, '#d0142c'); R(c, 0, 6, W, 4, '#d0142c'); star(c, 12, 8, 4, '#f8f8f8'); D(c, 12, 8, 1.2, '#d0142c'); },
  'Danemark': c => cross(c, '#d0142c', '#f8f8f8'), 'Suède': c => cross(c, '#1f6cb8', '#f8d82e'),
  'Norvège': c => { cross(c, '#d0142c', '#f8f8f8', 6); R(c, 7, 0, 2, H, '#1b2f6e'); R(c, 0, 7, W, 2, '#1b2f6e'); },
  'Suisse': c => { R(c, 0, 0, W, H, '#d8202c'); R(c, 10, 3, 4, 10, '#f8f8f8'); R(c, 7, 6, 10, 4, '#f8f8f8'); },
  'Écosse': c => { R(c, 0, 0, W, H, '#1f5fb0'); P(c, 'M0 0 L3 0 L24 14 L24 16 L21 16 L0 2 Z M24 0 L21 0 L0 14 L0 16 L3 16 L24 2 Z', '#f8f8f8'); },
  'URSS': c => { R(c, 0, 0, W, H, '#cc1420'); star(c, 6, 4.4, 2.2, '#f8d82e'); moon(c, 6.4, 9, 2.8, '#f8d82e', '#cc1420'); },
  'Turquie': c => { R(c, 0, 0, W, H, '#d8202c'); moon(c, 9, 8, 4.4, '#f8f8f8', '#d8202c'); star(c, 15.4, 8, 2.2, '#f8f8f8'); },
  'Algérie': c => { R(c, 0, 0, 12, H, '#1d8a43'); R(c, 12, 0, 12, H, '#f8f8f8'); D(c, 12, 8, 4.2, '#d8202c'); D(c, 13.6, 8, 3.4, '#f8f8f8'); R(c, 12, 4.6, 0, 0, '#1d8a43'); star(c, 14, 8, 2, '#d8202c'); },
  'Maroc': c => { R(c, 0, 0, W, H, '#c1272d'); star(c, 12, 8.4, 5, '#14703a'); star(c, 12, 8.4, 2.6, '#c1272d'); },
  'Sénégal': c => { R(c, 0, 0, 8, H, '#1d8a43'); R(c, 8, 0, 8, H, '#f8d82e'); R(c, 16, 0, 8, H, '#d8202c'); star(c, 12, 8.4, 3.2, '#1d8a43'); },
  'Cameroun': c => { R(c, 0, 0, 8, H, '#14703a'); R(c, 8, 0, 8, H, '#d8202c'); R(c, 16, 0, 8, H, '#f8d82e'); star(c, 12, 8.4, 3.2, '#f8d82e'); },
  'Ghana': c => { R(c, 0, 0, W, 6, '#d8202c'); R(c, 0, 5.4, W, 5.4, '#f8d82e'); R(c, 0, 10.6, W, 6, '#1d8a43'); star(c, 12, 8.2, 3.2, '#15131a'); },
  'Libéria': c => { for (let i = 0; i < 8; i++) R(c, 0, i * 2, W, 2, i % 2 ? '#f8f8f8' : '#d8202c'); R(c, 0, 0, 9, 8, '#1b2f6e'); star(c, 4.5, 4.4, 3, '#f8f8f8'); },
  'États-Unis': c => { for (let i = 0; i < 8; i++) R(c, 0, i * 2, W, 2, i % 2 ? '#f8f8f8' : '#d8202c'); R(c, 0, 0, 11, 8, '#1b2f6e'); for (const [x, y] of [[2, 2], [5.5, 2], [9, 2], [3.7, 4], [7.2, 4], [2, 6], [5.5, 6], [9, 6]]) R(c, x - .6, y - .6, 1.2, 1.2, '#f8f8f8'); },
  'Uruguay': c => { for (let i = 0; i < 8; i++) R(c, 0, i * 2, W, 2, i % 2 ? '#4a90d8' : '#f8f8f8'); R(c, 0, 0, 9, 8, '#f8f8f8'); D(c, 4.5, 4, 2.6, '#f2b82e'); },
  'Argentine': c => { R(c, 0, 0, W, H, '#7cc0ea'); R(c, 0, 5.4, W, 5.2, '#f8f8f8'); D(c, 12, 8, 2, '#f2b82e'); },
  'Grèce': c => { for (let i = 0; i < 8; i++) R(c, 0, i * 2, W, 2, i % 2 ? '#f8f8f8' : '#1b6fc0'); R(c, 0, 0, 10, 10, '#1b6fc0'); R(c, 4, 0, 2, 10, '#f8f8f8'); R(c, 0, 4, 10, 2, '#f8f8f8'); },
  'Japon': c => { R(c, 0, 0, W, H, '#f8f8f8'); D(c, 12, 8, 4.6, '#c81430'); },
  'Corée du Sud': c => { R(c, 0, 0, W, H, '#f8f8f8'); D(c, 12, 8, 4, '#c81430'); c.fillStyle = '#1b4f9c'; c.beginPath(); c.arc(12, 8, 4, .3, Math.PI + .3); c.fill(); D(c, 10, 7.4, 2, '#c81430'); D(c, 14, 8.6, 2, '#1b4f9c'); for (const [x, y] of [[4, 3], [20, 3], [4, 13], [20, 13]]) R(c, x - 1.6, y - 1.2, 3.2, 2.4, '#26222e'); },
  'Tchéquie': c => { R(c, 0, 0, W, 8, '#f8f8f8'); R(c, 0, 8, W, 8, '#d8202c'); P(c, 'M0 0 L11 8 L0 16 Z', '#1b4f9c'); },
  'Espagne': c => { R(c, 0, 0, W, H, '#c81430'); R(c, 0, 4, W, 8, '#f8c82e'); R(c, 5, 6, 3, 4, '#a8202f'); },
  'Mexique': c => { R(c, 0, 0, 8, H, '#14703a'); R(c, 8, 0, 8, H, '#f8f8f8'); R(c, 16, 0, 8, H, '#d8202c'); D(c, 12, 8, 2.2, '#8a5a2a'); },
  'Égypte': c => { R(c, 0, 0, W, 6, '#d8202c'); R(c, 0, 5.4, W, 5.4, '#f8f8f8'); R(c, 0, 10.6, W, 6, '#15131a'); D(c, 12, 8, 1.8, '#d8a62e'); },
  'Croatie': c => { R(c, 0, 0, W, 6, '#d8202c'); R(c, 0, 5.4, W, 5.4, '#f8f8f8'); R(c, 0, 10.6, W, 6, '#1b4f9c'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R(c, 9 + i * 2, 5 + j * 2, 2, 2, (i + j) % 2 ? '#f8f8f8' : '#d8202c'); },
  'Serbie': c => { R(c, 0, 0, W, 6, '#d8202c'); R(c, 0, 5.4, W, 5.4, '#1b4f9c'); R(c, 0, 10.6, W, 6, '#f8f8f8'); R(c, 6, 5, 4, 5, '#d8202c'); R(c, 7, 6, 2, 2, '#f8f8f8'); },
};
export function drawFlag(c: Ctx, nat: string) {
  if (SPECIAL[nat]) { c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); SPECIAL[nat](c); c.restore(); }
  else { const f = (NATIONS as any)[nat] || { t: 'h', c: ['#888888'] }, n = f.c.length; f.c.forEach((k: string, i: number) => f.t === 'v' ? R(c, Math.round(i * W / n), 0, Math.ceil(W / n), H, k) : R(c, 0, Math.round(i * H / n), W, Math.ceil(H / n), k)); }
  R(c, 0, 0, W, 1.4, 'rgba(255,255,255,.3)'); R(c, 0, H - 1.6, W, 1.6, 'rgba(0,0,0,.22)');
}
export const FLAG_W = W, FLAG_H = H;
