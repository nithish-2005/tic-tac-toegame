
class SoundManager {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
        // Initialize context on first user interaction
        this.init = this.init.bind(this);
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        return this.isMuted;
    }

    playTone(freq, type, duration) {
        if (this.isMuted || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.frequency.value = freq;
        osc.type = type;
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        osc.stop(this.ctx.currentTime + duration);
    }

    playClick() {
        this.init();
        this.playTone(600, 'sine', 0.1);
    }

    playWin() {
        this.init();
        setTimeout(() => this.playTone(400, 'square', 0.2), 0);
        setTimeout(() => this.playTone(600, 'square', 0.2), 200);
        setTimeout(() => this.playTone(800, 'square', 0.4), 400);
    }

    playLose() {
        this.init();
        setTimeout(() => this.playTone(400, 'sawtooth', 0.3), 0);
        setTimeout(() => this.playTone(300, 'sawtooth', 0.3), 300);
        setTimeout(() => this.playTone(200, 'sawtooth', 0.6), 600);
    }

    playDraw() {
        this.init();
        this.playTone(300, 'triangle', 0.5);
    }
}

export const soundManager = new SoundManager();
