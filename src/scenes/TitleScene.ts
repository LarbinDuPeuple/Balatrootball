// Écran titre, campagnes, collection et lancement d'une saison.
import Phaser from 'phaser';
import { newGame, booster, addMove, makeOffer, drawStarters, CAMPAIGNS, RULES, PLAYERS, STAFF, MOVES } from '../game/logic.js';
import { loadProfile } from '../game/profile';
import { loadRun, saveRun, clearRun } from '../game/save';
import { S } from '../game/state';
import { W, H, C, big, txt, fit, shade, notchG, panel, Button, modal, onUpdate } from '../ui/theme';
import { setupCamera } from '../ui/screen';
import { backdrop, burst, crt } from '../ui/backdrop';
import { moveTile } from '../ui/tiles';
import { CardView, cardTip } from '../ui/Card';
import { soundButton } from '../ui/soundui';
import { sound } from '../audio';
import { tip, hideTip } from '../ui/Tooltip';
import { staffIcon, staffTip, STAFF_TIER_COLOR } from '../ui/icons';

const VITRINE = ['zinedine-zidane', 'ronaldinho', 'erling-haaland', 'carlos-valderrama', 'roberto-baggio', 'lionel-messi', 'johan-cruyff', 'kylian-mbappe', 'eric-cantona', 'didier-drogba', 'andrea-pirlo', 'mohamed-salah', 'zlatan-ibrahimovic', 'diego-maradona', 'paolo-maldini', 'carles-puyol', 'antoine-griezmann', 'ronaldo'];
const P = PLAYERS as any;

export class TitleScene extends Phaser.Scene {
  constructor() { super('title'); }
  create() {
    setupCamera(this);
    backdrop(this, 'titre'); sound.music('titre'); sound.stadium(true, -0.3);
    soundButton(this, 38, 38, 21);
    // vitrine : sept stars différentes à chaque visite
    const picks = Phaser.Utils.Array.Shuffle(VITRINE.slice()).slice(0, 7), fan: CardView[] = picks.map((id, i) => {
      const k = i - 3, v = new CardView(this, W / 2, H + 200, id); v.setHome(W / 2 + k * 142, 392 + k * k * 7, k * 0.055); v.setScale(1.18).setDepth(5 + i);
      v.sway = false; this.time.delayedCall(120 + i * 70, () => { v.sway = true; });
      v.setInteractive().on('pointerover', () => { v.hovered = true; }).on('pointerout', () => { v.hovered = false; }); tip(v, () => cardTip(id)); return v;
    });
    onUpdate(this, t => fan.forEach(v => v.active && v.tick(t)));
    // logo
    const logo = 'MERCATO', step = 92;
    [...logo].forEach((ch, i) => {
      const x = W / 2 - (logo.length - 1) * step / 2 + i * step, box = this.add.container(x, 112).setDepth(20);
      const lay = (dy: number, c: number, sw: number) => big(this, 0, dy, ch, 92, c, { stroke: '#0a0a16', strokeThickness: sw, shadow: undefined }).setOrigin(0.5);
      box.add([lay(12, C.edge, 26), lay(9, 0xa8321f, 12), lay(5, C.red, 12), lay(0, i % 2 ? 0xffd95e : C.gold, 10)]);
      this.tweens.add({ targets: box, y: 102, duration: 1000, yoyo: true, repeat: -1, delay: i * 110, ease: 'Sine.inOut' });
    });
    big(this, W / 2, 204, 'Recrute des légendes. Enchaîne les combos. Gagne la saison.', 16, C.cream, { stroke: '#0a0a16', strokeThickness: 6 }).setOrigin(0.5).setDepth(20);

    const prof = loadProfile(), run = loadRun();
    notchG(this.add.graphics().setDepth(20), W / 2 - (run ? 510 : 340), 590, run ? 1020 : 680, 96, 14, C.edge, 0.72);
    const btn = (x: number, label: string, col: number, fn: () => void) => new Button(this, x, 638, 308, 62, label, col, fn, 26).setDepth(21);
    if (run) {
      const camp = (CAMPAIGNS as any[]).find(c => c.id === run.G.campaign)!;
      const go = btn(W / 2 - 334, 'Continuer', C.green, () => { go.kill(); S.G = run.G; this.cameras.main.fadeOut(250, 11, 13, 26); this.time.delayedCall(260, () => this.scene.start(run.where)); });
      txt(this, W / 2 - 334, 690, `${camp.name} · match ${run.G.stage + 1}/${camp.stages.length}`, 14, C.cream2, { stroke: '#0a0a16', strokeThickness: 4 }).setOrigin(0.5, 0).setDepth(21);
    }
    btn(W / 2 - (run ? 0 : 164), 'Nouvelle partie', C.gold, () => {
      if (!run) { this.openCampaigns(); return; }
      const { layer, close } = modal(this, 580, 240, C.red);
      layer.add(txt(this, W / 2, 310, 'Commencer une nouvelle partie efface la partie en cours.\nTa collection et tes entraîneurs sont gardés.', 18, C.cream, { align: 'center' }).setOrigin(0.5));
      layer.add(new Button(this, W / 2 - 125, 400, 220, 48, 'Nouvelle partie', C.red, () => { close(); clearRun(); this.time.delayedCall(140, () => this.openCampaigns()); }, 20));
      layer.add(new Button(this, W / 2 + 125, 400, 220, 48, 'Annuler', C.gold, close, 20));
    });
    btn(W / 2 + (run ? 334 : 164), 'Collection', C.sky, () => this.openCollection(prof.unlocked.length ? 'joueurs' : 'coachs'));
    crt(this);
  }

  /** Nouvelle saison : choix d'un mouvement, puis tirage au sort de l'effectif. */
  startSeason(campaign: string) {
    const prof = loadProfile();
    S.G = newGame(campaign, { coaches: prof.coaches, unlocked: prof.unlocked });
    this.openMovePick();
  }

  /** Choix de la campagne : 9 campagnes, chacune se débloque en gagnant la précédente. */
  openCampaigns() {
    const prof = loadProfile(), { layer, close } = modal(this, 1236, 690), cw = 396, ch = 196;
    layer.add(big(this, W / 2, 46, 'Choisis ta campagne', 26).setOrigin(0.5));
    CAMPAIGNS.forEach((c: any, i: number) => {
      const x = W / 2 + ((i % 3) - 1) * (cw + 10) - cw / 2, y = 78 + Math.floor(i / 3) * (ch + 10), open = !c.req || prof.won[c.req], won = prof.won[c.id] || 0;
      const bosses = c.stages.filter((s: any) => s.coach).map((s: any) => (RULES as any)[s.coach]), dim = open ? 1 : 0.75;
      layer.add(panel(this, x, y, cw, ch, open ? (won ? shade(C.green, -0.72) : C.panel2) : C.panel, open ? (won ? C.green : C.gold) : C.panel2));
      layer.add(notchG(this.add.graphics(), x + 13, y + 12, 32, 32, 6, open ? C.gold : C.panel2)); layer.add(big(this, x + 29, y + 27, `${i + 1}`, 17, open ? C.ink : C.muted, { shadow: undefined }).setOrigin(0.5));
      layer.add(fit(txt(this, x + 54, y + 14, c.name, 21, open ? C.cream : C.muted), cw - 68));
      if (!bosses.length) layer.add(txt(this, x + 16, y + 56, c.desc, 16, C.cream2, { wordWrap: { width: cw - 32 } }));
      bosses.forEach((b: any, k: number) => {
        const bx = x + 16 + k * 124, got = prof.coaches.includes(b.unlock), im = staffIcon(this, bx + 26, y + 80, b.unlock, 54).setAlpha(dim); if (!got) im.setTint(open ? 0x9a9ac0 : 0x6c6c90);
        layer.add([im, txt(this, bx, y + 111, b.club, 14, open ? C.cream2 : C.muted, { wordWrap: { width: 118 } }).setLineSpacing(-5)]);
        layer.add(tip(im, () => ({ title: b.club, sub: `Boss · ${b.name}`, lines: [b.desc, got ? `${(STAFF as any)[b.unlock].name} est déjà débloqué` : `Bats ce club pour débloquer ${(STAFF as any)[b.unlock].name}`], accent: C.red })));
      });
      layer.add(fit(txt(this, x + 16, y + ch - 34, open ? (won ? `Gagnée ${won} fois` : 'Pas encore gagnée') : `Gagne « ${CAMPAIGNS.find((o: any) => o.id === c.req)!.name} »`, 14, won ? C.green : C.muted), open ? 220 : cw - 32));
      if (open) layer.add(new Button(this, x + cw - 76, y + ch - 32, 124, 40, 'Jouer', C.gold, () => { hideTip(this); close(); this.time.delayedCall(140, () => this.startSeason(c.id)); }, 21));
    });
    layer.add(new Button(this, W / 2 + 580, 46, 44, 40, '×', C.red, () => { hideTip(this); close(); }, 24));
  }

  /** Collection : joueurs débloqués et entraîneurs célèbres. */
  openCollection(tab: 'joueurs' | 'coachs' = 'joueurs') {
    const prof = loadProfile(), { layer, close } = modal(this, 1200, 690, C.sky);
    const famous = Object.keys(STAFF).filter(k => !(STAFF as any)[k].group), mine = famous.filter(k => !(STAFF as any)[k].unlock || prof.coaches.includes(k)), ids = prof.unlocked.filter(id => P[id]);
    layer.add(big(this, W / 2, 46, 'Ta collection', 26).setOrigin(0.5));
    const swap = (t: 'joueurs' | 'coachs') => { if (t === tab) return; hideTip(this); close(); this.openCollection(t); };
    layer.add(new Button(this, W / 2 - 150, 98, 280, 42, `Joueurs (${ids.length})`, tab === 'joueurs' ? C.gold : C.panel2, () => swap('joueurs'), 19));
    layer.add(new Button(this, W / 2 + 150, 98, 280, 42, `Entraîneurs (${mine.length}/${famous.length})`, tab === 'coachs' ? C.gold : C.panel2, () => swap('coachs'), 19));
    if (tab === 'joueurs') {
      layer.add(txt(this, W / 2, 140, 'Gagne une campagne : tes meilleurs buteurs entrent ici et peuvent sortir au tirage de départ.', 16, C.cream2).setOrigin(0.5));
      if (!ids.length) layer.add(txt(this, W / 2, 370, 'Aucun joueur pour l\'instant.', 22, C.muted).setOrigin(0.5));
      const page = ids.length > 27 ? ids.slice(-27) : ids, sc = page.length > 14 ? 0.86 : 1.12, per = page.length > 14 ? 9 : 7, gx = 126 * sc + 4, gy = 194 * sc + 2;
      page.forEach((id, i) => {
        const row = Math.floor(i / per), n = Math.min(per, page.length - row * per), v = new CardView(this, W / 2 - (n - 1) * gx / 2 + (i % per) * gx, 158 + gy / 2 + row * gy, id);
        v.sway = false; v.setScale(sc); layer.add(v); tip(v, () => cardTip(id));
      });
      if (ids.length > 27) layer.add(txt(this, W / 2, 688, `Les 27 derniers sur ${ids.length}`, 14, C.muted).setOrigin(0.5));
    } else {
      layer.add(txt(this, W / 2, 140, 'Bats les clubs légendaires ou réussis un exploit pour débloquer leur entraîneur.', 16, C.cream2).setOrigin(0.5));
      const per = 11, gx = 104, gy = 130;
      famous.forEach((k, i) => {
        const st = (STAFF as any)[k], got = mine.includes(k), x = W / 2 - (per - 1) * gx / 2 + (i % per) * gx, y = 204 + Math.floor(i / per) * gy;
        const im = staffIcon(this, x, y, k, 84).setInteractive(); if (!got) im.setTint(0x15152a);
        layer.add([im, fit(txt(this, x, y + 46, got ? st.name.replace(/^\S+ /, '') : '?', 15, got ? STAFF_TIER_COLOR[st.tier] : C.muted).setOrigin(0.5, 0), 98)]);
        tip(im, () => staffTip(k, !got));
      });
    }
    layer.add(new Button(this, W / 2 + 562, 46, 44, 40, '×', C.red, () => { hideTip(this); close(); }, 24));
  }

  /** Avant les joueurs : choisis 1 mouvement parmi 3 communs, avec un exemple pour comprendre. */
  openMovePick() {
    const pack: string[] = booster(3), { layer, close } = modal(this, 920, 600);
    let chosen: string | null = null;
    layer.add(txt(this, W / 2, 90, 'NOUVELLE SAISON · 1/2', 15, C.muted).setOrigin(0.5));
    layer.add(big(this, W / 2, 122, 'Choisis ton mouvement', 28).setOrigin(0.5));
    layer.add(txt(this, W / 2, 152, 'Tu as déjà Frappe isolée, Passe courte et Une-deux. Ajoutes-en un.\nTon effectif sera tiré au sort pour pouvoir le jouer.', 17, C.cream2, { align: 'center' }).setOrigin(0.5, 0));
    const tiles = pack.map((k, i) => {
      const x = W / 2 - 280 + i * 280, tile = moveTile(this, x, 356, 232, 270, k, 0); tile.setScale(0, 1); layer.add(tile);
      layer.add(txt(this, x, 508, (MOVES as any)[k].ex || '', 15, C.sky, { align: 'center', wordWrap: { width: 240 } }).setOrigin(0.5, 0).setLineSpacing(-3));
      this.tweens.add({ targets: tile, scaleX: 1, duration: 240, delay: i * 140, ease: 'Back.out' });
      tile.setInteractive({ useHandCursor: true }).on('pointerup', () => {
        sound.play('choix', pack.indexOf(k)); chosen = k; tiles.forEach((tl, ii) => { const on = pack[ii] === k; tl.setOn(on); this.tweens.add({ targets: tl, y: on ? 346 : 356, duration: 120 }); });
        go.setEnabled(true).setLabel('Tirer mon effectif');
      });
      return tile;
    });
    const go = new Button(this, W / 2, 604, 360, 54, 'Choisis un mouvement', C.gold, () => { if (!chosen) return; addMove(S.G, chosen, 0); close(); this.time.delayedCall(160, () => this.openDraw(chosen!, 1)); }, 23);
    go.setEnabled(false); layer.add(go);
  }

  /** Tirage au sort de l'effectif (14 joueurs classiques), avec un nouveau tirage gratuit. */
  openDraw(move: string, redraws: number) {
    const ids: string[] = drawStarters(move, loadProfile().unlocked) || S.G.squad;
    S.G.squad = ids.slice(); S.G.starters = ids.slice();
    const { layer, close } = modal(this, 1236, 690);
    layer.add(txt(this, W / 2, 36, 'NOUVELLE SAISON · 2/2', 14, C.muted).setOrigin(0.5));
    layer.add(big(this, W / 2, 64, 'Tirage de ton effectif', 26).setOrigin(0.5));
    layer.add(txt(this, W / 2, 98, `2 gardiens, 4 défenseurs, 4 milieux, 4 attaquants. Tu pourras jouer ${(MOVES as any)[move].name}.`, 17, C.cream2).setOrigin(0.5));
    const order = ['GAR', 'DEF', 'MIL', 'ATT'], sorted = ids.slice().sort((a, b) => order.indexOf(P[a].pos) - order.indexOf(P[b].pos)), per = 7, gx = 164, sc = 1.24;
    sorted.forEach((id, i) => {
      const v = new CardView(this, W / 2 - (per - 1) * gx / 2 + (i % per) * gx, 232 + Math.floor(i / per) * 242, id);
      v.sway = false; v.setScale(0, sc); v.setAlpha(0); layer.add(v); tip(v, () => cardTip(id));
      this.time.delayedCall(250 + i * 80, () => { if (!v.active) return; sound.play(P[id].star ? 'legende' : 'carte', i % 7); this.cameras.main.shake(50, 0.0016); this.tweens.add({ targets: v, scaleX: sc, alpha: 1, duration: 220, ease: 'Back.out' }); if (P[id].star) burst(this, v.x, v.y, [C.gold, C.cream], 60); });
    });
    const again = new Button(this, W / 2 - 190, 652, 340, 50, redraws ? `Nouveau tirage (${redraws})` : 'Plus de nouveau tirage', C.sky, () => { hideTip(this); close(); this.time.delayedCall(160, () => this.openDraw(move, redraws - 1)); }, 21);
    const go = new Button(this, W / 2 + 190, 652, 340, 50, 'Commencer la saison', C.gold, () => {
      makeOffer(S.G); saveRun(S.G, 'match'); hideTip(this); close();
      this.cameras.main.fadeOut(250, 11, 13, 26); this.time.delayedCall(260, () => this.scene.start('match'));
    }, 21);
    again.setEnabled(false); go.setEnabled(false); layer.add([again, go]);
    this.time.delayedCall(450 + sorted.length * 80, () => { if (!go.active) return; again.setEnabled(redraws > 0); go.setEnabled(true); });
  }
}
