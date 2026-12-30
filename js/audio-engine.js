/* Live microphone engine. No audio is recorded or sent over the network. */
class AudioEngine {
  constructor(onState = () => {}) {
    this.onState = onState;
    this.stream = null;
    this.context = null;
    this.source = null;
    this.gain = null;
    this.analyser = null;
    this.animationFrame = null;
    this.running = false;
    this.volume = 0.7;
  }

  async start({ echoCancellation = true, noiseSuppression = true, autoGainControl = true } = {}) {
    if (this.running) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("Microphone access is unavailable. Open this app in Safari over HTTPS.");
    }

    // These are requests to the browser/OS, not guarantees. iOS controls Bluetooth routing.
    const constraints = {
      audio: {
        channelCount: 1,
        echoCancellation,
        noiseSuppression,
        autoGainControl
      },
      video: false
    };

    this.stream = await navigator.mediaDevices.getUserMedia(constraints);
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
      throw new Error("Web Audio is not supported by this browser.");
    }

    this.context = new AudioContextClass({ latencyHint: "interactive" });
    if (this.context.state === "suspended") await this.context.resume();

    this.source = this.context.createMediaStreamSource(this.stream);
    this.gain = this.context.createGain();
    this.analyser = this.context.createAnalyser();
    this.analyser.fftSize = 1024;
    this.analyser.smoothingTimeConstant = 0.78;
    this.gain.gain.value = this.volume;

    this.source.connect(this.gain);
    this.gain.connect(this.analyser);
    this.analyser.connect(this.context.destination);

    this.running = true;
    this.onState("started");
  }

  setVolume(percent) {
    this.volume = Math.max(0, Math.min(1, percent / 100));
    if (this.gain && this.context) {
      this.gain.gain.setTargetAtTime(this.volume, this.context.currentTime, 0.025);
    }
  }

  getLevel() {
    if (!this.analyser) return 0;
    const data = new Uint8Array(this.analyser.fftSize);
    this.analyser.getByteTimeDomainData(data);
    let sum = 0;
    for (const value of data) {
      const sample = (value - 128) / 128;
      sum += sample * sample;
    }
    return Math.min(1, Math.sqrt(sum / data.length) * 3.5);
  }

  stop() {
    if (this.animationFrame) cancelAnimationFrame(this.animationFrame);
    this.animationFrame = null;
    if (this.stream) this.stream.getTracks().forEach(track => track.stop());
    this.stream = null;
    if (this.context && this.context.state !== "closed") this.context.close();
    this.context = null;
    this.source = null;
    this.gain = null;
    this.analyser = null;
    this.running = false;
    this.onState("stopped");
  }
}
window.AudioEngine = AudioEngine;
