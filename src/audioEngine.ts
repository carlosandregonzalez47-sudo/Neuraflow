/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Safe lazy AudioContext wrapper
let audioCtx: AudioContext | null = null;

export function getAudioContext(): AudioContext {
  if (!audioCtx) {
    // Standard and compatibility
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

// Global active synthesizers state
interface ActiveSynthesizers {
  tibetanBowl: {
    oscillators: OscillatorNode[];
    gainNodes: GainNode[];
    lfo: OscillatorNode | null;
    lfoGain: GainNode | null;
    masterGain: GainNode | null;
  } | null;
  binaural: {
    leftOsc: OscillatorNode | null;
    rightOsc: OscillatorNode | null;
    stereoPannerLeft: StereoPannerNode | null;
    stereoPannerRight: StereoPannerNode | null;
    masterGain: GainNode | null;
  } | null;
}

const activeSynths: ActiveSynthesizers = {
  tibetanBowl: null,
  binaural: null,
};

/**
 * Play a high-fidelity Tibetan Singing Bowl strike (Golpe de Cuenco)
 */
export function playBowlStrike(frequency: number = 136.1) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Master gain limit for high safety
    const strikeMaster = ctx.createGain();
    strikeMaster.gain.setValueAtTime(0.4, now);
    strikeMaster.gain.exponentialRampToValueAtTime(0.001, now + 8.0);
    strikeMaster.connect(ctx.destination);

    // Harmonic frequency ratios for realistic metallic singing bowl
    const ratios = [1.0, 1.414, 2.0, 2.76, 3.4, 4.1];
    const volumes = [0.8, 0.45, 0.3, 0.15, 0.1, 0.05];
    const decays = [8.0, 5.0, 4.0, 2.5, 1.8, 1.0];

    ratios.forEach((ratio, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Slightly metallic waves
      osc.type = i === 0 ? "sine" : "triangle";
      // Adding subtle detune for extra organic texture
      osc.frequency.setValueAtTime(frequency * ratio + (Math.random() * 0.4 - 0.2), now);

      gain.gain.setValueAtTime(volumes[i], now);
      // High-frequency overtones decay much faster than base carrier tone
      gain.gain.exponentialRampToValueAtTime(0.001, now + decays[i]);

      osc.connect(gain);
      gain.connect(strikeMaster);

      osc.start(now);
      osc.stop(now + decays[i] + 0.1);
    });
  } catch (error) {
    console.warn("Could not play bowl strike due to AudioContext constraint:", error);
  }
}

/**
 * Start a continuous simulated Tibetan Bowl singing effect (Frotado del Cuenco)
 */
export function startSingingBowl(frequency: number = 136.1, intensity: number = 0.5) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Clean up active bowl if running
    stopSingingBowl();

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, now);
    masterGain.gain.linearRampToValueAtTime(intensity * 0.45, now + 2.0); // smooth entry
    masterGain.connect(ctx.destination);

    // Warm Lowpass Filter
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(frequency * 5, now);
    filter.connect(masterGain);

    const oscillators: OscillatorNode[] = [];
    const gainNodes: GainNode[] = [];

    // Singing bowl partials
    const partials = [
      { ratio: 1.00, volume: 0.8, type: "sine" as OscillatorType },
      { ratio: 1.50, volume: 0.35, type: "sine" as OscillatorType },
      { ratio: 2.00, volume: 0.3, type: "triangle" as OscillatorType },
      { ratio: 2.76, volume: 0.15, type: "sine" as OscillatorType },
      { ratio: 3.41, volume: 0.08, type: "triangle" as OscillatorType },
      { ratio: 4.00, volume: 0.05, type: "sine" as OscillatorType },
    ];

    partials.forEach((part, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();

      osc.type = part.type;
      osc.frequency.setValueAtTime(frequency * part.ratio, now);
      
      // Detune slightly to create thick organic beat frequency
      osc.detune.setValueAtTime((idx * 1.5) - 3.0, now);

      g.gain.setValueAtTime(part.volume * 0.5, now);

      osc.connect(g);
      g.connect(filter);
      
      osc.start(now);
      oscillators.push(osc);
      gainNodes.push(g);
    });

    // Create an LFO (Low Frequency Oscillator) to modulate the main volume
    // This simulates the rotating circular movement of the mallet rubbing the bronze bowl
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(0.24, now); // Slow oscillation 1 round every ~4 seconds

    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.12, now); // modulate volume up/down slightly

    lfo.connect(lfoGain);
    
    // Connect LFO modulation to master gain
    lfoGain.connect(masterGain.gain);

    lfo.start(now);

    activeSynths.tibetanBowl = {
      oscillators,
      gainNodes,
      lfo,
      lfoGain,
      masterGain,
    };
  } catch (err) {
    console.error("Error starting singing bowl synth:", err);
  }
}

/**
 * Stop singing bowl audio cleanly with a fadeout
 */
export function stopSingingBowl() {
  const bowl = activeSynths.tibetanBowl;
  if (!bowl) return;

  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const fadeOutTime = 1.0;

    // Fade out main master volume
    if (bowl.masterGain) {
      bowl.masterGain.gain.cancelScheduledValues(now);
      bowl.masterGain.gain.setValueAtTime(bowl.masterGain.gain.value, now);
      bowl.masterGain.gain.exponentialRampToValueAtTime(0.001, now + fadeOutTime);
    }

    // Stop and purge everything after fadeout
    setTimeout(() => {
      try {
        bowl.oscillators.forEach(osc => osc.stop());
        if (bowl.lfo) bowl.lfo.stop();
      } catch (e) {
        // Safe play
      }
    }, fadeOutTime * 1000 + 100);

    activeSynths.tibetanBowl = null;
  } catch (err) {
    console.warn("Error stopping singing bowl:", err);
    activeSynths.tibetanBowl = null;
  }
}

/**
 * Play a continuous Solfeggio Tone & Binaural Beat
 * Binaural beat is created by setting Left frequency on Left channel, Right frequency on Right channel.
 */
export function startBinauralBeats(baseFreq: number, beatFreq: number, volume: number = 0.5) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    stopBinauralBeats();

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, now);
    masterGain.gain.linearRampToValueAtTime(volume * 0.4, now + 1.5);
    masterGain.connect(ctx.destination);

    // Left oscillator node
    const oscLeft = ctx.createOscillator();
    oscLeft.type = "sine";
    oscLeft.frequency.setValueAtTime(baseFreq - beatFreq / 2, now);

    // Right oscillator node
    const oscRight = ctx.createOscillator();
    oscRight.type = "sine";
    oscRight.frequency.setValueAtTime(baseFreq + beatFreq / 2, now);

    // Stereo Panning Node to direct to specific speakers/headphones
    const pannerLeft = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const pannerRight = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

    if (pannerLeft && pannerRight) {
      pannerLeft.pan.setValueAtTime(-1, now); // 100% Left
      pannerRight.pan.setValueAtTime(1, now); // 100% Right

      oscLeft.connect(pannerLeft);
      pannerLeft.connect(masterGain);

      oscRight.connect(pannerRight);
      pannerRight.connect(masterGain);
    } else {
      // Fallback if Panner is not supported
      oscLeft.connect(masterGain);
      oscRight.connect(masterGain);
    }

    oscLeft.start(now);
    oscRight.start(now);

    activeSynths.binaural = {
      leftOsc: oscLeft,
      rightOsc: oscRight,
      stereoPannerLeft: pannerLeft,
      stereoPannerRight: pannerRight,
      masterGain,
    };
  } catch (err) {
    console.error("Error starting binaural beat:", err);
  }
}

/**
 * Stop binaural beats with fadeout
 */
export function stopBinauralBeats() {
  const bin = activeSynths.binaural;
  if (!bin) return;

  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const fadeOutTime = 0.8;

    if (bin.masterGain) {
      bin.masterGain.gain.cancelScheduledValues(now);
      bin.masterGain.gain.setValueAtTime(bin.masterGain.gain.value, now);
      bin.masterGain.gain.exponentialRampToValueAtTime(0.001, now + fadeOutTime);
    }

    setTimeout(() => {
      try {
        if (bin.leftOsc) bin.leftOsc.stop();
        if (bin.rightOsc) bin.rightOsc.stop();
      } catch (e) {
        // Safe play
      }
    }, fadeOutTime * 1000 + 100);

    activeSynths.binaural = null;
  } catch (err) {
    console.warn("Error stopping binaural beats:", err);
    activeSynths.binaural = null;
  }
}

/**
 * Play a peaceful short crystal bell sound (Campanilla de transición)
 */
export function playPeacefulChime() {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0, now);
    master.gain.linearRampToValueAtTime(0.35, now + 0.05);
    master.gain.exponentialRampToValueAtTime(0.001, now + 3.5);
    master.connect(ctx.destination);

    // Dynamic clean high frequency frequencies
    const bellFreqs = [880, 1320, 1760, 2200];
    const bellGains = [0.8, 0.4, 0.2, 0.1];

    bellFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      
      gainNode.gain.setValueAtTime(bellGains[idx], now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 3.0 / (idx + 1));

      osc.connect(gainNode);
      gainNode.connect(master);

      osc.start(now);
      osc.stop(now + 4.0);
    });
  } catch (e) {
    console.warn("Chime failed due to browser AudioContext policy:", e);
  }
}
