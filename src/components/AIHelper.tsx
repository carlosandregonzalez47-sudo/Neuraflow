/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { 
  Sparkles, 
  RefreshCw, 
  HelpCircle, 
  Volume2, 
  AlertCircle, 
  Info,
  Sliders,
  CheckCircle,
  Lightbulb
} from "lucide-react";
import { MoodLog, AIInsight, CognitiveRecord } from "../types";

interface AIHelperProps {
  logs: MoodLog[];
  cognitiveHistory: CognitiveRecord[];
  onTriggerSolfeggio: (freq: number) => void;
}

export default function AIHelper({ logs, cognitiveHistory, onTriggerSolfeggio }: AIHelperProps) {
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  const fetchAIInsights = async () => {
    if (logs.length === 0) {
      setErrorStatus("Registra al menos una bitácora neuro-emocional en la pestaña de Seguimiento para activar los consejos de Inteligencia Artificial.");
      return;
    }

    setLoading(true);
    setErrorStatus(null);

    const lastMoodLog = logs[logs.length - 1];
    const lastScores = cognitiveHistory.slice(-3); // send last 3 games

    try {
      const response = await fetch("/api/neuro-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moodLog: lastMoodLog,
          lastScores: lastScores
        }),
      });

      if (!response.ok) {
        throw new Error("Error en la conexión del servidor neurológico.");
      }

      const data = await response.json();
      setInsight(data);
    } catch (err: any) {
      console.warn("Failing back safely to rules-based local engine:", err);
      // Construct a very rich default response
      const sleepHours = lastMoodLog.sleepHours;
      const mood = lastMoodLog.mood;
      const energy = lastMoodLog.energy;

      let fallbackInsight: AIInsight = {
        guide: "Hemos activado el analizador neuronal de contingencia. Tu registro de hoy indica balances generales estables. Asegura mantener constancia en tus horas de sueño, elemento fundamental para la euthimia bipolar y el control de impulsos TDAH.",
        recommendations: [
          "Inicia terapia de frotado de Cuenco Tibetano a un ritmo lento de 136.1Hz en la pestaña de Sonidos.",
          "Establece límites visuales en tus quehaceres de hoy para no desencadenar hiperenfoque.",
          "Toma 10 minutos de luz solar directa para regular tus ritmos circadianos de melatonina."
        ],
        suggestedFrequency: 432,
        statusLevel: "balanced"
      };

      if (sleepHours < 6) {
        fallbackInsight = {
          guide: `Alerta circadiana: Registraste solo ${sleepHours} horas de sueño. En trastornos bipolares, dormir menos de 6 horas es el disparador crítico de episodios de sobreexcitación/hipomanía o irritabilidad. En el TDAH desborda la inatención frontal de manera inmediata. Es sumamente importante bajar las revoluciones hoy.`,
          recommendations: [
            "Activa hoy mismo la frecuencia de terapia sónica de 396Hz (Liberación de sobrecarga cognitivo).",
            "Cancela compras apresuradas o decisiones emocionales complejas por hoy.",
            "Evita consumir estimulantes (café, té energetizantes) después del mediodía."
          ],
          suggestedFrequency: 396,
          statusLevel: "alert-critical"
        };
      } else if (mood >= 8 || energy >= 8) {
        fallbackInsight = {
          guide: "Monitoreo de estado elevado: Detectamos que tu nivel de energía o ánimo está en el espectro excitado (8/10). En el espectro TDAH y Bipolar, esto puede ser una ráfaga de hiperactividad dopaminérgica o el inicio de una fase hipomaníaca. Concéntrate en anclas físicas y motoras lentas.",
          recommendations: [
            "Haz el ejercicio de secuencias de ritmo lumínicas para desacelerar tus pensamientos.",
            "Toma una pausa atencional de 15 minutos en un espacio con baja iluminación.",
            "Utiliza la frecuencia de 432Hz para inducir coherencia sintonizada en tus hemisferios cerebrales."
          ],
          suggestedFrequency: 432,
          statusLevel: "action-required"
        };
      } else if (mood <= 3) {
        fallbackInsight = {
          guide: "Monitoreo de fase de ánimo bajo: Tu registro reporta niveles de ánimo bajos (depresión o letargo). El cerebro baja la velocidad y la rumiación de culpa es común. No te autoexijas terminar listas gigantes hoy.",
          recommendations: [
            "Pon un cuenco continuo a 136.1 Hz a volumen medio-bajo y recuéstate por 10 minutos.",
            "Escribe en papel 2 tareas menores y realízalas con la técnica de los 10 minutos.",
            "Sintoniza frecuencia de 396 Hz para aliviar el peso emocional y de rumiación."
          ],
          suggestedFrequency: 396,
          statusLevel: "action-required"
        };
      }

      setInsight(fallbackInsight);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAIInsights();
  }, [logs]); // Re-fetch when logs update

  const handleActivateSolfeggio = (freq: number) => {
    onTriggerSolfeggio(freq);
    alert(`¡Se ha configurado y encendido la frecuencia sónica de ${freq} Hz en la pestaña de Sonidos! Colócate tus auriculares.`);
  };

  return (
    <div id="ai_insights_panel" className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 border border-indigo-950 rounded-2xl p-6 text-white shadow-xl flex flex-col justify-between">
      
      <div className="space-y-4">
        
        {/* Header content */}
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1 px-2.5 bg-indigo-500/20 border border-indigo-500/30 rounded-full text-[10px] font-bold text-indigo-400 tracking-wider uppercase font-mono flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-300 animate-pulse" /> Gemini AI Engine
              </span>
            </div>
            <h3 className="text-xl font-extrabold tracking-tight pt-1"> Guía Diaria de Ajuste Neuronal</h3>
            <p className="text-xs text-indigo-200/60 leading-relaxed">
              Análisis cognitivo detallado de tus patrones hormonales y rendimiento para reducir brotes y optimizar el enfoque.
            </p>
          </div>

          <button
            id="btn_refresh_ai_insights"
            disabled={loading}
            onClick={fetchAIInsights}
            className="p-2 border border-indigo-950/50 bg-indigo-950/20 hover:bg-indigo-950/50 rounded-xl transition-all"
            title="Actualizar Diagnóstico"
          >
            <RefreshCw className={`w-4 h-4 text-indigo-300 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {/* Diagnostic display cases */}
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center space-y-3">
            <span className="h-6 w-6 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-indigo-200/50 font-mono">Codificando resonancias neuronales de Gemini...</span>
          </div>
        ) : errorStatus ? (
          <div className="py-8 text-center max-w-md mx-auto space-y-3">
            <p className="text-xs text-indigo-200/70 leading-relaxed bg-indigo-950/30 border border-indigo-900/50 p-4 rounded-xl">
              {errorStatus}
            </p>
          </div>
        ) : insight ? (
          <div className="space-y-5" id="ai_insights_content">
            
            {/* Status indicators */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-indigo-200/50 font-semibold uppercase tracking-wider font-mono">Estado Neurológico:</span>
              <span className={`text-[10px] py-1 px-3 rounded-full font-bold uppercase border tracking-wider font-mono ${
                insight.statusLevel === "balanced" 
                  ? "bg-teal-500/10 border-teal-500/20 text-teal-400" 
                  : insight.statusLevel === "action-required"
                    ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                    : "bg-rose-500/10 border-rose-500/20 text-rose-400 animate-pulse"
              }`}>
                {insight.statusLevel === "balanced" ? "✓ Estable (-Eutimia)" : insight.statusLevel === "action-required" ? "⚠️ Regulación Necesaria" : "🚨 Disrupción Crítica"}
              </span>
            </div>

            {/* AI Guide Paragraph */}
            <div className="p-4 bg-indigo-950/20 border border-indigo-900/30 rounded-xl backdrop-blur-md">
              <p className="text-xs text-indigo-100 leading-relaxed font-sans first-letter:text-xl first-letter:font-bold">
                {insight.guide}
              </p>
            </div>

            {/* List recommendations */}
            <div className="space-y-2.5">
              <span className="text-xs text-indigo-200/50 font-semibold uppercase tracking-wider font-mono flex items-center gap-1">
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" /> Ejercicios Sugeridos para Hoy:
              </span>
              <ul className="space-y-1.5" id="ai_suggested_recommendations">
                {insight.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-indigo-100">
                    <span className="w-1.5 h-1.5 bg-amber-400 rounded-full mt-2 shrink-0 shadow-[0_0_6px_#f59e0b]" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Suggested Solfeggio Action */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-indigo-950/40 border border-indigo-900/40 p-4 rounded-xl">
              <div>
                <span className="text-[10px] font-mono text-indigo-300 block font-semibold">Terapia Sónica Sintonizada</span>
                <span className="text-sm font-extrabold text-white block mt-0.5">Frecuencia Solfeggio de {insight.suggestedFrequency} Hz</span>
              </div>
              <button
                id="btn_activate_solfeggio_therapy"
                onClick={() => handleActivateSolfeggio(insight.suggestedFrequency)}
                className="py-2.5 px-4 bg-indigo-500 hover:bg-indigo-600 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all shadow-[0_0_12px_rgba(99,102,241,0.4)] hover:shadow-indigo-500/50 shrink-0"
              >
                <Volume2 className="w-4 h-4" /> Activar Terapia Sugerida
              </button>
            </div>

          </div>
        ) : (
          <div className="text-center py-12 text-xs text-indigo-200/40">
            Registra una bitácora o presiona el botón para consultar tu estado neuro-emocional.
          </div>
        )}

      </div>
    </div>
  );
}
