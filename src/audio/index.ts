// Pilote du son : réglages mémorisés, mixage, musiques en boucle, foule et bruitages.
import { SFX, type Out } from './synth';
import type { SongId } from './music';
import { TRACKS } from './tracks';

export interface SoundPrefs { musique: number; effets: number; foule: number; muet: boolean }
const KEY = 'mercato-son-v1', DEF: SoundPrefs = { musique: 6, effets: 8, foule: 6, muet: false };
const level = (v: unknown, d: number) => typeof v === 'number' && v >= 0 && v <= 10 ? Math.round(v) : d;
function load(): SoundPrefs {
  try { const p = JSON.parse(localStorage.getItem(KEY) || '{}'); return { musique: level(p.musique, DEF.musique), effets: level(p.effets, DEF.effets), foule: level(p.foule, DEF.foule), muet: !!p.muet }; } catch { return { ...DEF }; }
}

/** Dosage de chaque bruitage (1 par défaut). */
const MIX: Record<string, number> = { survol: 1.5, clic: 2.6, refus: 1.5, fenetre: 1.8, carte: 2.2, choix: 2.1, force: 1.7, danger: 2, repose: 1.9, jette: 1.8, secoue: 1.9, niveau: 2.2, achat: 1.9, vente: 1.4, coupdenvoi: 1.6, fin: 1.6, bonus: 1.7, star: 1.5, consigne: 1.4, debloque: 1.5, filet: 0.7, ouvre: 0.8, titre: 0.8 };

class Sound {
  prefs = load();
  private c: AudioContext | null = null;
  private master!: GainNode; private mus!: GainNode; private duck!: GainNode; private fx!: GainNode; private crowd!: GainNode; private bed!: GainNode;
  private bank = new Map<string, Promise<AudioBuffer>>();
  private song: { id: SongId; src: AudioBufferSourceNode; g: GainNode } | null = null;
  private want: SongId | null = null; private heat = 0; private crowdOn = false; private last: Record<string, number> = {};

  /** À appeler au lancement : le navigateur n'autorise le son qu'après un premier appui. */
  init() {
    const AC = window.AudioContext || (window as any).webkitAudioContext; if (!AC) return;
    const wake = () => {
      try {
        if (!this.c) this.build(new AC({ latencyHint: 'interactive' }));
        if (this.c!.state !== 'running' && !document.hidden) this.c!.resume().catch(() => { /* prochain appui */ });
      } catch { /* pas de son sur cet appareil : le jeu continue */ }
    };
    ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(e => window.addEventListener(e, wake, { capture: true, passive: true }));
    // onglet caché ou téléphone verrouillé : silence
    document.addEventListener('visibilitychange', () => { if (!this.c) return; (document.hidden ? this.c.suspend() : this.c.resume()).catch(() => { /* rien */ }); });
    window.addEventListener('keydown', e => { if (e.key === 'm' || e.key === 'M') this.set({ muet: !this.prefs.muet }); });
  }
  private build(c: AudioContext) {
    this.c = c;
    const g = (to: AudioNode, v = 1) => { const x = c.createGain(); x.gain.value = v; x.connect(to); return x; };
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = 0.004; lim.release.value = 0.18; lim.connect(c.destination);
    this.master = g(lim, 0); this.mus = g(this.master); this.duck = g(this.mus); this.fx = g(this.master); this.crowd = g(this.master); this.bed = g(this.crowd, 0);
    this.apply(); this.start();
    void this.buffer('foule').then(b => { this.loop(b, 'foule', this.bed, 0); this.mood(); }).catch(() => { /* sans foule */ })
      .then(() => { void this.buffer('but').catch(() => 0); void this.buffer('rate').catch(() => 0); });
  }
  private to(p: AudioParam, v: number, tc = 0.05) { p.setTargetAtTime(v, this.c!.currentTime, tc); }
  private apply() {
    if (!this.c) return; const p = this.prefs, k = (v: number) => (v / 10) ** 1.6;
    this.to(this.master.gain, p.muet ? 0 : 1.6, 0.03); this.to(this.mus.gain, k(p.musique) * 0.75); this.to(this.fx.gain, k(p.effets) * 1.15); this.to(this.crowd.gain, k(p.foule));
  }
  set(p: Partial<SoundPrefs>) { Object.assign(this.prefs, p); try { localStorage.setItem(KEY, JSON.stringify(this.prefs)); } catch { /* réglage non mémorisé */ } this.apply(); listeners.forEach(f => f()); }

  /** Charge un son long (musique ou foule) et le garde en réserve. */
  private buffer(id: string): Promise<AudioBuffer> {
    let p = this.bank.get(id);
    if (!p) {
      p = fetch(`son/${id}.mp3`).then(r => { if (!r.ok) throw new Error(id); return r.arrayBuffer(); }).then(d => new Promise<AudioBuffer>((ok, ko) => { this.c!.decodeAudioData(d, ok, ko); }));
      this.bank.set(id, p); p.catch(() => this.bank.delete(id));
    }
    return p;
  }
  /** Source en boucle. Le fichier déborde de part et d'autre de la boucle : le silence ajouté par le MP3 ne s'entend jamais. */
  private loop(b: AudioBuffer, id: string, to: AudioNode, t: number) {
    const s = this.c!.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0.15; s.loopEnd = 0.15 + TRACKS[id]; s.connect(to); s.start(t, 0.15); return s;
  }
  /** Change de musique en fondu. */
  music(id: SongId) { this.want = id; if (this.c) this.start(); }
  private start() {
    const id = this.want; if (!id || this.song?.id === id) return;
    this.buffer(id).then(b => {
      const c = this.c!; if (this.want !== id || this.song?.id === id) return;
      const old = this.song, g = c.createGain(), t = c.currentTime, at = t + (old ? 0.25 : 0);
      if (old) { old.g.gain.setTargetAtTime(0, t, 0.25); old.src.stop(t + 1.5); }
      g.gain.value = 0; g.gain.setTargetAtTime(1, at, 0.2); g.connect(this.duck);
      const src = this.loop(b, id, g, at); this.song = { id, src, g };
      // deux musiques gardées en mémoire au plus : les autres seront relues
      const keep = [id, old?.id]; (['titre', 'mercato', 'match', 'boss'] as SongId[]).forEach(k => { if (!keep.includes(k)) this.bank.delete(k); });
    }).catch(() => { /* musique indisponible */ });
  }
  /** Foule présente ou non, et tension de 0 à 1. */
  stadium(on: boolean, heat = 0) { this.crowdOn = on; this.heat = heat; this.mood(); }
  private mood() { if (this.c) this.to(this.bed.gain, this.crowdOn ? 0.3 + this.heat * 0.45 : 0, 0.5); }
  /** Baisse la musique un instant pour laisser parler un grand moment. */
  private dip(sec: number, v = 0.3) { const g = this.duck.gain, t = this.c!.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(v, t, 0.04); g.setTargetAtTime(1, t + sec, 0.35); }

  play(id: keyof typeof SFX | string, k = 0) {
    const c = this.c; if (!c || c.state !== 'running' || this.prefs.muet || !this.prefs.effets) return;
    const t = c.currentTime; if (t - (this.last[id] ?? -1) < 0.03) return; this.last[id] = t; // pas d'empilement du même son
    if (id === 'but') this.dip(1.7); else if (id === 'victoire' || id === 'defaite') this.dip(2.4, 0.12); else if (id === 'titre') this.dip(4.6, 0.08); else if (id === 'boss') this.dip(1.8, 0.2); else if (id === 'legende') this.dip(1, 0.4);
    const g = c.createGain(); g.gain.value = MIX[id] ?? 1; g.connect(this.fx); SFX[id]?.(c, g as Out, t + 0.005, k); setTimeout(() => g.disconnect(), 7000);
  }
  /** Réaction de la foule. */
  cheer(id: 'but' | 'rate' | 'sifflets', vol = 1) {
    const c = this.c; if (!c || c.state !== 'running' || this.prefs.muet) return;
    const t0 = c.currentTime;
    this.buffer(id).then(b => { if (c.currentTime - t0 > 0.6) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(this.crowd); s.start(); }).catch(() => { /* rien */ });
  }
  /** Pour les tests. */
  get state() { return { ctx: this.c?.state ?? 'aucun', song: this.song?.id ?? null, bed: this.bed?.gain.value ?? 0 }; }
}

const listeners = new Set<() => void>();
/** Prévenu quand un réglage change ; renvoie la fonction de désabonnement. */
export const onSound = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };

export const sound = new Sound();
(globalThis as any).__sound = sound; // accès pour les tests
