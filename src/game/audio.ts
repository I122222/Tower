class AudioEngine {
  private ac: AudioContext | null = null;
  private musRunning = false;
  private musCur = '';
  private musN = 0;
  private musM = 4;
  private musTimer: number | null = null;
  public mute = false;

  private ensureContext(): AudioContext | null {
    if (this.mute) return null;
    try {
      if (!this.ac) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (Ctx) this.ac = new Ctx();
      }
      if (this.ac && this.ac.state === 'suspended') {
        this.ac.resume().catch(() => {});
      }
      return this.ac;
    } catch {
      return null;
    }
  }

  public unlock() {
    this.ensureContext();
    if (!this.musRunning) {
      this.musRunning = true;
      this.tickMusic();
    }
  }

  public setTrack(trackId: string) {
    if (trackId !== this.musCur) {
      this.musCur = trackId;
      this.musN = 0;
    }
  }

  public sfx(freq: number, dur = 0.08, type: OscillatorType = 'square', vol = 0.05) {
    const ac = this.ensureContext();
    if (!ac) return;
    try {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type;
      // Subtle +-5% organic pitch variation so repeated SFX feel alive
      o.frequency.value = freq * (0.95 + Math.random() * 0.1);
      g.gain.setValueAtTime(vol, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      o.connect(g);
      g.connect(ac.destination);
      o.start();
      o.stop(ac.currentTime + dur);
    } catch {
      // ignore audio errors
    }
  }

  private nt(f: number, v: number, d: number, ty: OscillatorType = 'triangle') {
    const ac = this.ac;
    if (!ac || this.mute) return;
    try {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = ty;
      o.frequency.value = f;
      g.gain.setValueAtTime(v, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0008, ac.currentTime + d);
      o.connect(g);
      g.connect(ac.destination);
      o.start();
      o.stop(ac.currentTime + d);
    } catch {
      // ignore
    }
  }

  private tickMusic = () => {
    let d = 620;
    if (!this.mute && this.ac) {
      if (this.ac.state === 'suspended') this.ac.resume().catch(() => {});
      const w = this.musCur;
      const n = this.musN++;
      if (w[0] === 'r') {
        const k = +w.slice(1) || 1;
        const el = (k - 1) % 5;
        const P: [number, OscillatorType][] = [
          [110, 'sawtooth'],
          [98, 'sine'],
          [82, 'square'],
          [131, 'sine'],
          [123, 'square'],
        ];
        const f = P[el][0] * Math.pow(2, [0, 3, 5, 7, 10, 12][(k * 7 + n * 3) % 6] / 12);
        d = 1000 + (k % 5) * 120;
        if (n % 4 === 0) this.nt(P[el][0] / 2, 0.025, 3.6, 'sine');
        if (n % 2 === 0) this.nt(f * 2, 0.018, 2.4, P[el][1] === 'square' ? 'triangle' : P[el][1]);
        if (n % 5 === 3) this.nt(f * 3, 0.01, 1.6, 'sine');
      } else if (w[0] === 'd') {
        const b = w[1] === 'b';
        const k = +w.slice(b ? 2 : 1) || 1;
        const r = [110, 98, 87, 123, 104][(k - 1) % 5];
        const sc = [0, 3, 7, 10, 12, 15];
        const q = n % 8;
        d = b ? 250 : 312;
        if (q % 2 === 0) this.nt(r / 2, 0.04, 0.35, 'sine');
        if (q === 0 || q === 4) this.nt(r, 0.025, 0.5, 'sawtooth');
        this.nt(r * Math.pow(2, sc[(n * (b ? 3 : 2) + k) % 6] / 12), 0.018, 0.28, 'square');
        if (b && q % 4 === 2) this.nt(r * 4, 0.01, 0.2);
      } else {
        const sc = [196, 220, 247, 293.7, 329.6, 392, 440, 493.9];
        const ch = [
          [0, 2, 4],
          [3, 5, 7],
          [2, 4, 6],
          [1, 3, 5],
        ];
        const c = ch[(n >> 3) & 3];
        this.nt(sc[c[n % 3]], 0.03, 1.4);
        if (n % 4 === 2) {
          this.musM = Math.max(0, Math.min(7, this.musM + (Math.random() < 0.5 ? -1 : 1)));
          this.nt(sc[this.musM] * 2, 0.02, 1.8);
        }
      }
    }
    this.musTimer = window.setTimeout(this.tickMusic, d);
  };

  public destroy() {
    if (this.musTimer !== null) {
      clearTimeout(this.musTimer);
      this.musTimer = null;
    }
  }
}

export const audio = new AudioEngine();
