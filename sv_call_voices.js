/* Her call & session voices (exact). Wired in index.html: callRun, renderSess, closeSession. */
const SV_CALL_VOICES = {
  audioCtx: null,
  staticNode: null,

  profiles: {
    // Behind the Glass (Run 2)
    "booth 4 dispatch":    { pitch: 0.72, rate: 0.94, gender: "male",   staticLevel: 0.025 },
    "4:17":                { pitch: 0.58, rate: 0.82, gender: "male",   staticLevel: 0.045 },
    "sam":                 { pitch: 1.08, rate: 1.08, gender: "female", staticLevel: 0.010 },

    // First Viewing (Run 1 CALLERS)
    "dr. marlowe":         { pitch: 1.02, rate: 1.02, gender: "female", staticLevel: 0.020 },
    "dr. gray":            { pitch: 0.85, rate: 0.96, gender: "male",   staticLevel: 0.022 },
    "dr. vane":            { pitch: 0.78, rate: 0.88, gender: "male",   staticLevel: 0.018 },
    "the glass ministry":  { pitch: 0.90, rate: 1.06, gender: "female", staticLevel: 0.035 },
    "dr. vale":            { pitch: 0.96, rate: 0.95, gender: "female", staticLevel: 0.020 },
    "the man in the coat": { pitch: 0.68, rate: 0.90, gender: "male",   staticLevel: 0.030 },
    "mara":                { pitch: 1.12, rate: 1.08, gender: "female", staticLevel: 0.018 },
    "dr. rook":            { pitch: 0.74, rate: 0.92, gender: "male",   staticLevel: 0.025 }
  },

  initAudio() {
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume();
    }
  },

  resolveProfile(speaker = "") {
    const key = String(speaker).toLowerCase().trim();
    if (this.profiles[key]) return this.profiles[key];
    for (const [k, v] of Object.entries(this.profiles)) {
      if (key.includes(k)) return v;
    }
    // Deterministic fallback voice variation for any session speaker (S.s.who)
    let hash = 0;
    for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) | 0;
    const isFemale = Math.abs(hash) % 2 === 0;
    const pitchOffset = ((Math.abs(hash) % 5) - 2) * 0.06;
    return {
      pitch: Math.max(0.65, Math.min(1.25, (isFemale ? 1.02 : 0.84) + pitchOffset)),
      rate: 0.98,
      gender: isFemale ? "female" : "male",
      staticLevel: 0.022
    };
  },

  pickSystemVoice(gender = "male") {
    if (!window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices();
    const localEn = voices.filter(v => v.localService && v.lang && v.lang.toLowerCase().startsWith("en"));
    const pool = localEn.length ? localEn : voices.filter(v => v.localService);
    const fallbackPool = pool.length ? pool : voices;

    const femaleHints = ["female", "samantha", "victoria", "karen", "moira", "zira", "aria", "jenny"];
    const maleHints = ["male", "daniel", "alex", "fred", "david", "mark", "guy"];
    const hints = gender === "female" ? femaleHints : maleHints;

    return fallbackPool.find(v => hints.some(h => v.name.toLowerCase().includes(h))) || fallbackPool[0] || null;
  },

  startStaticBed(level = 0.025) {
    this.stopStaticBed();
    this.initAudio();
    const ctx = this.audioCtx;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1500;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.value = level;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    this.staticNode = noise;
  },

  stopStaticBed() {
    if (this.staticNode) {
      try { this.staticNode.stop(); } catch (e) {}
      try { this.staticNode.disconnect(); } catch (e) {}
      this.staticNode = null;
    }
  },

  speakLines(speaker, text, onComplete, useStatic = true) {
    if (!window.speechSynthesis) {
      if (onComplete) onComplete();
      return;
    }

    window.speechSynthesis.cancel();
    const profile = this.resolveProfile(speaker);
    const cleanText = String(text || "").replace(/^[^:]{2,32}:\s*/, "").replace(/[“”]/g, '"').trim();
    if (!cleanText) {
      if (onComplete) onComplete();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.pitch = profile.pitch;
    utterance.rate = profile.rate;
    utterance.lang = "en-US";

    const chosenVoice = this.pickSystemVoice(profile.gender);
    if (chosenVoice) utterance.voice = chosenVoice;

    if (useStatic) this.startStaticBed(profile.staticLevel);

    utterance.onend = () => {
      this.stopStaticBed();
      if (onComplete) onComplete();
    };
    utterance.onerror = () => {
      this.stopStaticBed();
      if (onComplete) onComplete();
    };

    window.speechSynthesis.speak(utterance);
  },

  hangUp() {
    this.stopStaticBed();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }
};

if (typeof window !== "undefined" && window.speechSynthesis) {
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}
