/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Smile, 
  Moon, 
  Target, 
  Activity, 
  Zap, 
  ChevronRight, 
  Calendar,
  AlertTriangle,
  FileText,
  BadgeAlert,
  Heading
} from "lucide-react";
import { MoodLog } from "../types";

interface MoodTrackerProps {
  logs: MoodLog[];
  onAddLog: (newLog: Omit<MoodLog, "id" | "date" | "epoch">) => void;
}

const AVAILABLE_TRIGGERS = [
  { id: "cafeina", label: "☕ Cafeína" },
  { id: "estres", label: "⚡ Estrés alto" },
  { id: "pantallas", label: "📱 Exceso pantallas" },
  { id: "alcohol", label: "🍷 Alcohol" },
  { id: "social", label: "👥 Socializar mucho" },
  { id: "ejercicio", label: "🏃 Ejercicio físico" },
  { id: "conflicto", label: "💬 Discusión/Conflicto" }
];

export default function MoodTracker({ logs, onAddLog }: MoodTrackerProps) {
  // Slider states
  const [mood, setMood] = useState(5);
  const [energy, setEnergy] = useState(5);
  const [sleepHours, setSleepHours] = useState(8);
  const [focus, setFocus] = useState(5);
  const [impulsivity, setImpulsivity] = useState(4);
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([]);
  const [notes, setNotes] = useState("");

  const [formSubmittedToday, setFormSubmittedToday] = useState(false);

  const toggleTrigger = (triggerId: string) => {
    setSelectedTriggers(prev => 
      prev.includes(triggerId) 
        ? prev.filter(t => t !== triggerId) 
        : [...prev, triggerId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddLog({
      mood,
      energy,
      sleepHours,
      focus,
      impulsivity,
      triggers: selectedTriggers,
      notes
    });

    // Reset some values
    setNotes("");
    setSelectedTriggers([]);
    setFormSubmittedToday(true);
    setTimeout(() => setFormSubmittedToday(false), 4000);
  };

  // Pre-calculate SVG coordinates for a premium custom chart
  const renderSgChart = () => {
    if (logs.length === 0) {
      return (
        <div className="h-44 flex items-center justify-center text-xs text-slate-400 bg-slate-50 border border-dashed rounded-xl p-4">
          Registra tus primeros días para visualizar el historial de curvas neuronales.
        </div>
      );
    }

    const chartWidth = 500;
    const chartHeight = 160;
    const paddingLeft = 35;
    const paddingRight = 15;
    const paddingTop = 15;
    const paddingBottom = 25;

    // Use up to last 7 logs
    const visibleLogs = [...logs].sort((a,b) => a.epoch - b.epoch).slice(-7);
    
    const usableWidth = chartWidth - paddingLeft - paddingRight;
    const usableHeight = chartHeight - paddingTop - paddingBottom;
    
    // Points calculations for mood (1-10) and energy (1-10)
    const pointsMood: {x: number, y: number}[] = [];
    const pointsEnergy: {x: number, y: number}[] = [];

    visibleLogs.forEach((log, index) => {
      const stepX = visibleLogs.length > 1 ? index / (visibleLogs.length - 1) : 0.5;
      const x = paddingLeft + (stepX * usableWidth);
      
      // y coordinates: 10 is at paddingTop, 1 is at paddingTop + usableHeight
      const yMood = paddingTop + usableHeight - ((log.mood - 1) / 9 * usableHeight);
      const yEnergy = paddingTop + usableHeight - ((log.energy - 1) / 9 * usableHeight);

      pointsMood.push({ x, y: yMood });
      pointsEnergy.push({ x, y: yEnergy });
    });

    // Generate SVG path string
    const createPath = (pts: {x: number, y: number}[]) => {
      if (pts.length === 0) return "";
      let path = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        // Curve approximation
        const cpX = (pts[i-1].x + pts[i].x) / 2;
        path += ` C ${cpX} ${pts[i-1].y}, ${cpX} ${pts[i].y}, ${pts[i].x} ${pts[i].y}`;
      }
      return path;
    };

    const areaPathMood = () => {
      if (pointsMood.length === 0) return "";
      const baseLine = paddingTop + usableHeight;
      return `${createPath(pointsMood)} L ${pointsMood[pointsMood.length - 1].x} ${baseLine} L ${pointsMood[0].x} ${baseLine} Z`;
    };

    return (
      <div className="w-full overflow-x-auto">
        <svg 
          viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
          className="w-full min-w-[450px] overflow-visible"
        >
          <defs>
            {/* Gradient under Mood curve */}
            <linearGradient id="gradientMood" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="gradientStabilization" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.08" />
            </linearGradient>
          </defs>

          {/* Draw Stabilization Range (Euthymic Zone: 4 to 6) */}
          <rect 
            x={paddingLeft} 
            y={paddingTop + (usableHeight * 0.44)} // approx 6/10
            width={usableWidth} 
            height={usableHeight * 0.22} // difference between 4 and 6
            fill="url(#gradientStabilization)"
          />

          {/* Grid lines and y labels */}
          {[1, 5, 10].map((scoreValue) => {
            const y = paddingTop + usableHeight - ((scoreValue - 1) / 9 * usableHeight);
            return (
              <g key={scoreValue} className="opacity-40">
                <line 
                  x1={paddingLeft} 
                  y1={y} 
                  x2={chartWidth - paddingRight} 
                  y2={y} 
                  stroke="#e2e8f0" 
                  strokeWidth="1" 
                  strokeDasharray="4 4"
                />
                <text 
                  x={paddingLeft - 8} 
                  y={y + 4} 
                  textAnchor="end" 
                  className="font-mono text-[9px] fill-slate-400 font-bold"
                >
                  {scoreValue}
                </text>
              </g>
            );
          })}

          {/* Label Stabilized Zone */}
          <text 
            x={chartWidth - paddingRight - 10} 
            y={paddingTop + (usableHeight * 0.52)} 
            textAnchor="end" 
            className="fill-teal-500/80 font-semibold text-[8px] tracking-wide"
          >
            RANGO ESTABLE
          </text>

          {/* Area fill under mood line */}
          <path d={areaPathMood()} fill="url(#gradientMood)" />

          {/* SVG lines */}
          <path 
            d={createPath(pointsMood)} 
            fill="none" 
            stroke="#3b82f6" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
          />
          <path 
            d={createPath(pointsEnergy)} 
            fill="none" 
            stroke="#f59e0b" 
            strokeWidth="2" 
            strokeDasharray="2 2"
            strokeLinecap="round" 
          />

          {/* Interactive dots representing logs */}
          {pointsMood.map((pt, i) => (
            <g key={i}>
              <circle 
                cx={pt.x} 
                cy={pt.y} 
                r="4.5" 
                fill="#3b82f6" 
                stroke="#fff" 
                strokeWidth="1.5" 
                className="filter drop-shadow" 
              />
              <circle 
                cx={pt.x} 
                cy={pt.y} 
                r="7" 
                fill="transparent" 
                className="cursor-pointer" 
              />
            </g>
          ))}

          {/* Dates layout */}
          {visibleLogs.map((log, index) => {
            const stepX = visibleLogs.length > 1 ? index / (visibleLogs.length - 1) : 0.5;
            const x = paddingLeft + (stepX * usableWidth);
            const dateStr = log.date.split("-").slice(1).reverse().join("/"); // MM-DD
            return (
              <text 
                key={index} 
                x={x} 
                y={chartHeight - 6} 
                textAnchor="middle" 
                className="text-[9px] font-mono fill-slate-400 font-medium"
              >
                {dateStr}
              </text>
            );
          })}
        </svg>
      </div>
    );
  };

  // Check last log for vital alerts: sleep less than 6 hours
  const pendingSleepAlert = logs.length > 0 && logs[logs.length - 1].sleepHours < 6;

  return (
    <div id="mood_tracker_section" className="space-y-6">
      
      {pendingSleepAlert && (
        <div id="sleep_warning_critical" className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-3 text-xs text-rose-800 shadow-sm animate-pulse">
          <BadgeAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold block text-rose-900">Alerta de Seguridad: Sueño Insuficiente ({logs[logs.length-1].sleepHours}h)</strong>
            <span>La falta crónica de sueño (menos de 6 horas) es el principal activador neurofisiológico de descompensación celular e inestabilidad bipolar / hiperactividad ADHD. Sintoniza frecuencias sintonizadoras de 396Hz o terapia sónica para inducir relajación.</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Registro Form */}
        <form 
          id="mood_log_form"
          onSubmit={handleSubmit} 
          className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-5"
        >
          <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-500" />
              Ingresar Bitácora Neuro-Emocional
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Registra diariamente tus biorritmos para generar recomendaciones predictivas del asistente neuronal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Slider 1: Mood */}
            <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div className="flex justify-between items-center text-xs text-slate-700 font-bold">
                <span className="flex items-center gap-1"><Smile className="w-4 h-4 text-indigo-500" /> Estado de Ánimo</span>
                <span className="font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded text-[10px]">
                  {mood <= 3 ? "😔 Depresión" : mood <= 7 ? "⚖️ Estable" : "⚡ Euforia/Manía"} ({mood}/10)
                </span>
              </div>
              <input
                id="slider_mood"
                type="range"
                min="1"
                max="10"
                step="1"
                value={mood}
                onChange={(e) => setMood(parseInt(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-medium">
                <span>Muy bajo (1)</span>
                <span>Optimizado (5)</span>
                <span>Muy alto (10)</span>
              </div>
            </div>

            {/* Slider 2: Energy */}
            <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div className="flex justify-between items-center text-xs text-slate-700 font-bold">
                <span className="flex items-center gap-1"><Zap className="w-4 h-4 text-amber-500" /> Nivel de Energía</span>
                <span className="font-mono text-amber-600 bg-amber-50 px-2 py-0.5 rounded text-[10px]">
                  {energy <= 3 ? "💤 Letargo" : energy <= 7 ? "✨ Activo" : "🚀 Hiperactivo"} ({energy}/10)
                </span>
              </div>
              <input
                id="slider_energy"
                type="range"
                min="1"
                max="10"
                step="1"
                value={energy}
                onChange={(e) => setEnergy(parseInt(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-medium">
                <span>Bajo (1)</span>
                <span>Moderado (5)</span>
                <span>Desbordado (10)</span>
              </div>
            </div>

            {/* Slider 3: Sleep */}
            <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div className="flex justify-between items-center text-xs text-slate-700 font-bold">
                <span className="flex items-center gap-1"><Moon className="w-4 h-4 text-teal-500" /> Sueño</span>
                <span className={`font-mono px-2 py-0.5 rounded text-[10px] ${sleepHours < 6 ? "text-rose-600 bg-rose-50" : "text-teal-600 bg-teal-50"}`}>
                  {sleepHours} horas {sleepHours < 6 ? "⚠️ Deficiente" : "✓ Adecuado"}
                </span>
              </div>
              <input
                id="slider_sleep"
                type="range"
                min="3"
                max="13"
                step="0.5"
                value={sleepHours}
                onChange={(e) => setSleepHours(parseFloat(e.target.value))}
                className="w-full accent-teal-500 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-medium">
                <span>Poco (3h)</span>
                <span>Estándar (8h)</span>
                <span>Mucho (13h)</span>
              </div>
            </div>

            {/* Slider 4: Focus */}
            <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <div className="flex justify-between items-center text-xs text-slate-700 font-bold">
                <span className="flex items-center gap-1"><Target className="w-4 h-4 text-purple-500" /> Capacidad de Enfoque</span>
                <span className="font-mono text-purple-600 bg-purple-50 px-2 py-0.5 rounded text-[10px]">
                  {focus <= 4 ? "🌫️ Disperso" : focus <= 7 ? "🎯 Enfocado" : "🌀 Hiperenfoque"} ({focus}/10)
                </span>
              </div>
              <input
                id="slider_focus"
                type="range"
                min="1"
                max="10"
                step="1"
                value={focus}
                onChange={(e) => setFocus(parseInt(e.target.value))}
                className="w-full accent-purple-500 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-medium">
                <span>Nulo (1)</span>
                <span>Normal (5)</span>
                <span>Hiperenfoque (10)</span>
              </div>
            </div>
          </div>

          {/* Impulsivity Slider */}
          <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="flex justify-between items-center text-xs text-slate-700 font-bold">
              <span className="flex items-center gap-1"><Activity className="w-4 h-4 text-rose-500" /> Impulsividad / Impaciencia (TDAH)</span>
              <span className="font-mono text-rose-600 bg-rose-50 px-2 py-0.5 rounded text-[10px]">
                {impulsivity <= 4 ? "😌 Contenido" : impulsivity <= 7 ? "⚡ Inquieto" : "🔥 Alta Impulsividad"} ({impulsivity}/10)
              </span>
            </div>
            <input
              id="slider_impulsivity"
              type="range"
              min="1"
              max="10"
              step="1"
              value={impulsivity}
              onChange={(e) => setImpulsivity(parseInt(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
          </div>

          {/* Triggers (Detonantes) */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700">Detonantes / Estímulos Externos de Hoy</span>
            <div className="flex flex-wrap gap-2 pt-1" id="trigger_chips">
              {AVAILABLE_TRIGGERS.map((trigger) => {
                const active = selectedTriggers.includes(trigger.id);
                return (
                  <button
                    key={trigger.id}
                    id={`btn_trigger_${trigger.id}`}
                    type="button"
                    onClick={() => toggleTrigger(trigger.id)}
                    className={`text-[11px] py-1.5 px-3 rounded-xl font-medium border transition-all ${
                      active 
                        ? "bg-rose-500 border-rose-600 text-white shadow-sm" 
                        : "bg-slate-50 border-slate-100 hover:bg-slate-100 text-slate-600"
                    }`}
                  >
                    {trigger.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Diary notes */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <FileText className="w-4 h-4 text-indigo-500" /> Notas o Síntomas Particulares
            </span>
            <textarea
              id="txt_diary_notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="¿Notaste cambios de ánimo abruptos hoy? ¿Irritabilidad o desorganización excesiva?"
              className="w-full p-3 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-700 placeholder-slate-400 shadow-inner"
            />
          </div>

          <button
            id="btn_submit_mood_log"
            type="submit"
            className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl text-xs transition-all shadow-sm flex items-center justify-center gap-1.5"
          >
            {formSubmittedToday ? "✓ ¡Registro Neuronal Exitoso!" : "Registrar Actividad del Día"}
          </button>
        </form>

        {/* Analytics Card */}
        <div id="analytics_card" className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Smile className="w-5 h-5 text-indigo-500" />
                Historial de Ciclos Neuronales
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Curvas de <span className="text-blue-500 font-semibold">Estado de Inteligencia Emocional</span> en comparación con la <span className="text-amber-500 font-semibold">Fluctuación de Energía</span> (últimas 7 bitácoras).
              </p>
            </div>

            {/* Custom SVG Line Chart representation */}
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 shadow-inner">
              {renderSgChart()}
            </div>
          </div>

          {/* Quick Metrics analysis panel */}
          <div className="bg-rose-50/50 rounded-2xl p-4 border border-rose-100/50 space-y-2 text-xs mt-4">
            <span className="font-bold text-slate-700 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              Diagnóstico de Biorritmo
            </span>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div className="bg-white p-2 rounded-lg border border-slate-100">
                <span className="text-slate-400 block font-medium">Bipolaridad:</span>
                <span className="text-slate-700 font-bold block mt-0.5">
                  {logs.length > 0 ? (
                    logs[logs.length-1].mood > 7 ? "Fase Hipotética Alta" : logs[logs.length-1].mood < 4 ? "Fase Depresiva" : "Eutimia (Estable)"
                  ) : "Sin datos"}
                </span>
              </div>
              <div className="bg-white p-2 rounded-lg border border-slate-100">
                <span className="text-slate-400 block font-medium">Hiperactividad:</span>
                <span className="text-slate-700 font-bold block mt-0.5">
                  {logs.length > 0 ? (
                    logs[logs.length-1].impulsivity > 6 ? "Impulsividad Elevada" : "Impulso Controlado"
                  ) : "Sin datos"}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
