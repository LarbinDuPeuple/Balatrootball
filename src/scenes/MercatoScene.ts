// Mercato entre deux matchs : boutique, boosters, mouvements et effectif.
import Phaser from 'phaser';
import {
  stageOf, seasonLength, RULES, STAFF, STAFF_SLOTS, MOVES, PLAYERS, PACKS, MAX_SQUAD, MIN_SQUAD, money, packContent, sellStaffValue, sellStaff, sellPlayer, staffCost, hasStaff, makeOffer, rerollCost, sellValue,
  addMove, removeMove, movePrice, wageTotal, MOVE_SLOTS, shortName,
} from '../game/logic.js';
import { S } from '../game/state';
import { saveRun } from '../game/save';
import { W, C, shade, txt, big, panel, notchG, tag, fit, Button, modal, floatText, fmt, dec } from '../ui/theme';
import { setupCamera } from '../ui/screen';
import { backdrop, burst, crt } from '../ui/backdrop';
import { CardView, cardTip } from '../ui/Card';
import { tip, hideTip, wasLongPress } from '../ui/Tooltip';
import { moveIcon, staffIcon, itemIcon, moveTip, staffTip, itemTip, portraitTex, TIER_COLOR } from '../ui/icons';
import { soundButton } from '../ui/soundui';
import { sound } from '../audio';
import { Tile, formula, itemTile, moveTile, packArt, staffTile } from '../ui/tiles';

const SB_X = 16, SB_W = 280, IN = SB_X + 14, RX = 312;
const PACK_COL: Record<string, number> = { joueurs: C.red, entrainement: 0xe09a1c, consignes: 0x2f86dd };
const POS = ['GAR', 'DEF', 'MIL', 'ATT'];

export class MercatoScene extends Phaser.Scene {
  root!: Phaser.GameObjects.Container;
  constructor() { super('mercato'); }

  create() {
    setupCamera(this);
    backdrop(this, 'mercato'); sound.music('mercato'); sound.stadium(false);
    this.cameras.main.fadeIn(250, 11, 13, 26);
    this.root = this.add.container(0, 0);
    this.render();
    soundButton(this, SB_X + SB_W - 34, 48, 2);
    crt(this);
    // booster payé mais pas encore choisi (page rechargée) : on le rouvre
    if (S.G.pendingPack) this.openPack(S.G.pendingPack.kind, S.G.pendingPack.content);
  }

  buy(cost: number, fn: () => void, x: number, y: number) {
    const G = S.G;
    if (G.budget < cost) return;
    G.budget = money(G.budget - cost); fn(); sound.play('achat');
    this.render();
    floatText(this, x, y, '-' + fmt(cost), C.red, 20); burst(this, x, y, [C.gold, C.cream], 22);
  }

  render() {
    const G = S.G, s = stageOf(G), R = this.root;
    saveRun(G, 'mercato');
    this.tweens.killTweensOf(R.list); R.removeAll(true); hideTip(this);
    const add = <T extends Phaser.GameObjects.GameObject>(o: T) => { R.add(o); return o; };
    const mid = SB_X + SB_W / 2;
    // ----- barre latérale
    add(panel(this, SB_X, 16, SB_W, 66, C.gold, 0xfff0a8)); add(big(this, mid, 48, 'Mercato', 30, C.ink, { shadow: undefined }).setOrigin(0.5));
    add(panel(this, SB_X, 94, SB_W, 102));
    add(txt(this, IN, 101, 'BUDGET', 13, C.muted)); add(big(this, IN, 114, fmt(G.budget), 27, G.budget < 0 ? C.red : C.green));
    add(txt(this, IN, 166, `Salaires ${fmt(wageTotal(G))} par match`, 15, C.cream2)); add(txt(this, SB_X + SB_W - 14, 166, `${G.squad.length}/${MAX_SQUAD}`, 15, C.sky).setOrigin(1, 0));
    const boss = s.coach ? (RULES as any)[s.coach] : null;
    add(panel(this, SB_X, 208, SB_W, 132, s.boss ? shade(C.red, -0.6) : C.panel, s.boss ? C.red : C.panel2)); add(tag(this, IN, 215, 'Prochain match', s.boss ? C.red : C.panel2));
    add(txt(this, SB_X + SB_W - 14, 217, `${G.stage + 1}/${seasonLength(G)}`, 15, C.muted).setOrigin(1, 0));
    add(fit(txt(this, IN, 241, boss ? boss.club : `${s.comp} · ${s.label}`, 19, C.cream), SB_W - 28));
    add(txt(this, IN, 267, `Mur ${s.wall}`, 17, C.gold)); add(txt(this, SB_X + SB_W - 14, 267, `il annonce ${s.opp} but${s.opp > 1 ? 's' : ''}`, 15, C.cream2).setOrigin(1, 0));
    add(txt(this, IN, 292, boss ? `${boss.name} : ${boss.desc}` : s.boss ? 'Match spécial, avec une règle surprise' : 'Match sans règle spéciale', 14, s.boss ? C.gold : C.muted, { wordWrap: { width: SB_W - 28 } }).setLineSpacing(-3));
    add(panel(this, SB_X, 352, SB_W, 144)); add(tag(this, IN, 359, `Entraîneurs ${G.staff.length}/${STAFF_SLOTS}`));
    for (let i = 0; i < STAFF_SLOTS; i++) {
      const k = G.staff[i], x = SB_X + 38 + i * 51;
      if (!k) { add(notchG(this.add.graphics(), x - 22, 386, 44, 44, 5, C.edge, 0.6)); continue; }
      const im = add(staffIcon(this, x, 408, k, 46));
      tip(im, () => { const t = staffTip(k); return { ...t, lines: [...t.lines, 'Touche pour revendre'] }; });
      im.setInteractive({ useHandCursor: true }).on('pointerup', () => { if (!wasLongPress(im)) this.confirmStaff(k); });
    }
    add(txt(this, IN, 450, 'CONSIGNES', 13, C.muted));
    if (!G.items.length) add(txt(this, IN + 96, 449, 'aucune', 15, C.muted));
    G.items.forEach((k: string, i: number) => add(tip(itemIcon(this, SB_X + 134 + i * 48, 463, k, 42), () => itemTip(k))));
    const rc = rerollCost(G);
    add(new Button(this, mid, 531, SB_W - 6, 44, `Relancer (${fmt(rc)})`, C.green, () => { if (G.budget < rc) return; sound.play('relance'); G.budget = money(G.budget - rc); G.rerolls++; makeOffer(G, true); this.render(); }, 20)).setEnabled(G.budget >= rc);
    add(new Button(this, mid, 589, SB_W - 6, 44, 'Ton effectif', C.sky, () => this.squad(), 20));
    const next = add(new Button(this, mid, 656, SB_W - 6, 60, 'Prochain match', C.gold, () => {
      next.kill(); saveRun(G, 'match'); this.cameras.main.fadeOut(250, 11, 13, 26); this.time.delayedCall(260, () => this.scene.start('match'));
    }, 26));
    next.setEnabled(G.budget >= 0);
    if (G.budget < 0) add(txt(this, mid, 696, 'Budget négatif : vends un joueur', 14, C.red).setOrigin(0.5, 0));

    // ----- boutique : 2 entraîneurs + 2 mouvements
    add(panel(this, RX, 16, 952, 338)); add(tag(this, RX + 14, 23, 'Boutique'));
    const cx = (i: number) => RX + 124 + i * 235, cy = 172, tw = 196, th = 250, full = (n: boolean, s2: string) => n ? s2 : null;
    const noStaff = full(G.staff.length >= STAFF_SLOTS, '5 entraîneurs max'), noMove = full(G.moves.length >= MOVE_SLOTS, '6 mouvements max');
    const sold = (x: number, label: string) => { add(notchG(this.add.graphics(), x - tw / 2, cy - th / 2 + 8, tw, th, 9, C.edge, 0.45)); add(big(this, x, cy + 6, label, 24, C.green).setOrigin(0.5).setAngle(-8)); };
    G.offer.staff.forEach((k: string | null, i: number) => {
      const x = cx(i); if (!k) return sold(x, 'Signé !');
      const cost = staffCost(G, k); tip(add(staffTile(this, x, cy + 6, tw, th, k)), () => staffTip(k, false, cost));
      add(new Button(this, x, 326, 170, 36, noStaff || fmt(cost), C.gold, () => this.buy(cost, () => { G.staff.push(k); G.offer.staff[i] = null; }, x, 230), noStaff ? 15 : 20)).setEnabled(G.budget >= cost && !noStaff);
    });
    G.offer.moves.forEach((o: any, i: number) => {
      const x = cx(2 + i); if (!o) return sold(x, 'Acheté !');
      const cost = movePrice(o.k, o.lv); tip(add(moveTile(this, x, cy + 6, tw, th, o.k, o.lv)), () => moveTip(o.k, o.lv));
      add(new Button(this, x, 326, 170, 36, noMove || fmt(cost), C.gold, () => this.buy(cost, () => { addMove(G, o.k, o.lv); G.offer.moves[i] = null; }, x, 230), noMove ? 15 : 20)).setEnabled(G.budget >= cost && !noMove);
    });

    // ----- boosters
    add(panel(this, RX, 366, 952, 232)); add(tag(this, RX + 14, 373, 'Boosters'));
    Object.keys(PACKS).forEach((kind, i) => {
      const pk = (PACKS as any)[kind], x = RX + 88 + i * 316, y = 494, price = pk.price(G), used = G.offer.packs[kind];
      const why = used ? 'Ouvert' : kind === 'joueurs' && G.squad.length >= MAX_SQUAD ? 'Effectif plein' : kind === 'consignes' && G.items.length >= 3 ? '3 consignes max' : null;
      const pc = add(packArt(this, x, y, 122, 172, pk.name, PACK_COL[kind], used ? [] : this.packFace(kind, 1), used));
      if (!used) this.tweens.add({ targets: pc, y: y - 5, angle: { from: -1, to: 1.2 }, duration: 1100 + i * 140, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      add(txt(this, x + 76, y - 66, pk.desc, 16, used ? C.muted : C.cream2, { wordWrap: { width: 146 } }).setLineSpacing(-3));
      const open = () => { if (G.budget < price || why) return; sound.play('achat'); G.budget = money(G.budget - price); G.offer.packs[kind] = true; G.pendingPack = { kind, content: packContent(G, kind) }; this.render(); this.openPack(kind, G.pendingPack.content); };
      const b = add(new Button(this, x + 146, y + 56, 138, 42, why || fmt(price), C.gold, open, why ? 15 : 20)); b.setEnabled(!why && G.budget >= price);
      tip(pc, () => ({ title: 'Booster ' + pk.name, lines: [pk.desc, `Prix : ${fmt(price)}`, 'Un seul achat par mercato'], accent: PACK_COL[kind] }));
      if (b.enabled) pc.setInteractive({ useHandCursor: true }).on('pointerup', () => { if (!wasLongPress(pc)) open(); });
    });

    // ----- mes mouvements
    add(panel(this, RX, 610, 952, 94)); add(tag(this, RX + 14, 616, `Tes mouvements ${G.moves.length}/${MOVE_SLOTS}`));
    G.moves.forEach((k: string, i: number) => {
      const mv = (MOVES as any)[k], lv = G.levels[k] || 0, x = RX + 14 + i * 155, y = 641, col = TIER_COLOR[mv.tier];
      add(notchG(notchG(this.add.graphics(), x, y, 148, 56, 6, shade(col, -0.3)), x + 2, y + 2, 144, 52, 5, shade(col, -0.68)));
      add(moveIcon(this, x + 29, y + 28, k, 44)); add(txt(this, x + 55, y + 18, mv.name, 13, C.cream, { wordWrap: { width: 74 } }).setLineSpacing(-5).setOrigin(0, 0.5));
      const f = add(formula(this, x + 55, y + 43, mv.base + 10 * lv, mv.prec + 0.5 * lv, 14)); if (f.getData('w') > 84) f.setScale(84 / f.getData('w'));
      add(tip(this.add.rectangle(x, y, 122, 56, 0, 0).setOrigin(0), () => { const t = moveTip(k, lv); return { ...t, lines: [...t.lines, 'Bouton × : retirer ce mouvement'] }; }));
      if (G.moves.length > 1) add(new Button(this, x + 135, y + 13, 20, 18, '×', C.red, () => this.confirmMove(k), 15));
    });
  }

  /** Illustration d'une pochette. */
  packFace(kind: string, k: number): Phaser.GameObjects.GameObject[] {
    if (kind === 'joueurs') {
      const star = this.add.image(0, -16 * k, portraitTex(this, 'j', ['kylian-mbappe', 'zinedine-zidane', 'lionel-messi', 'erling-haaland', 'ronaldinho'][S.G.stage % 5])).setDisplaySize(78 * k, 87 * k).setTint(0x1a1030);
      return [notchG(this.add.graphics(), -42 * k, -62 * k, 84 * k, 93 * k, 6, C.gold), star, big(this, 0, -14 * k, '?', 34 * k, C.gold).setOrigin(0.5)];
    }
    if (kind === 'entrainement') return [moveIcon(this, -14 * k, -26 * k, S.G.moves[0], Math.round(56 * k)).setAngle(-9), moveIcon(this, 17 * k, -4 * k, S.G.moves[S.G.moves.length - 1], Math.round(56 * k)).setAngle(9)];
    return [itemIcon(this, -17 * k, -30 * k, 'capitaine', Math.round(50 * k)).setAngle(-10), itemIcon(this, 18 * k, -22 * k, 'causerie', Math.round(50 * k)).setAngle(10), itemIcon(this, 0, 12 * k, 'remontada', Math.round(50 * k))];
  }

  /** Ouverture d'un booster : la pochette tremble et éclate, les cartes se retournent, on en garde une. */
  openPack(kind: string, content: string[]) {
    const G = S.G, pk = (PACKS as any)[kind], cx = W / 2, cy = 375;
    const { layer, close } = modal(this, 940, 560, PACK_COL[kind]);
    layer.add(big(this, cx, 120, 'Booster ' + pk.name, 28).setOrigin(0.5));
    // un seul choix par booster (deux consignes avec Eriksson), même avec un double appui
    let left = kind === 'consignes' && hasStaff(G, 'eriksson') && G.items.length <= 1 ? 2 : 1;
    const sub = layer.add(txt(this, cx, 158, left === 2 ? 'Gardes-en deux. Reste appuyé pour le détail.' : 'Gardes-en une. Reste appuyé pour le détail.', 17, C.cream2).setOrigin(0.5));
    void sub;
    const finish = () => { delete G.pendingPack; hideTip(this); close(); this.time.delayedCall(140, () => this.render()); };
    const picked: string[] = [];
    const take = (id: string) => {
      sound.play(kind === 'entrainement' ? 'niveau' : kind === 'consignes' ? 'consigne' : 'debloque');
      if (kind === 'joueurs' && !G.squad.includes(id)) { G.squad.push(id); G.signed = (G.signed || 0) + 1; }
      if (kind === 'entrainement') G.levels[id] = (G.levels[id] || 0) + (hasStaff(G, 'hitzfeld') ? 2 : 1);
      if (kind === 'consignes') G.items.push(id);
      if (left > 0) { G.pendingPack = null; saveRun(G, 'mercato'); } else finish();
    };
    const pack = packArt(this, cx, cy, 190, 268, pk.name, PACK_COL[kind], this.packFace(kind, 1.55));
    layer.add(pack); pack.setScale(0.6);
    this.time.delayedCall(260, () => sound.play('secoue')); this.time.delayedCall(720, () => { if (pack.active) sound.play('secoue'); });
    this.tweens.add({ targets: pack, scale: 1, duration: 220, ease: 'Back.out' });
    this.tweens.add({
      targets: pack, angle: { from: -5, to: 5 }, duration: 60, delay: 260, yoyo: true, repeat: 7, onComplete: () => {
        sound.play('ouvre'); this.cameras.main.flash(220, 255, 240, 200); this.cameras.main.shake(140, 0.006);
        burst(this, cx, cy, [PACK_COL[kind], C.gold, C.cream], 120);
        pack.destroy();
        const cardW = kind === 'joueurs' ? 1.35 : 1;
        content.forEach((id, i) => {
          const x = cx - (content.length - 1) * 125 + i * 250, y = cy;
          let obj: any;
          if (kind === 'joueurs') { obj = new CardView(this, x, y, id); obj.sway = false; tip(obj, () => cardTip(id)); }
          else if (kind === 'entrainement') {
            const lv = G.levels[id] || 0, mv = (MOVES as any)[id], up = hasStaff(G, 'hitzfeld') ? 2 : 1;
            obj = new Tile(this, x, y, 210, 266, `Niveau ${lv + 1} vers ${lv + 1 + up}`, mv.name, C.gold);
            const a = formula(this, 0, 32, mv.base + 10 * lv, mv.prec + 0.5 * lv, 14), b = formula(this, 0, 64, mv.base + 10 * (lv + up), mv.prec + 0.5 * (lv + up), 20);
            a.x = -a.getData('w') / 2; b.x = -b.getData('w') / 2; a.setAlpha(0.7); obj.add([moveIcon(this, 0, -46, id, 96), a, b]);
            tip(obj, () => ({ title: 'Entraînement : ' + mv.name, lines: [mv.desc, `${mv.base + 10 * lv} × ${dec(mv.prec + 0.5 * lv)} devient ${mv.base + 10 * (lv + up)} × ${dec(mv.prec + 0.5 * (lv + up))}`], accent: C.gold }));
          } else { obj = itemTile(this, x, y, 210, 266, id); tip(obj, () => itemTip(id)); }
          const star = kind === 'joueurs' && (PLAYERS as any)[id].star;
          if (star) {
            // une star : rayons dorés derrière la carte
            const ray = this.add.image(x, y, 'lueur').setTint(C.gold).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(420, 520).setAlpha(0); layer.add(ray);
            this.tweens.add({ targets: ray, alpha: 0.85, duration: 300, delay: 200 + i * 160, onStart: () => sound.play('legende'), onComplete: () => { if (ray.active) this.tweens.add({ targets: ray, alpha: 0.45, duration: 700, yoyo: true, repeat: -1 }); burst(this, x, y, [C.gold, C.cream], 90); } });
          }
          layer.add(obj); obj.setScale(0, cardW);
          this.tweens.add({ targets: obj, scaleX: cardW, duration: 260, delay: i * 160, ease: 'Back.out', onStart: () => sound.play('carte', i) });
          obj.setInteractive({ useHandCursor: true });
          obj.on('pointerover', () => { if (!picked.includes(id) && left > 0) this.tweens.add({ targets: obj, y: y - 8, duration: 90 }); });
          obj.on('pointerout', () => { if (!picked.includes(id)) this.tweens.add({ targets: obj, y, duration: 90 }); });
          obj.on('pointerup', () => { if (wasLongPress(obj) || left <= 0 || picked.includes(id)) return; left--; picked.push(id); this.tweens.killTweensOf(obj); this.tweens.add({ targets: obj, y: y - 30, scaleX: cardW * 1.08, scaleY: cardW * 1.08, duration: 170, onComplete: () => take(id) }); });
        });
        layer.add(new Button(this, cx, 604, 240, 42, left === 2 ? 'Terminer' : 'Ne rien prendre', C.panel2, finish, 18));
      },
    });
  }

  /** Demande avant une perte : rien ne part sur un appui malheureux. */
  ask(question: string, yes: string, icon: Phaser.GameObjects.GameObject, fn: () => void) {
    hideTip(this);
    const { layer, close } = modal(this, 540, 270, C.red);
    layer.add([icon, fit(txt(this, W / 2, 354, question, 20).setOrigin(0.5), 500),
      new Button(this, W / 2 - 115, 424, 200, 46, yes, C.red, () => { fn(); close(); this.time.delayedCall(140, () => this.render()); }, 20), new Button(this, W / 2 + 115, 424, 200, 46, 'Garder', C.gold, close, 20)]);
  }
  confirmStaff(k: string) { this.ask(`Revendre ${(STAFF as any)[k].name} pour ${fmt(sellStaffValue(k))} ?`, 'Revendre', staffIcon(this, W / 2, 284, k, 88), () => { sellStaff(S.G, k); sound.play('vente'); }); }
  confirmMove(k: string) { const lv = S.G.levels[k] || 0; this.ask(`Retirer ${(MOVES as any)[k].name}${lv ? ` (niveau ${lv + 1})` : ''} pour de bon ?`, 'Retirer', moveIcon(this, W / 2, 284, k, 80), () => { removeMove(S.G, k); sound.play('jette'); }); }

  squad() {
    const G = S.G, { layer, close } = modal(this, 1236, 690, C.sky), P = PLAYERS as any;
    layer.add(big(this, W / 2, 46, `Ton effectif ${G.squad.length}/${MAX_SQUAD}`, 24).setOrigin(0.5));
    layer.add(txt(this, W / 2, 78, `Vendre rapporte la moitié du prix, plus 1 M€ par but marqué cette saison. Minimum ${MIN_SQUAD} joueurs.`, 15, C.muted).setOrigin(0.5));
    const ids = G.squad.slice().sort((a: string, b: string) => POS.indexOf(P[a].pos) - POS.indexOf(P[b].pos) || P[b].f - P[a].f);
    ids.forEach((id: string, i: number) => {
      const x = 100 + (i % 9) * 135, y = 196 + Math.floor(i / 9) * 264, goals = G.goals[id] || 0;
      const cv = new CardView(this, x, y, id); cv.setScale(0.98); cv.sway = false; layer.add(cv); tip(cv, () => cardTip(id));
      if (goals) { const g = notchG(notchG(this.add.graphics(), x + 14, y - 66, 46, 26, 5, C.edge), x + 16, y - 64, 42, 22, 4, C.gold); layer.add([g, txt(this, x + 37, y - 53, `${goals} but${goals > 1 ? 's' : ''}`, 13, C.ink).setOrigin(0.5)]); }
      layer.add(new Button(this, x, y + 112, 118, 28, 'Vendre ' + fmt(sellValue(G, id)), C.red, () => {
        if (!sellPlayer(G, id)) return; sound.play('vente');
        close(); this.render(); this.time.delayedCall(140, () => this.squad());
        floatText(this, x, y, `${shortName(P[id])} vendu`, C.green, 18);
      }, 15).setEnabled(G.squad.length > MIN_SQUAD));
    });
    layer.add(new Button(this, W / 2 + 580, 46, 44, 40, '×', C.red, () => { hideTip(this); close(); }, 24));
  }
}
