// Écran de match : barre latérale de calcul, entraîneurs et consignes, terrain, mouvements et main de cartes.
import Phaser from 'phaser';
import {
  STAFF_SLOTS, stageOf, seasonLength, campaignUnlocks, coachUnlocks, itemsAllowed, RULES, STAFF, ITEMS, MOVES, MOVE_KEYS, moveBase, movePrec, PLAYERS, CLUBS, newMatch, evaluate, playAction, changeCards, useItem,
  settle, makeOffer, wallNow, winMargin,
} from '../game/logic.js';
import { Pitch, PITCH_W, PITCH_H } from '../art/pitch';
import { S } from '../game/state';
import { loadProfile, saveProfile } from '../game/profile';
import { saveRun, clearRun } from '../game/save';
import { W, H, C, hex, num, shade, txt, big, panel, notchG, tag, fit, Button, modal, floatText, fmt, nb, pr } from '../ui/theme';
import { setupCamera } from '../ui/screen';
import { backdrop, burst, crt } from '../ui/backdrop';
import { CardView, shortName, cardTip } from '../ui/Card';
import { tip, wasLongPress } from '../ui/Tooltip';
import { moveIcon, staffIcon, itemIcon, moveTip, staffTip, itemTip, cutoutTex, STAFF_TIER_COLOR } from '../ui/icons';
import { formula } from '../ui/tiles';
import { soundButton } from '../ui/soundui';
import { sound } from '../audio';

const SB_X = 16, SB_W = 280, IN = SB_X + 14; // barre latérale
const RX = 312;                       // début de la zone droite
const HAND_CX = 780, HAND_Y = 546;    // centre de la main
const DECK_X = 1238, DECK_Y = 682;
const player = (id: string) => (PLAYERS as any)[id];

export class MatchScene extends Phaser.Scene {
  views: CardView[] = [];
  sel: string[] = [];
  busy = false;
  ui: Record<string, any> = {};
  pitch!: Pitch;
  pitchTex!: Phaser.Textures.CanvasTexture;
  lastSyn: string[] = [];

  constructor() { super('match'); }

  create() {
    const G = S.G;
    setupCamera(this);
    const M = S.M = newMatch(G);
    this.views = []; this.sel = []; this.busy = false; this.ui = {}; this.lastSyn = [];
    backdrop(this, M.rule ? 'boss' : 'match'); sound.music(M.rule ? 'boss' : 'match');
    this.cameras.main.fadeIn(250, 11, 13, 26);
    this.buildSidebar(); this.buildTop(); this.buildPitch(); this.buildMoves(); this.buildButtons();
    this.syncHand(true);
    this.refresh();
    crt(this);
    this.intro();
  }

  // ---------- construction ----------
  buildSidebar() {
    const M = S.M, s = stageOf(S.G), u = this.ui, kit = M.kit === '#f4f4f4' ? 0xe8e4f0 : num(M.kit), mid = SB_X + SB_W / 2;
    // affiche
    panel(this, SB_X, 16, SB_W, 80, M.rule ? shade(C.red, -0.45) : C.panel, M.rule ? C.red : C.panel2);
    notchG(this.add.graphics(), IN, 28, 12, 56, 4, C.edge).fillStyle(kit, 1).fillRect(IN + 2, 30, 8, 52);
    fit(txt(this, IN + 22, 23, `${s.comp} · ${s.label}`.toUpperCase(), 13, M.rule ? C.cream2 : C.muted), SB_W - 50);
    fit(big(this, IN + 22, 37, M.opp, 19, C.cream), SB_W - 52);
    if (M.rule) fit(txt(this, IN + 22, 69, ((RULES as any)[M.rule].club ? 'Boss · ' : 'Règle : ') + (RULES as any)[M.rule].name, 14, C.gold), SB_W - 50);
    else txt(this, IN + 22, 69, `Match ${S.G.stage + 1} sur ${seasonLength(S.G)}`, 14, C.muted);
    // mur
    panel(this, SB_X, 108, SB_W, 88); tag(this, IN, 115, 'Mur du gardien');
    u.wall = big(this, SB_X + SB_W - 14, 110, '0', 24, C.gold).setOrigin(1, 0);
    u.bar = this.add.graphics(); u.wall2 = txt(this, mid, 176, '', 13, C.muted).setOrigin(0.5, 0);
    // score
    panel(this, SB_X, 208, SB_W, 92);
    fit(txt(this, SB_X + 74, 217, 'OLYMPIQUE', 13, C.sky).setOrigin(0.5, 0), 116); fit(txt(this, SB_X + SB_W - 74, 217, M.opp.toUpperCase(), 13, C.red).setOrigin(0.5, 0), 116);
    u.gUs = big(this, SB_X + 74, 253, '0', 32, C.cream).setOrigin(0.5); u.gOpp = big(this, SB_X + SB_W - 74, 253, '0', 32, C.cream).setOrigin(0.5);
    big(this, mid, 251, '–', 22, C.muted).setOrigin(0.5);
    u.need = txt(this, mid, 277, '', 14, C.gold).setOrigin(0.5, 0);
    // calcul
    panel(this, SB_X, 312, SB_W, 208); tag(this, IN, 319, 'Action');
    u.move = txt(this, mid, 344, '', 17, C.sky).setOrigin(0.5, 0);
    const g = this.add.graphics();
    ([[IN - 2, C.sky], [SB_X + SB_W - 128, C.red]] as const).forEach(([x, c]) => { notchG(g, x, 372, 116, 54, 8, C.edge); notchG(g, x + 3, 375, 110, 48, 6, shade(c, -0.3)); notchG(g, x + 3, 375, 110, 42, 6, c); g.fillStyle(0xffffff, 0.25).fillRect(x + 9, 377, 98, 3); });
    const st = { stroke: hex(C.edge), strokeThickness: 6 };
    u.chips = big(this, SB_X + 70, 397, '0', 21, C.cream, st).setOrigin(0.5); big(this, mid, 397, '×', 18, C.cream).setOrigin(0.5); u.mult = big(this, SB_X + SB_W - 70, 397, '0', 21, C.cream, st).setOrigin(0.5);
    txt(this, SB_X + 70, 428, 'base + force', 13, C.muted).setOrigin(0.5, 0); txt(this, SB_X + SB_W - 70, 428, 'précision', 13, C.muted).setOrigin(0.5, 0);
    notchG(g, SB_X + 12, 450, SB_W - 24, 42, 8, C.edge);
    u.danger = big(this, mid, 470, '0', 23, C.gold, st).setOrigin(0.5);
    u.verdict = txt(this, mid, 494, '', 14, C.muted).setOrigin(0.5, 0);
    // possessions, changements, budget
    panel(this, SB_X, 532, SB_W, 78);
    txt(this, IN, 540, 'POSSESSIONS', 13, C.muted); u.poss = this.add.graphics();
    txt(this, SB_X + SB_W - 14, 540, 'CHANGEMENTS', 13, C.muted).setOrigin(1, 0); u.chg = big(this, SB_X + SB_W - 14, 558, '0', 23, C.red).setOrigin(1, 0);
    panel(this, SB_X, 622, SB_W, 82);
    txt(this, IN, 630, 'BUDGET', 13, C.muted); u.budget = big(this, IN, 650, fmt(S.G.budget), 20, C.green);
    u.syn = txt(this, SB_X + SB_W - 14, 630, '', 15, C.gold).setOrigin(1, 0);
    const zone = (y: number, h: number) => this.add.rectangle(SB_X, y, SB_W, h, 0, 0).setOrigin(0);
    if (M.rule) tip(zone(16, 80), () => ({ title: (RULES as any)[M.rule].name, sub: 'Règle de ce match', lines: [(RULES as any)[M.rule].desc], accent: C.red }));
    tip(zone(108, 88), () => ({ title: 'Mur du gardien', lines: ['Danger à atteindre pour marquer 1 but.', 'Un tir arrêté use le mur pour le suivant.', '10 fois le mur entier : 1 but de plus. 100 fois : encore 1.'] }));
    tip(zone(312, 208), () => ({ title: 'Calcul du danger', lines: ['(base de la combinaison + force des joueurs qui comptent) × précision.', 'Les entraîneurs et les stars ajoutent de la précision ou la multiplient.', ...this.lastSyn], accent: C.sky }));
    tip(zone(622, 82), () => ({ title: 'Bonus de l\'action', lines: this.lastSyn.length ? this.lastSyn : ['Aucun bonus'], accent: C.gold }));
    soundButton(this, SB_X + SB_W - 34, 674);
  }

  buildTop() {
    const G = S.G;
    for (let i = 0; i < STAFF_SLOTS; i++) {
      const x = RX + i * 120, k = G.staff[i];
      if (!k) { this.slot(x, 16, 112, 96, 'Entraîneur\nplace libre'); continue; }
      const st = (STAFF as any)[k];
      (this.ui.staffX ||= {})[k] = x + 56;
      panel(this, x, 16, 112, 96, shade(STAFF_TIER_COLOR[st.tier], -0.7), STAFF_TIER_COLOR[st.tier]);
      staffIcon(this, x + 56, 53, k, 62);
      fit(txt(this, x + 56, 88, st.name, 14, C.cream).setOrigin(0.5, 0), 102);
      tip(this.add.rectangle(x, 16, 112, 96, 0, 0).setOrigin(0), () => { const t = staffTip(k); return k === 'domenech' ? { ...t, lines: [...t.lines, `Dans ce match : ${S.M.astro}`] } : t; });
    }
    this.ui.items = this.add.container(0, 0);
    this.drawItems();
  }
  /** Emplacement vide, discret. */
  slot(x: number, y: number, w: number, h: number, s: string, box?: Phaser.GameObjects.Container) {
    const g = notchG(this.add.graphics(), x, y, w, h, 8, 0x0e1128, 0.88); g.lineStyle(2, C.panel2, 0.9).strokeRect(x + 5, y + 5, w - 10, h - 10);
    const t = txt(this, x + w / 2, y + h / 2, s, 13, C.muted, { align: 'center' }).setOrigin(0.5).setAlpha(0.75);
    box?.add([g, t]);
  }

  drawItems() {
    const G = S.G, box = this.ui.items as Phaser.GameObjects.Container;
    box.removeAll(true);
    for (let i = 0; i < 3; i++) {
      const x = 922 + i * 114, k = G.items[i];
      if (!k) { this.slot(x, 16, 104, 96, 'Consigne\nlibre', box); continue; }
      const hit = this.add.rectangle(x, 16, 104, 96, 0, 0).setOrigin(0).setInteractive({ useHandCursor: true });
      box.add([panel(this, x, 16, 104, 96, shade(C.sky, -0.65), C.sky), itemIcon(this, x + 52, 53, k, 58), fit(txt(this, x + 52, 88, (ITEMS as any)[k].name, 14, C.cream).setOrigin(0.5, 0), 94), hit]);
      tip(hit, () => itemTip(k, true));
      hit.on('pointerup', () => { if (!wasLongPress(hit)) this.useItem(k, x + 52); });
    }
  }

  buildPitch() {
    panel(this, RX, 124, 482, 272, C.edge);
    if (this.textures.exists('pitch')) this.textures.remove('pitch');
    this.pitchTex = this.textures.createCanvas('pitch', PITCH_W, PITCH_H)!;
    this.pitchTex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.pitch = new Pitch(S.G.squad, S.M.kit); this.pitch.onHit = (kind, k) => sound.play(kind, k);
    this.add.image(RX + 1, 124, 'pitch').setOrigin(0).setDisplaySize(480, 272);
  }

  buildMoves() {
    const G = S.G;
    panel(this, 806, 124, 458, 272); tag(this, 820, 130, 'Combinaisons');
    txt(this, 1250, 132, 'base × précision', 13, C.muted).setOrigin(1, 0);
    this.ui.moveRows = [...MOVE_KEYS].reverse().map((k: string, i: number) => {
      const mv = (MOVES as any)[k], lv = G.levels[k] || 0, y = 154 + i * 24, g = this.add.graphics();
      moveIcon(this, 832, y + 11, k, 20);
      const name = fit(txt(this, 848, y + 2, mv.name, 16, C.cream), 160);
      const lvT = txt(this, 1030, y + 3, lv ? `niv. ${lv + 1}` : '', 14, C.gold).setOrigin(0.5, 0);
      const f = formula(this, 0, y + 11, moveBase(k, lv), movePrec(k, lv), 14); f.x = 1244 - f.getData('w');
      tip(this.add.rectangle(818, y, 434, 22, 0, 0).setOrigin(0), () => moveTip(k, G.levels[k] || 0));
      return { k, y, g, name, lvT };
    });
  }

  buildButtons() {
    this.ui.btnChange = new Button(this, 640, 684, 230, 46, 'Changement', C.red, () => this.change(), 20);
    this.ui.btnPlay = new Button(this, 936, 684, 260, 46, 'Jouer l\'action', C.sky, () => this.play(), 20);
    const g = this.add.graphics();
    for (let i = 3; i >= 0; i--) { const x = DECK_X - 21 + i * 2, y = DECK_Y - 30 - i * 2; notchG(g, x - 2, y - 2, 46, 64, 6, C.edge); notchG(g, x, y, 42, 60, 5, i ? shade(C.red, -0.35) : C.red); }
    g.fillStyle(C.cream, 0.85).fillRect(DECK_X - 17, DECK_Y - 26, 34, 2).fillRect(DECK_X - 17, DECK_Y + 24, 34, 2).fillRect(DECK_X - 17, DECK_Y - 26, 2, 52).fillRect(DECK_X + 15, DECK_Y - 26, 2, 52);
    this.ui.deckN = big(this, DECK_X, DECK_Y - 1, '', 18, C.cream).setOrigin(0.5);
    this.ui.deck = txt(this, 1264, 406, '', 13, C.cream2, { stroke: hex(C.edge), strokeThickness: 4 }).setOrigin(1, 0);
    this.ui.out = txt(this, RX, 406, '', 13, C.cream2, { stroke: hex(C.edge), strokeThickness: 4 }).setWordWrapWidth(700);
  }

  // ---------- main ----------
  syncHand(initial = false) {
    const M = S.M, keep: CardView[] = [];
    if (this.views.some(v => !M.hand.includes(v.id))) sound.play('jette');
    this.views.forEach(v => {
      if (M.hand.includes(v.id)) { keep.push(v); return; }
      v.sway = false; v.setSelected(false); v.disableInteractive();
      this.tweens.add({ targets: v, x: W + 120, y: 300, angle: 40, duration: 320, ease: 'Quad.in', onComplete: () => v.destroy() });
    });
    let delay = 0;
    M.hand.forEach((id: string) => {
      if (keep.some(v => v.id === id)) return;
      const nth = delay / 80, v = new CardView(this, DECK_X, DECK_Y, id);
      v.setScale(0.4).setDepth(10); v.sway = false;
      this.tweens.add({ targets: v, scale: 1, duration: 240, delay, ease: 'Back.out', onStart: () => { v.sway = true; sound.play('carte', nth); } });
      delay += 80;
      v.setInteractive({ useHandCursor: true });
      v.on('pointerover', (p: Phaser.Input.Pointer) => { v.hovered = true; if (!p.wasTouch) sound.play('survol'); }); v.on('pointerout', () => { v.hovered = false; });
      tip(v, () => cardTip(v.id));
      v.on('pointerup', () => { if (!wasLongPress(v)) this.toggle(v.id); });
      keep.push(v);
    });
    void initial;
    this.views = M.hand.map((id: string) => keep.find(v => v.id === id)!);
    const n = this.views.length, gap = Math.min(115, 808 / Math.max(n - 1, 1));
    this.views.forEach((v, i) => {
      const k = i - (n - 1) / 2;
      v.setHome(HAND_CX + k * gap, HAND_Y + k * k * 1.3, k * 0.02);
      v.setDepth(10 + i);
    });
  }

  toggle(id: string) {
    if (this.busy || !S.M.hand.includes(id)) return;
    const i = this.sel.indexOf(id);
    if (i >= 0) { this.sel.splice(i, 1); sound.play('repose'); } else if (this.sel.length < 5) { sound.play('choix', this.sel.length); this.sel.push(id); }
    else { sound.play('refus'); this.cameras.main.shake(80, 0.002); return; }
    this.views.forEach(v => v.setSelected(this.sel.includes(v.id)));
    this.refresh();
  }

  // ---------- affichage ----------
  refresh() {
    const G = S.G, M = S.M, u = this.ui;
    const ev: any = this.sel.length ? evaluate(this.sel, M, G) : null;
    // le mur tient compte des cartes choisies (pouvoirs, trios, consignes)
    const wall = ev ? ev.wall : wallNow(M, G), need = Math.max(1, wall - (M.wear || 0));
    fit(u.wall.setText(nb(need)), 150);
    fit(u.wall2.setText(`${M.wear ? `usé de ${nb(Math.min(M.wear, wall))} sur ${nb(wall)}` : 'mur entier'} · 2 buts à ${nb(Math.max(need, wall * 10))}`), SB_W - 20);
    const b = u.bar as Phaser.GameObjects.Graphics, n = 12, left = Math.ceil(need / wall * n), hit = ev ? Math.floor(Math.min(1, ev.danger / need) * left) : 0; b.clear();
    for (let i = 0; i < n; i++) { const x = IN + i * 21; b.fillStyle(C.edge, 1).fillRect(x - 1, 145, 21, 26); const on = i < left, c = on ? (i >= left - hit ? C.gold : 0xc96a48) : C.panel2; b.fillStyle(shade(c, -0.3), 1).fillRect(x + 1, 147, 18, 22); b.fillStyle(c, on ? 1 : 0.4).fillRect(x + 1, 147, i % 2 ? 18 : 11, 9).fillRect(x + 1, 158, i % 2 ? 9 : 18, 9); }
    u.gUs.setText(String(M.goals)); u.gOpp.setText(String(M.oppGoals));
    const miss = Math.max(0, M.oppGoals + winMargin(M) - M.goals);
    u.need.setText(miss ? `encore ${miss} but${miss > 1 ? 's' : ''} pour gagner` : 'match gagné');
    const pg = u.poss as Phaser.GameObjects.Graphics, tot = Math.max(M.possStart, M.poss), step = Math.min(23, 150 / tot); pg.clear();
    for (let i = 0; i < tot; i++) { const x = IN + 8 + i * step, on = i < M.poss; pg.fillStyle(C.edge, 1).fillCircle(x, 583, 10); pg.fillStyle(on ? C.cream : C.panel2, 1).fillCircle(x, 583, 8); if (on) pg.fillStyle(C.edge, 1).fillRect(x - 2, 581, 4, 4).fillRect(x - 7, 579, 2, 3).fillRect(x + 5, 579, 2, 3).fillRect(x - 1, 589, 3, 2); }
    u.chg.setText(String(M.changes)); u.budget.setText(fmt(G.budget));
    u.deckN.setText(String(M.deck.length)); u.deck.setText(`Pioche ${M.deck.length} · Défausse ${M.discard.length}`);
    u.out.setText(M.out.length ? `Hors du match : ${M.out.map((id: string) => shortName(player(id))).join(', ')}` : '');
    this.hints(ev);
    this.showCalc(ev);
    sound.stadium(true, miss ? Math.min(1, 1 - (M.poss - 1) / Math.max(1, M.possStart - 1)) : 0.6); // la foule monte quand les possessions fondent
    u.moveRows.forEach((r: any) => {
      const on = !!ev && r.k === ev.move;
      r.g.clear(); notchG(r.g, 818, r.y, 434, 22, 4, on ? 0x2f7a48 : C.panel2, on ? 1 : 0.45); if (on) r.g.lineStyle(2, C.green, 1).strokeRect(820, r.y + 1, 430, 20);
      r.name.setColor(hex(on ? C.gold : C.cream));
    });
    u.btnPlay.setEnabled(this.sel.length > 0 && !this.busy).setLabel(this.sel.length ? `Jouer l'action (${this.sel.length})` : 'Jouer l\'action');
    u.btnChange.setEnabled(this.sel.length > 0 && M.changes > 0 && !this.busy).setLabel(`Changement (${M.changes})`);
  }

  showCalc(ev: any) {
    const u = this.ui, small = (t: any) => fit(t, 104);
    this.lastSyn = ev ? ev.syn : [];
    if (!ev) { fit(u.move.setText('Choisis 1 à 5 joueurs').setColor(hex(C.muted)), SB_W - 28); u.chips.setText('0'); u.mult.setText('0'); u.danger.setText('0'); u.verdict.setText(''); u.syn.setText(''); return; }
    fit(u.move.setText((MOVES as any)[ev.move].name + (ev.lv ? ` niv. ${ev.lv + 1}` : '') + ` · ${ev.scoring.length} compte${ev.scoring.length > 1 ? 'nt' : ''}`).setColor(hex(C.sky)), SB_W - 28);
    // avant de jouer, on montre la combinaison seule : le reste se découvre au décompte
    small(u.chips.setText(nb(ev.base))); small(u.mult.setText(pr(movePrec(ev.move, ev.lv)))); fit(u.danger.setText('?'), 240);
    fit(u.verdict.setText(ev.blocked ? ev.blocked : `Il faut ${nb(ev.need)} pour marquer`).setColor(hex(C.muted)), SB_W - 28);
    u.syn.setText(ev.syn.length ? `${ev.syn.length} bonus` : '');
  }

  /** Les joueurs de la main du même pays qu'un joueur choisi s'allument ; ceux qui ne comptent pas pâlissent. */
  hints(ev: any) {
    const nats = new Set(this.sel.map(id => player(id).nat));
    this.views.forEach(v => {
      const picked = this.sel.includes(v.id);
      v.setHint(!picked && nats.has(v.p.nat));
      v.setAlpha(picked && ev && !ev.scoring.includes(v.id) ? 0.6 : 1);
    });
  }

  update(time: number, dt: number) {
    this.views.forEach(v => v.active && v.tick(time));
    this.pitch.update(dt); this.pitch.draw(this.pitchTex.getContext()); this.pitchTex.refresh();
  }

  // ---------- actions ----------
  intro() {
    const G = S.G, M = S.M, s = stageOf(G), boss = !!M.rule;
    this.busy = true; if (boss) sound.play('boss');
    const mh = boss ? 400 : 300, { layer, close } = modal(this, 640, mh, boss ? C.red : C.gold), top = (H - mh) / 2, cx = W / 2;
    const add = (o: any) => { layer.add(o); return o; };
    add(txt(this, cx, top + 26, `${s.comp} · ${s.label} · match ${G.stage + 1}/${seasonLength(G)}`.toUpperCase(), 14, C.muted).setOrigin(0.5));
    add(big(this, cx, top + 60, s.coach ? 'Club légendaire' : s.boss ? 'Match spécial' : 'Coup d\'envoi', 26, boss ? C.red : C.gold).setOrigin(0.5));
    add(fit(txt(this, cx, top + 100, `Olympique contre ${M.opp}`, 23).setOrigin(0.5), 600));
    const goal = M.oppGoals + winMargin(M);
    add(txt(this, cx, top + 134, `${M.opp} annonce ${M.oppGoals} but${M.oppGoals > 1 ? 's' : ''}. Marques-en ${goal} en ${M.poss} possessions.`, 17, C.cream2).setOrigin(0.5));
    add(txt(this, cx, top + 160, `Mur du gardien : ${nb(wallNow(M, G))}. 10 fois le mur : un but de plus.`, 17, C.cream2).setOrigin(0.5));
    if (M.ossature) add(txt(this, cx, top + 184, `Noyau ${M.ossature} (7 joueurs ou plus) : +1 possession`, 15, C.green).setOrigin(0.5));
    if (boss) {
      const r = (RULES as any)[M.rule], coach = s.coach && r.unlock;
      add(panel(this, cx - 280, top + 206, 560, 92, shade(C.red, -0.6), C.red));
      if (coach) add(staffIcon(this, cx - 230, top + 252, coach, 72));
      const x = coach ? cx - 182 : cx - 262, w = coach ? 446 : 526;
      add(fit(txt(this, x, top + 216, r.name, 20, C.gold), w)); add(txt(this, x, top + 243, r.desc, 16, C.cream, { wordWrap: { width: w } }).setLineSpacing(-3));
      if (coach && !loadProfile().coaches.includes(coach)) add(txt(this, cx + 270, top + 219, `à débloquer : ${(STAFF as any)[coach].name}`, 13, C.cream2).setOrigin(1, 0));
    }
    add(new Button(this, cx, top + mh - 48, 220, 50, 'Jouer', C.gold, () => { close(); sound.play('coupdenvoi'); this.busy = false; this.refresh(); if (M.over) this.endMatch(); }, 24));
  }

  useItem(k: string, x: number) {
    if (this.busy) return;
    if (!itemsAllowed(S.M)) { floatText(this, x, 130, 'Consignes interdites', C.red, 14); sound.play('refus'); return; }
    if (!useItem(k, S.M, S.G)) { floatText(this, x, 130, 'Impossible maintenant', C.red, 14); sound.play('refus'); this.cameras.main.shake(80, 0.003); return; }
    sound.play('consigne'); floatText(this, Math.min(x, 1150), 130, (ITEMS as any)[k].name, C.sky, 16);
    this.sel = this.sel.filter(id => S.M.hand.includes(id));
    this.drawItems(); this.syncHand(); this.refresh();
    if (S.M.over) { this.busy = true; this.time.delayedCall(400, () => this.endMatch()); }
  }

  change() {
    if (this.busy) return;
    if (changeCards(this.sel.slice(), S.M, S.G)) { this.sel = []; this.syncHand(); this.refresh(); }
  }

  play() {
    if (this.busy || !this.sel.length) return;
    const G = S.G, M = S.M, u = this.ui, ev: any = evaluate(this.sel, M, G), ids = this.sel.slice();
    this.busy = true; this.refresh();
    const view = (id: string) => this.views.find(v => v.id === id)!;
    const pop = (t: any, k: number) => { this.tweens.killTweensOf(t); t.setScale(1); this.tweens.add({ targets: t, scale: k, duration: 85, yoyo: true }); };
    // les joueurs qui ne comptent pas s'effacent, ceux qui comptent montent
    ev.ordered.forEach((id: string) => { const v = view(id); if (!ev.scoring.includes(id)) this.tweens.add({ targets: v, alpha: 0.35, duration: 200 }); });
    // décompte étape par étape, de plus en plus vite quand il y en a beaucoup
    const steps = ev.steps, gap = Math.max(55, Math.min(300, 3500 / steps.length));
    let t = 0, si = 0;
    const show = (st: any) => { small(u.chips.setText(nb(st.chips))); small(u.mult.setText(pr(st.prec))); };
    const small = (o: any) => fit(o, 104);
    steps.forEach((st: any, i: number) => {
      this.time.delayedCall(t, () => {
        show(st);
        if (st.src === 'move') { sound.play('precision'); pop(u.chips, 1.2); pop(u.mult, 1.2); floatText(this, SB_X + SB_W / 2, 336, st.label, C.sky, 20); return; }
        const isX = /précision x/.test(st.label), isPrec = /précision/.test(st.label);
        if (st.id) {
          const v = view(st.id);
          if (v) {
            if (!st.power && !st.k && !st.star && st.src === 'card') { sound.play('force', Math.min(7, si++)); this.tweens.killTweensOf(v); v.setScale(1); this.tweens.add({ targets: v, scale: 1.14, duration: 90, yoyo: true }); }
            const col = isX ? C.red : isPrec ? C.orange : C.sky, txtL = st.power ? '★ ' + st.label : st.label;
            floatText(this, Phaser.Math.Clamp(v.x, 380, 1180), v.y - 112 - (st.src === 'card' && !st.power && !st.star ? 0 : 30), txtL, col, isX ? 22 : 18);
            if (st.power || st.star) {
              sound.play('star');
              const halo = this.add.image(v.x, v.y, 'lueur').setTint(C.gold).setDisplaySize(330, 400).setDepth(v.depth - 1).setBlendMode(Phaser.BlendModes.ADD);
              this.tweens.add({ targets: halo, alpha: 0, scale: halo.scale * 1.4, duration: 460, onComplete: () => halo.destroy() });
            }
          }
        }
        if (st.k && u.staffX?.[st.k] !== undefined) {
          // l'entraîneur qui agit se soulève en haut de l'écran
          const x = u.staffX[st.k]; floatText(this, x, 122, st.label, isX ? C.red : C.orange, isX ? 20 : 16); sound.play('bonus', i % 6);
          const flash = this.add.rectangle(x, 64, 112, 96, C.gold, 0.35).setDepth(5).setBlendMode(Phaser.BlendModes.ADD); this.tweens.add({ targets: flash, alpha: 0, duration: 300, onComplete: () => flash.destroy() });
        } else if (st.src === 'item' || st.src === 'rule') { floatText(this, RX + 240, 180 + (i % 4) * 30, st.label, st.src === 'rule' ? C.red : C.gold, 15); sound.play(st.src === 'rule' ? 'refus' : 'bonus', i % 6); }
        if (isX) pop(u.mult, 1.35); else if (isPrec) pop(u.mult, 1.2); else pop(u.chips, 1.2);
      });
      t += st.src === 'move' ? 500 : gap;
    });
    // danger final
    this.time.delayedCall(t + 100, () => {
      sound.play('precision'); this.time.delayedCall(90, () => sound.play('danger', ev.goals ? 1 : 0));
      const counter = { v: 0 }, hot = ev.goals > 0;
      this.tweens.add({ targets: counter, v: ev.danger, duration: 600, ease: 'Cubic.out', onUpdate: () => fit(u.danger.setText(nb(counter.v)), 240),
        onComplete: () => {
          pop(u.danger, 1.35); this.cameras.main.shake(140, Math.min(0.014, 0.002 + Math.log10(1 + ev.danger) / 600));
          fit(u.verdict.setText(ev.blocked ? ev.blocked : ev.goals > 1 ? `${ev.goals} BUTS !` : ev.goals ? 'BUT !' : `Arrêté, il fallait ${nb(ev.need)}`).setColor(hex(ev.goals ? C.green : C.muted)), SB_W - 28);
          if (hot) burst(this, SB_X + SB_W / 2, 470, [C.gold, C.red, C.orange], 26 * ev.goals);
        } });
    });
    t += 900;
    // action sur le terrain puis résultat
    this.time.delayedCall(t, () => { this.views.forEach(v => v.setAlpha(1)); const res: any = playAction(ids, M, G); this.pitch.play(ev.ordered, res.scored, () => this.result(res)); });
  }

  /** Bannière de but : le buteur traverse l'écran sur les couleurs de son club. */
  goalBanner(id: string, label: string, line: string) {
    const p = player(id), [a, b] = (CLUBS as any)[p.club] || ['#3f8fe8', '#fff4d6'], main = num(a), alt = num(b), cy = 292;
    const box = this.add.container(-W, 0).setDepth(650), g = this.add.graphics();
    const band = (y: number, h: number, c: number) => g.fillStyle(c, 1).fillPoints([{ x: -60, y: y + 26 }, { x: W + 60, y: y - 26 }, { x: W + 60, y: y + h - 26 }, { x: -60, y: y + h + 26 }].map(q => new Phaser.Math.Vector2(q.x, q.y)), true);
    band(cy - 98, 196, C.edge); band(cy - 90, 180, alt); band(cy - 78, 156, main); band(cy - 78, 20, shade(main, 0.25)); band(cy + 50, 28, shade(main, -0.3));
    const im = this.add.image(330, cy + 84, cutoutTex(this, id)).setOrigin(0.5, 1).setDisplaySize(268, 300);
    const t = big(this, 800, cy - 34, label, 62, C.gold, { stroke: hex(C.edge), strokeThickness: 14 }).setOrigin(0.5).setAngle(-2.3);
    const n = txt(this, 800, cy + 36, line, 27, C.cream, { stroke: hex(C.edge), strokeThickness: 8 }).setOrigin(0.5).setAngle(-2.3); fit(n, 640);
    box.add([g, im, t, n]);
    this.tweens.add({ targets: box, x: 0, duration: 260, ease: 'Cubic.out' });
    this.tweens.add({ targets: im, y: im.y - 16, duration: 170, yoyo: true, repeat: 3, delay: 240 });
    this.tweens.add({ targets: t, scale: { from: 0.4, to: 1 }, duration: 320, delay: 160, ease: 'Back.out' });
    this.tweens.add({ targets: box, x: W * 1.1, duration: 260, delay: 1500, ease: 'Cubic.in', onComplete: () => box.destroy() });
    this.time.delayedCall(220, () => burst(this, 800, cy, [main, alt, C.gold, 0xffffff], 130));
  }

  result(res: any) {
    const M = S.M, cx = RX + 241, cy = 250, scored = res.scored > 0;
    this.sel = [];
    if (scored) {
      const nm = shortName(player(res.scorer)), lines = [`${nm} ne tremble pas !`, `Quelle frappe de ${nm} !`, `${nm} exulte !`, `${nm} fait lever le stade !`];
      sound.play('but', res.scored); sound.cheer('but', res.scored > 1 ? 1.15 : 1); this.cameras.main.shake(300, 0.011);
      this.goalBanner(res.scorer, res.scored > 4 ? 'MANITA !' : res.scored === 4 ? 'QUADRUPLÉ !' : res.scored === 3 ? 'TRIPLÉ !' : res.scored === 2 ? 'DOUBLÉ !' : 'BUT !', res.scored > 1 ? `Le stade explose pour ${nm} !` : lines[Math.floor(Math.random() * lines.length)]);
      this.tweens.add({ targets: this.ui.gUs, scale: 1.8, duration: 150, yoyo: true, ease: 'Back.out' });
    } else {
      this.cameras.main.shake(100, 0.003);
      if (res.cancelled) { sound.play('annule'); sound.cheer('sifflets'); } else sound.cheer('rate');
      const t = big(this, cx, cy, res.cancelled ? 'BUT ANNULÉ' : 'ARRÊT !', 38, C.cream, { stroke: hex(C.edge), strokeThickness: 12 }).setOrigin(0.5).setDepth(300).setScale(0.2);
      this.tweens.add({ targets: t, scale: 1, duration: 260, ease: 'Back.out' });
      this.tweens.add({ targets: t, alpha: 0, delay: 1000, duration: 200, onComplete: () => t.destroy() });
    }
    if (res.sentOff) sound.play('coupdenvoi');
    if (res.sentOff) floatText(this, cx, cy + 96, `${shortName(player(res.sentOff))} exclu`, C.red, 18);
    if (res.money) floatText(this, cx, cy - 90, `+${res.money} M€`, C.green, 20);
    if (res.blocked) floatText(this, cx, cy + 66, res.blocked, C.red, 15);
    if (res.extra) this.time.delayedCall(500, () => floatText(this, cx, cy - 110, res.extra, C.gold, 16));
    this.time.delayedCall(scored ? 1850 : 1200, () => {
      this.pitch.reset(); this.views.forEach(v => v.setSelected(false));
      this.syncHand(); this.busy = !!M.over; this.refresh();
      if (M.over) this.time.delayedCall(500, () => this.endMatch());
    });
  }

  endMatch() {
    const G = S.G, M = S.M, cx = W / 2;
    this.busy = true;
    const r = settle(M, G), won = M.over === 'win', last = G.stage === seasonLength(G) - 1;
    G.history.push({ stage: G.stage, opp: M.opp, us: M.goals, them: M.oppGoals, won });
    // progression permanente
    const prof = loadProfile();
    let unlocked: string[] = [];
    if (!won || last) prof.runs++;
    if (won && last) { unlocked = campaignUnlocks(G, prof.unlocked); prof.unlocked.push(...unlocked); prof.won[G.campaign] = (prof.won[G.campaign] || 0) + 1; }
    const coaches: string[] = coachUnlocks(G, M, prof, won && last);
    saveProfile(prof);
    // la suite est prête et sauvegardée tout de suite : quitter ici ne perd rien
    if (won && !last) { G.stage++; G.rerolls = 0; makeOffer(G); saveRun(G, 'mercato'); } else clearRun();

    sound.play('fin'); if (!won) sound.cheer('sifflets');
    this.time.delayedCall(1450, () => { sound.play(!won ? 'defaite' : last ? 'titre' : 'victoire'); if (won) sound.cheer('but', 0.7); });
    if (unlocked.length || coaches.length) this.time.delayedCall(last ? 6200 : 4000, () => sound.play('debloque'));
    const rows: [string, string][] = won && !last
      ? [['Prime de match', '+' + fmt(r.prime)], ['Écart de buts', '+' + fmt(r.diff)], ['Billetterie (possessions restantes)', '+' + fmt(r.ticket)], ...(r.comm ? [['Guy Roux, le gestionnaire', '+' + fmt(r.comm)] as [string, string]] : []), ['Masse salariale', '-' + fmt(r.wage)], ['Budget', fmt(G.budget)]]
      : this.summary();
    const extra = (unlocked.length ? 150 : 0) + (coaches.length ? 104 : 0), mh = 188 + rows.length * 30 + extra + 40, top = (H - mh) / 2;
    const { layer, close } = modal(this, 600, mh, won ? C.gold : C.red), add = (o: any) => { layer.add(o); return o; };
    add(big(this, cx, top + 44, !won ? 'Éliminé' : last ? 'Campagne gagnée !' : 'Victoire !', 34, won ? C.gold : C.red).setOrigin(0.5));
    add(fit(big(this, cx, top + 94, `Olympique ${M.goals} – ${M.oppGoals} ${M.opp}`, 19, C.cream).setOrigin(0.5), 550));
    let y = top + 126;
    const g = add(this.add.graphics());
    rows.forEach(([a, b], i) => {
      const end = i === rows.length - 1; notchG(g, cx - 260, y + i * 30, 520, 27, 5, end ? shade(C.gold, -0.6) : C.panel2, end ? 1 : i % 2 ? 0.35 : 0.6);
      add(txt(this, cx - 248, y + 3 + i * 30, a, 16, C.cream2)); add(txt(this, cx + 248, y + 3 + i * 30, b, 17, end ? C.gold : b[0] === '-' ? C.red : b[0] === '+' ? C.green : C.cream).setOrigin(1, 0));
    });
    y += rows.length * 30 + 14;
    if (unlocked.length) {
      add(txt(this, cx, y, 'Entrent dans ta collection', 16, C.gold).setOrigin(0.5, 0));
      unlocked.forEach((id, i) => { const v = new CardView(this, cx + (i - (unlocked.length - 1) / 2) * 100, y + 84, id); v.setScale(0.62); v.sway = false; add(v); });
      y += 150;
    }
    if (coaches.length) {
      add(txt(this, cx, y, coaches.length > 1 ? 'Entraîneurs débloqués !' : 'Entraîneur débloqué !', 16, C.gold).setOrigin(0.5, 0));
      coaches.forEach((k, i) => { const x = cx + (i - (coaches.length - 1) / 2) * 190; add(staffIcon(this, x - 55, y + 60, k, 64)); add(txt(this, x - 15, y + 60, (STAFF as any)[k].name, 16, C.cream, { wordWrap: { width: 115 } }).setOrigin(0, 0.5).setLineSpacing(-4)); });
    }
    const go = (scene: string) => { close(); this.cameras.main.fadeOut(250, 11, 13, 26); this.time.delayedCall(260, () => this.scene.start(scene)); };
    add(new Button(this, cx, top + mh - 42, 300, 50, won && !last ? 'Aller au mercato' : 'Nouvelle saison', C.gold, () => go(won && !last ? 'mercato' : 'title'), 23));
    if (won) burst(this, cx, top + 30, undefined, 150);
  }

  summary(): [string, string][] {
    const G = S.G, top = Object.entries(G.goals as Record<string, number>).sort((a, b) => b[1] - a[1])[0];
    return [
      ['Matchs gagnés', `${G.history.filter((h: any) => h.won).length} / ${seasonLength(G)}`],
      ['Meilleur buteur', top ? `${player(top[0]).name} (${top[1]})` : 'personne'],
      ['Plus gros danger', nb(G.best || 0)],
      ['Budget final', fmt(G.budget)],
    ];
  }
}
