/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import { 
  Play, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  BrainCircuit, 
  Gamepad2, 
  Award,
  Zap,
  Info
} from "lucide-react";
import { playPeacefulChime, playBowlStrike } from "../audioEngine";
import { CognitiveRecord } from "../types";

interface CognitiveGamesProps {
  onRecordGameResult: (result: CognitiveRecord) => void;
}

const STROOP_WORDS = [
  { text: "RED", display: "ROJO", hex: "#ef4444", colorName: "rojo" },
  { text: "BLUE", display: "AZUL", hex: "#3b82f6", colorName: "azul" },
  { text: "GREEN", display: "VERDE", hex: "#10b981", colorName: "verde" },
  { text: "AMBER", display: "AMARILLO", hex: "#eab308", colorName: "amarillo" }
];

export default function CognitiveGames({ onRecordGameResult }: CognitiveGamesProps) {
  const [activeTab, setActiveTab] = useState<"stroop" | "sequence">("stroop");

  // Game 1: Stroop Test State
  const [stroopPhase, setStroopPhase] = useState<"not-started" | "playing" | "summary">("not-started");
  const [stroopWord, setStroopWord] = useState(STROOP_WORDS[0]);
  const [stroopInkColor, setStroopInkColor] = useState(STROOP_WORDS[0]); // color representing the ink
  const [stroopScore, setStroopScore] = useState(0);
  const [stroopAttempts, setStroopAttempts] = useState(0);
  const [stroopCorrect, setStroopCorrect] = useState(0);
  const [stroopTimer, setStroopTimer] = useState(30); // 30 seconds game
  const stroopIntervalRef = useRef<number | null>(null);

  // Game 2: Soothing Pattern Sequence State
  const [seqPhase, setSeqPhase] = useState<"not-started" | "showing" | "playing" | "summary">("not-started");
  const [seqLevel, setSeqLevel] = useState(1);
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerSequence, setPlayerSequence] = useState<number[]>([]);
  const [seqActivePad, setSeqActivePad] = useState<number | null>(null);
  const [seqScores, setSeqScores] = useState(0);

  const pads = [
    { id: 0, color: "bg-teal-500", activeColor: "bg-teal-300 ring-4 ring-teal-200", sound: 432 },
    { id: 1, color: "bg-amber-500", activeColor: "bg-amber-300 ring-4 ring-amber-200", sound: 528 },
    { id: 2, color: "bg-indigo-500", activeColor: "bg-indigo-300 ring-4 ring-indigo-200", sound: 396 },
    { id: 3, color: "bg-rose-500", activeColor: "bg-rose-300 ring-4 ring-rose-200", sound: 639 }
  ];

  // --- STROOP TEST LOGIC ---
  const generateNewStroopItem = () => {
    const randomWordIdx = Math.floor(Math.random() * STROOP_WORDS.length);
    const randomInkIdx = Math.floor(Math.random() * STROOP_WORDS.length);
    setStroopWord(STROOP_WORDS[randomWordIdx]);
    setStroopInkColor(STROOP_WORDS[randomInkIdx]);
  };

  const startStroopGame = () => {
    setStroopScore(0);
    setStroopAttempts(0);
    setStroopCorrect(0);
    setStroopTimer(30);
    setStroopPhase("playing");
    generateNewStroopItem();
    playPeacefulChime();

    if (stroopIntervalRef.current) clearInterval(stroopIntervalRef.current);
    stroopIntervalRef.current = window.setInterval(() => {
      setStroopTimer((prev) => {
        if (prev <= 1) {
          endStroopGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const endStroopGame = () => {
    if (stroopIntervalRef.current) {
      clearInterval(stroopIntervalRef.current);
      stroopIntervalRef.current = null;
    }
    setStroopPhase("summary");
    playBowlStrike(136.1);

    // Save score event
    const totalAttempts = stroopAttempts;
    const finalAccuracy = totalAttempts > 0 ? Math.round((stroopCorrect / totalAttempts) * 100) : 0;
    
    onRecordGameResult({
      id: Math.random().toString(36).substring(7),
      date: new Date().toISOString().split("T")[0],
      gameType: "stroop",
      score: stroopScore,
      accuracy: finalAccuracy,
      timeSpentSeconds: 30
    });
  };

  const handleStroopAnswer = (answerColorName: string) => {
    const isCorrect = answerColorName === stroopInkColor.colorName;
    setStroopAttempts((prev) => prev + 1);
    
    if (isCorrect) {
      setStroopCorrect((prev) => prev + 1);
      setStroopScore((prev) => prev + 10);
      playPeacefulChime();
    } else {
      // Small visual flash could act as penalty or simply no points
      setStroopScore((prev) => Math.max(0, prev - 5)); // prevent gaming
    }
    generateNewStroopItem();
  };

  useEffect(() => {
    return () => {
      if (stroopIntervalRef.current) clearInterval(stroopIntervalRef.current);
    };
  }, []);


  // --- SEQUENCE GAME LOGIC ---
  const startSequenceGame = () => {
    setSeqLevel(1);
    setSeqScores(0);
    setPlayerSequence([]);
    const initialSeq = [Math.floor(Math.random() * 4)];
    setSequence(initialSeq);
    setSeqPhase("showing");
    playSequence(initialSeq);
  };

  const playSequence = async (seqArray: number[]) => {
    setSeqPhase("showing");
    for (let i = 0; i < seqArray.length; i++) {
      // Pause
      await new Promise((r) => setTimeout(r, 450));
      const padIdx = seqArray[i];
      setSeqActivePad(padIdx);
      // Trigger corresponding relaxing sound
      playBowlStrike(pads[padIdx].sound);
      await new Promise((r) => setTimeout(r, 450));
      setSeqActivePad(null);
    }
    setSeqPhase("playing");
    setPlayerSequence([]);
  };

  const handlePadClick = (padIdx: number) => {
    if (seqPhase !== "playing") return;
    
    playBowlStrike(pads[padIdx].sound);
    setSeqActivePad(padIdx);
    setTimeout(() => setSeqActivePad(null), 250);

    const nextPlayerSeq = [...playerSequence, padIdx];
    setPlayerSequence(nextPlayerSeq);

    // Verify
    const currentStepIndex = nextPlayerSeq.length - 1;
    if (nextPlayerSeq[currentStepIndex] !== sequence[currentStepIndex]) {
      // Wrong sequence
      playBowlStrike(110); // deep strike signal
      setSeqPhase("summary");
      
      // Save results
      onRecordGameResult({
        id: Math.random().toString(36).substring(7),
        date: new Date().toISOString().split("T")[0],
        gameType: "sequence",
        score: seqScores,
        accuracy: Math.round(Math.min((seqLevel / 10) * 100, 100)),
        timeSpentSeconds: seqLevel * 3
      });
      return;
    }

    // Finished current level sequence
    if (nextPlayerSeq.length === sequence.length) {
      setSeqScores((p) => p + seqLevel * 10);
      const nextLevel = seqLevel + 1;
      setSeqLevel(nextLevel);
      setPlayerSequence([]);
      
      const newSequence = [...sequence, Math.floor(Math.random() * 4)];
      setSequence(newSequence);
      
      setTimeout(() => {
        playSequence(newSequence);
      }, 1000);
    }
  };

  return (
    <div id="cognitive_games_section" className="space-y-6">
      <div className="flex border-b border-slate-100 pb-2 gap-4">
        <button
          id="tab_stroop"
          onClick={() => {
            setActiveTab("stroop");
            setStroopPhase("not-started");
          }}
          className={`pb-2 px-1 text-sm font-semibold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === "stroop" 
              ? "border-amber-500 text-slate-800" 
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <Gamepad2 className="w-4 h-4" /> Neuro-Atención (Inhibición / Stroop)
        </button>

        <button
          id="tab_sequence"
          onClick={() => {
            setActiveTab("sequence");
            setSeqPhase("not-started");
          }}
          className={`pb-2 px-1 text-sm font-semibold transition-all border-b-2 flex items-center gap-2 ${
            activeTab === "sequence" 
              ? "border-teal-500 text-slate-800" 
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          <BrainCircuit className="w-4 h-4" /> Secuencia Rítmica (Foco y Calma)
        </button>
      </div>

      {/* STROOP TEST VIEW */}
      {activeTab === "stroop" && (
        <div id="game_stroop_container" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          {stroopPhase === "not-started" && (
            <div className="text-center py-8 max-w-lg mx-auto space-y-4">
              <div className="mx-auto w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center">
                <BrainCircuit className="w-6 h-6 text-amber-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Entrenamiento de Inhibición Ejecutiva</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                El Test de Stroop entrena el control de impulsos (frontal) estimulando la concentración selectiva. 
                Deberás ignorar la palabra textual escrita y presionar <span className="font-semibold text-amber-600">el color de la tinta con la que está pintada</span> tan rápido como puedas.
              </p>
              <div className="flex items-center gap-2 justify-center py-2 text-[11px] text-slate-400 bg-slate-50 rounded-lg p-2 font-medium">
                <Info className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Altamente recomendado para calmar la dispersión atencional del TDAH.</span>
              </div>
              <button
                id="btn_start_stroop"
                onClick={startStroopGame}
                className="py-3 px-8 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-xl transition-all shadow-sm flex items-center gap-2 mx-auto"
              >
                <Play className="w-4 h-4 fill-white" /> Comenzar Ejercicio (30s)
              </button>
            </div>
          )}

          {stroopPhase === "playing" && (
            <div className="space-y-6 max-w-lg mx-auto">
              <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500 font-semibold" />
                  <span className="text-xs text-slate-500">Puntaje:</span>
                  <span className="font-mono font-bold text-slate-800 text-sm">{stroopScore}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-slate-500">Aciertos:</span>
                  <span className="font-mono font-bold text-slate-800 text-sm">{stroopCorrect}/{stroopAttempts}</span>
                </div>
                <div className="text-xs font-mono font-bold text-rose-500 bg-rose-50 px-2.5 py-1 rounded-full animate-pulse border border-rose-100">
                  {stroopTimer} s
                </div>
              </div>

              {/* STROOP TARGET GAME WORD */}
              <div id="stroop_target_word" className="py-12 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center text-center shadow-inner relative overflow-hidden">
                <div className="absolute top-2 left-2 text-[9px] font-mono font-bold uppercase tracking-widest text-slate-500">
                  ¿Cuál es el color de tinta?
                </div>
                <span 
                  className="text-4xl font-extrabold tracking-widest uppercase filter drop-shadow-md select-none"
                  style={{ color: stroopInkColor.hex }}
                >
                  {stroopWord.display}
                </span>
              </div>

              {/* OPTIONS BUTTONS */}
              <div className="grid grid-cols-2 gap-3" id="stroop_options">
                {STROOP_WORDS.map((item) => (
                  <button
                    key={item.colorName}
                    id={`btn_answer_${item.colorName}`}
                    onClick={() => handleStroopAnswer(item.colorName)}
                    className="py-4 px-6 border border-slate-100 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 rounded-xl font-bold text-sm text-slate-700 transition-all text-center flex justify-center items-center gap-2 hover:border-slate-300 shadow-sm"
                  >
                    <span className="w-3.5 h-3.5 rounded-full inline-block" style={{ backgroundColor: item.hex }} />
                    {item.display}
                  </button>
                ))}
              </div>
            </div>
          )}

          {stroopPhase === "summary" && (
            <div className="text-center py-8 max-w-md mx-auto space-y-4">
              <div className="mx-auto w-12 h-12 bg-teal-50 rounded-full flex items-center justify-center">
                <Award className="w-6 h-6 text-teal-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">¡Sesión de Atención Completada!</h3>
              <p className="text-xs text-slate-500">
                Has ejercitado tu centro frontal de atención con éxito. Sigue tomando pequeñas pausas de hiperenfoque.
              </p>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="text-center border-r border-slate-200">
                  <div className="text-2xl font-bold font-mono text-slate-800">{stroopScore}</div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Puntos</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold font-mono text-slate-800">
                    {stroopAttempts > 0 ? `${Math.round((stroopCorrect / stroopAttempts) * 100)}%` : "0%"}
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Precisión</div>
                </div>
              </div>

              <div className="flex gap-2 justify-center">
                <button
                  id="btn_replay_stroop"
                  onClick={startStroopGame}
                  className="py-2.5 px-6 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-xl transition-all shadow-sm flex items-center gap-1.5 text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Jugar de nuevo
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SEQUENCE PATTERN GAME VIEW */}
      {activeTab === "sequence" && (
        <div id="game_sequence_container" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
          {seqPhase === "not-started" && (
            <div className="text-center py-8 max-w-lg mx-auto space-y-4">
              <div className="mx-auto w-12 h-12 bg-teal-50 rounded-full flex items-center justify-center">
                <BrainCircuit className="w-6 h-6 text-teal-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Secuencia Armónica de Vibración</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Este ejercicio fonocognitivo reproduce sonidos suaves de cuencos tibetanos y campanas en orden. 
                Deberás observar con calma el patrón lumínico y repetirlo exactamente. 
                Ayuda a bajar el ritmo cardíaco, estabiliza episodios bipolares ansiosos y estimula la memoria rítmica a corto plazo.
              </p>
              <div className="flex items-center gap-2 justify-center py-2 text-[11px] text-slate-400 bg-slate-50 rounded-lg p-2 font-medium">
                <Info className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                <span>Ejercita el hemisferio derecho para anclar pensamientos redundantes de ansiedad.</span>
              </div>
              <button
                id="btn_start_sequence"
                onClick={startSequenceGame}
                className="py-3 px-8 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-xl transition-all shadow-sm flex items-center gap-2 mx-auto"
              >
                <Play className="w-4 h-4 fill-white" /> Comenzar Secuencia
              </button>
            </div>
          )}

          {(seqPhase === "showing" || seqPhase === "playing") && (
            <div className="space-y-6 max-w-md mx-auto">
              <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="flex items-center gap-1">
                  <span className="text-xs text-slate-500">Nivel de Secuencia:</span>
                  <span className="font-mono font-bold text-teal-600 text-sm">Nivel {seqLevel}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-xs text-slate-500">Puntos:</span>
                  <span className="font-mono font-bold text-slate-800 text-sm">{seqScores}</span>
                </div>
                <div className={`text-xs px-2.5 py-1 rounded-full font-bold border ${
                  seqPhase === "showing" 
                    ? "text-amber-600 bg-amber-50 border-amber-100" 
                    : "text-teal-600 bg-teal-50 border-teal-100"
                }`}>
                  {seqPhase === "showing" ? "Observa y Escucha" : "Tu turno"}
                </div>
              </div>

              {/* 2X2 COLOR PAD GRID */}
              <div className="grid grid-cols-2 gap-4 max-w-[280px] mx-auto py-4" id="sequence_pads">
                {pads.map((pad) => (
                  <button
                    key={pad.id}
                    id={`pad_sequence_${pad.id}`}
                    disabled={seqPhase !== "playing"}
                    onClick={() => handlePadClick(pad.id)}
                    className={`w-32 h-32 rounded-3xl transition-all duration-150 relative overflow-hidden border ${
                      seqActivePad === pad.id 
                        ? `${pad.activeColor} scale-105 border-transparent shadow` 
                        : `${pad.color} border-slate-200 hover:opacity-90`
                    } shadow-md`}
                  >
                    <div className="absolute inset-0 bg-radial-glow opacity-10" />
                    {/* Floating circular mandala design inside */}
                    <div className="absolute inset-4 rounded-full border border-white/20 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full border border-white/10" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {seqPhase === "summary" && (
            <div className="text-center py-8 max-w-md mx-auto space-y-4">
              <div className="mx-auto w-12 h-12 bg-rose-50 rounded-full flex items-center justify-center">
                <XCircle className="w-6 h-6 text-rose-500" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Vibración Desfasada</h3>
              <p className="text-xs text-slate-500">
                La secuencia se ha desestabilizado en el nivel <span className="font-semibold text-rose-500">{seqLevel}</span>. 
                No hay problema, el error es parte primordial del adiestramiento cognitivo. ¡Vuelve a calmar tu mente e inténtalo!
              </p>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="text-center border-r border-slate-200">
                  <div className="text-2xl font-bold font-mono text-slate-800">{seqScores}</div>
                  <div className="text-[10px] text-slate-400 mt-1">Puntos Ganados</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold font-mono text-slate-800">Nivel {seqLevel}</div>
                  <div className="text-[10px] text-slate-400 mt-1">Nivel Alcanzado</div>
                </div>
              </div>

              <div className="flex gap-2 justify-center">
                <button
                  id="btn_replay_sequence"
                  onClick={startSequenceGame}
                  className="py-2.5 px-6 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-xl transition-all shadow-sm flex items-center gap-1.5 text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reintentar Secuencia
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
