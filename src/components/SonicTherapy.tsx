/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Play, 
  Square, 
  HelpCircle, 
  Volume2, 
  BellRing, 
  Sparkles, 
  Disc, 
  Sliders, 
  Compass,
  AlertCircle
} from "lucide-react";
import { 
  playBowlStrike, 
  startSingingBowl, 
  stopSingingBowl, 
  startBinauralBeats, 
  stopBinauralBeats,
  playPeacefulChime
} from "../audioEngine";

export default function SonicTherapy() {
  const [bowlActive, setBowlActive] = useState(false);
  const [bowlFrequency, setBowlFrequency] = useState(136.1); // default Ohm frequency
  const [bowlIntensity, setBowlIntensity] = useState(0.5);

  const [binauralActive, setBinauralActive] = useState(false);
  const [binauralBase, setBinauralBase] = useState(432); // default balancing note
  const [binauralBeat, setBinauralBeat] = useState(6); // Theta (6Hz) for ADHD stability
  const [binauralVolume, setBinauralVolume] = useState(0.4);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const rippleRadius = useRef<number[]>([]);
  const rippleAlpha = useRef<number[]>([]);

  // Toggle Continuous Singing Bowl
  const handleToggleBowl = () => {
    if (bowlActive) {
      stopSingingBowl();
      setBowlActive(false);
    } else {
      startSingingBowl(bowlFrequency, bowlIntensity);
      setBowlActive(true);
      // Trigger a ripple
      addRipple();
    }
  };

  // Strike Tibetan Bowl singly
  const handleStrikeBowl = (freq?: number) => {
    const f = freq || bowlFrequency;
    playBowlStrike(f);
    addRipple();
  };

  // Toggle Binaural Beats
  const handleToggleBinaural = () => {
    if (binauralActive) {
      stopBinauralBeats();
      setBinauralActive(false);
    } else {
      startBinauralBeats(binauralBase, binauralBeat, binauralVolume);
      setBinauralActive(true);
    }
  };

  // Dynamic values adjustment if playing
  useEffect(() => {
    if (bowlActive) {
      startSingingBowl(bowlFrequency, bowlIntensity);
    }
  }, [bowlFrequency, bowlIntensity]);

  useEffect(() => {
    if (binauralActive) {
      startBinauralBeats(binauralBase, binauralBeat, binauralVolume);
    }
  }, [binauralBase, binauralBeat, binauralVolume]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      stopSingingBowl();
      stopBinauralBeats();
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  // Initialize Canvas Visualizer for Tibetan Bowl
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Reset dimensions
    canvas.width = canvas.parentElement?.clientWidth || 360;
    canvas.height = 240;

    let angle = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const baseRadius = 55;

      // Draw background ambient glow
      const gradGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 110);
      gradGlow.addColorStop(0, bowlActive ? "rgba(20, 184, 166, 0.15)" : "rgba(30, 41, 59, 0.05)");
      gradGlow.addColorStop(1, "transparent");
      ctx.fillStyle = gradGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 110, 0, Math.PI * 2);
      ctx.fill();

      // Update and draw ripple circles
      for (let i = 0; i < rippleRadius.current.length; i++) {
        rippleRadius.current[i] += bowlActive ? 1.5 : 2.5; // expansion speed
        rippleAlpha.current[i] -= 0.015; // fade out

        if (rippleAlpha.current[i] <= 0) {
          rippleRadius.current.splice(i, 1);
          rippleAlpha.current.splice(i, 1);
          i--;
          continue;
        }

        ctx.strokeStyle = `rgba(45, 212, 191, ${rippleAlpha.current[i]})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, rippleRadius.current[i], 0, Math.PI * 2);
        ctx.stroke();

        // Draw sub-overtone ripples
        ctx.strokeStyle = `rgba(245, 158, 11, ${rippleAlpha.current[i] * 0.4})`;
        ctx.beginPath();
        ctx.arc(cx, cy, rippleRadius.current[i] * 1.35, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw singing bowl visual representation
      ctx.shadowBlur = bowlActive ? 25 : 5;
      ctx.shadowColor = bowlActive ? "rgba(45, 212, 191, 0.6)" : "transparent";

      // Vibrational distortion when singing
      let activeOffset = 0;
      if (bowlActive) {
        angle += 0.15;
        activeOffset = Math.sin(angle) * (1.5 + bowlIntensity * 3.5);
      }

      ctx.fillStyle = "#f59e0b"; // bronze gold color
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius + activeOffset, 0, Math.PI, false); // Bottom bowl
      ctx.lineTo(cx - baseRadius - activeOffset, cy - 10);
      ctx.quadraticCurveTo(cx, cy - 25 + activeOffset, cx + baseRadius + activeOffset, cy - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rim decoration
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - baseRadius - activeOffset, cy - 10);
      ctx.quadraticCurveTo(cx, cy - 23 + activeOffset, cx + baseRadius + activeOffset, cy - 10);
      ctx.stroke();

      // Reset shadows
      ctx.shadowBlur = 0;

      // Draw mallet rubbing indicator
      if (bowlActive) {
        const mx = cx + Math.cos(angle * 0.4) * (baseRadius + 5);
        const my = cy + Math.sin(angle * 0.4) * (baseRadius + 5) - 10;
        
        ctx.fillStyle = "#78350f"; // wood mallet
        ctx.beginPath();
        ctx.arc(mx, my, 8 + bowlIntensity * 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(mx, my, 12, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Instruction cue
      ctx.fillStyle = "#94a3b8";
      ctx.font = "12px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(bowlActive ? "Cantando..." : "Haz clic para hacer sonar", cx, cy + 85);

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [bowlActive, bowlIntensity]);

  const addRipple = () => {
    rippleRadius.current.push(55);
    rippleAlpha.current.push(1.0);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    const distance = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
    
    // Play sound based on tap position or random pitch
    if (distance < 120) {
      // Deeper near center, higher pitched near rim
      const factor = Math.min(Math.max(distance / 55, 0.4), 1.8);
      const calcFreq = bowlFrequency * (1 / factor);
      handleStrikeBowl(calcFreq);
    }
  };

  return (
    <div id="sonic_therapy_section" className="space-y-6">
      {/* Visualizer & Strike Button */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div id="bowl_visualizer_card" className="md:col-span-7 bg-slate-900 border border-slate-850 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse" />
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-widest font-mono">
              Resonancia Tibetana
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center pt-6">
            <canvas 
              id="bowl_resonance_canvas"
              ref={canvasRef} 
              onClick={handleCanvasClick}
              className="cursor-pointer max-w-full rounded-lg"
            />
          </div>

          <div className="flex justify-center gap-2 mt-2">
            <button
              id="btn_strike_136"
              onClick={() => handleStrikeBowl(136.1)}
              className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-amber-400 font-mono text-xs rounded-full border border-slate-700 hover:border-amber-500 transition-all flex items-center gap-1.5"
            >
              <Disc className="w-3.5 h-3.5" /> Earth Ohm (136.1 Hz)
            </button>
            <button
              id="btn_strike_220"
              onClick={() => handleStrikeBowl(220)}
              className="py-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-teal-400 font-mono text-xs rounded-full border border-slate-700 hover:border-teal-500 transition-all flex items-center gap-1.5"
            >
              <Disc className="w-3.5 h-3.5" /> Sol (220 Hz)
            </button>
          </div>
        </div>

        {/* Singing Bowl Controls */}
        <div id="bowl_controls_card" className="md:col-span-5 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Compass className="w-5 h-5 text-amber-500" />
                  Cuenco Continuo
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Genera una vibración metálica constante ideal para anclar pensamientos acelerados y calmar la hiperactividad del TDAH.
                </p>
              </div>
            </div>

            {/* Freq selection slider */}
            <div className="space-y-1.5 pt-2">
              <div className="flex justify-between text-xs text-slate-600 font-medium">
                <span>Frecuencia Base Bronce</span>
                <span className="font-mono text-amber-600 font-semibold">{bowlFrequency.toFixed(1)} Hz</span>
              </div>
              <input
                id="range_bowl_frequency"
                type="range"
                min="110"
                max="280"
                step="0.5"
                value={bowlFrequency}
                onChange={(e) => setBowlFrequency(parseFloat(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>110 Hz (Peltre pesado)</span>
                <span>280 Hz (Cristal claro)</span>
              </div>
            </div>

            {/* Intensity Selection */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-600 font-medium">
                <span>Firmeza de Frotado (Fuerza)</span>
                <span className="font-mono text-teal-600 font-semibold">{(bowlIntensity * 100).toFixed(0)}%</span>
              </div>
              <input
                id="range_bowl_intensity"
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={bowlIntensity}
                onChange={(e) => setBowlIntensity(parseFloat(e.target.value))}
                className="w-full accent-teal-500 cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-6 space-y-2">
            <button
              id="btn_toggle_singing_bowl"
              onClick={handleToggleBowl}
              className={`w-full py-3 px-4 rounded-xl font-medium tracking-wide transition-all shadow-sm flex items-center justify-center gap-2 ${
                bowlActive 
                  ? "bg-amber-500 hover:bg-amber-600 text-white animate-pulse" 
                  : "bg-slate-800 hover:bg-slate-900 text-white"
              }`}
            >
              {bowlActive ? (
                <>
                  <Square className="w-4 h-4 fill-white" />
                  Detener Frotado
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  Iniciar Terapia de Cuenco
                </>
              )}
            </button>

            <button
              id="btn_trigger_one_strike"
              onClick={() => handleStrikeBowl(bowlFrequency)}
              className="w-full py-2 px-4 rounded-xl border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-medium text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <BellRing className="w-3.5 h-3.5 text-amber-500" />
              Golpe Seco de Campana
            </button>
          </div>
        </div>
      </div>

      {/* Solfeggio & Binaural Beat Module */}
      <div id="binaural_panner_card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-rose-50/50 mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Sliders className="w-5 h-5 text-teal-500" />
              Frecuencias Binaurales Estéreo
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Requieren <span className="font-semibold text-teal-600">auriculares</span>. Al enviar frecuencias ligeramente distintas a cada oído, el cerebro sincroniza sus ondas en estados de alta atención (TDAH) o relajación emocional (Bipolaridad).
            </p>
          </div>
          <div>
            <button
              id="btn_toggle_binaural"
              onClick={handleToggleBinaural}
              className={`py-3 px-6 rounded-xl font-medium shadow-sm transition-all flex items-center gap-2 ${
                binauralActive 
                  ? "bg-teal-500 hover:bg-teal-600 text-white" 
                  : "bg-slate-800 hover:bg-slate-900 text-white"
              }`}
            >
              {binauralActive ? (
                <>
                  <Square className="w-4 h-4 fill-white" /> Detener Binaural
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" /> Iniciar Onda Binaural
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Solfeggio Pitch Selection */}
          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-600">
              <span>Solfeggio Base (Canal Izquierdo)</span>
              <span className="bg-slate-100 font-mono font-bold px-2 py-0.5 rounded text-teal-600">{binauralBase} Hz</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                id="btn_solfeggio_396"
                onClick={() => setBinauralBase(396)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  binauralBase === 396 
                    ? "border-teal-500 bg-teal-50/50 text-teal-800 font-bold" 
                    : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
                }`}
              >
                <div className="font-mono text-xs text-slate-500">396 Hz</div>
                <div className="text-[10px] font-bold mt-1">Calmar Miedos</div>
                <div className="text-[9px] text-slate-400 mt-0.5 leading-tight">Ideal en fases depresivas.</div>
              </button>

              <button
                id="btn_solfeggio_432"
                onClick={() => setBinauralBase(432)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  binauralBase === 432 
                    ? "border-teal-500 bg-teal-50/50 text-teal-800 font-bold" 
                    : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
                }`}
              >
                <div className="font-mono text-xs text-slate-500">432 Hz</div>
                <div className="text-[10px] font-bold mt-1">Armonía / Bipolar</div>
                <div className="text-[9px] text-slate-400 mt-0.5 leading-tight">Perfecto para balancear ciclos de humor.</div>
              </button>

              <button
                id="btn_solfeggio_528"
                onClick={() => setBinauralBase(528)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  binauralBase === 528 
                    ? "border-teal-500 bg-teal-50/50 text-teal-800 font-bold" 
                    : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
                }`}
              >
                <div className="font-mono text-xs text-slate-500">528 Hz</div>
                <div className="text-[10px] font-bold mt-1">Mente Clara / TDAH</div>
                <div className="text-[9px] text-slate-400 mt-0.5 leading-tight">Fomenta el enfoque y memoria de trabajo.</div>
              </button>
            </div>

            <div className="space-y-1 shadow-inner bg-slate-50 p-3 rounded-xl border border-slate-100 flex items-start gap-2 text-xs text-slate-500">
              <AlertCircle className="w-4 h-4 text-teal-500 shrink-0 mt-0.5" />
              <span>Solfeggio equilibra los hemisferios cerebrales y estabiliza el estrés simpático del cuerpo, reduciendo la fatiga atencional.</span>
            </div>
          </div>

          {/* Brainwave Offset Selection */}
          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs font-semibold text-slate-600">
              <span>Frecuencia Diferencial Binaural (Ondas)</span>
              <span className="bg-slate-100 font-mono font-bold px-2 py-0.5 rounded text-amber-600">{binauralBeat} Hz ({
                binauralBeat <= 4 ? "Delta" : binauralBeat <= 7 ? "Theta" : binauralBeat <= 12 ? "Alpha" : "Beta"
              })</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                id="btn_beat_theta"
                onClick={() => setBinauralBeat(6)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  binauralBeat === 6 
                    ? "border-amber-500 bg-amber-50/50 text-amber-800 font-bold" 
                    : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
                }`}
              >
                <div className="font-mono text-xs text-slate-500">6 Hz (Theta)</div>
                <div className="text-[10px] font-bold mt-1">Calma Atenta</div>
                <div className="text-[9px] text-slate-400 mt-0.5 leading-tight">Combate la inatención y distracción del TDAH.</div>
              </button>

              <button
                id="btn_beat_alpha"
                onClick={() => setBinauralBeat(10)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  binauralBeat === 10 
                    ? "border-amber-500 bg-amber-50/50 text-amber-800 font-bold" 
                    : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
                }`}
              >
                <div className="font-mono text-xs text-slate-500">10 Hz (Alpha)</div>
                <div className="text-[10px] font-bold mt-1">Regulación</div>
                <div className="text-[9px] text-slate-400 mt-0.5 leading-tight">Estabiliza la rumiación de ánimo bipolar.</div>
              </button>

              <button
                id="btn_beat_beta"
                onClick={() => setBinauralBeat(15)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  binauralBeat === 15 
                    ? "border-amber-500 bg-amber-50/50 text-amber-800 font-bold" 
                    : "border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-700"
                }`}
              >
                <div className="font-mono text-xs text-slate-500">15 Hz (Beta)</div>
                <div className="text-[10px] font-bold mt-1">Foco Activo</div>
                <div className="text-[9px] text-slate-400 mt-0.5 leading-tight">Para resolver tareas complejas de estudio o lógica.</div>
              </button>
            </div>

            {/* Binaural Volume */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs text-slate-500 font-medium">
                <span>Volumen Sónica General</span>
                <span className="font-mono font-semibold text-slate-700">{(binauralVolume * 100).toFixed(0)}%</span>
              </div>
              <input
                id="range_binaural_volume"
                type="range"
                min="0.1"
                max="0.9"
                step="0.05"
                value={binauralVolume}
                onChange={(e) => setBinauralVolume(parseFloat(e.target.value))}
                className="w-full accent-teal-500 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
