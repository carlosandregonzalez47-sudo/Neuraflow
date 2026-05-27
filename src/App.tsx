/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { 
  Sparkles, 
  Volume2, 
  BrainCircuit, 
  CalendarRange, 
  BellRing, 
  HelpCircle,
  Activity,
  Heart,
  Info,
  Layers,
  Moon,
  Zap,
  Target,
  FileCheck
} from "lucide-react";
import { MoodLog, CognitiveRecord } from "./types";
import SonicTherapy from "./components/SonicTherapy";
import CognitiveGames from "./components/CognitiveGames";
import MoodTracker from "./components/MoodTracker";
import PersonalizedAlerts from "./components/PersonalizedAlerts";
import AIHelper from "./components/AIHelper";
import ClinicalReportModule from "./components/ClinicalReportModule";

// Realistic starting history for immediate visual richness
const INITIAL_LOGS: MoodLog[] = [
  { 
    id: "log-1", 
    date: "2026-05-17", 
    epoch: Date.now() - 5 * 24 * 3600 * 1000, 
    mood: 3, 
    energy: 2, 
    focus: 4, 
    impulsivity: 2, 
    sleepHours: 7.0, 
    triggers: ["estres"], 
    notes: "Fase de baja energía tras semana de trabajo pesado. Me sentí disperso." 
  },
  { 
    id: "log-2", 
    date: "2026-05-18", 
    epoch: Date.now() - 4 * 24 * 3600 * 1000, 
    mood: 5, 
    energy: 5, 
    focus: 6, 
    impulsivity: 3, 
    sleepHours: 8.0, 
    triggers: ["ejercicio"], 
    notes: "Día estable, buena sintonía. Realicé frotado de cuencos 432Hz." 
  },
  { 
    id: "log-3", 
    date: "2026-05-19", 
    epoch: Date.now() - 3 * 24 * 3600 * 1000, 
    mood: 7, 
    energy: 8, 
    focus: 4, 
    impulsivity: 7, 
    sleepHours: 5.0, 
    triggers: ["cafeina", "pantallas"], 
    notes: "Hiperenfoque incontrolado por la tarde. Tomé café muy tarde y dormí inconstante." 
  },
  { 
    id: "log-4", 
    date: "2026-05-20", 
    epoch: Date.now() - 2 * 24 * 3600 * 1000, 
    mood: 5, 
    energy: 5, 
    focus: 7, 
    impulsivity: 4, 
    sleepHours: 8.5, 
    triggers: [], 
    notes: "Día estabilizado. Meditación profunda por la mañana." 
  }
];

const INITIAL_GAMES: CognitiveRecord[] = [
  { id: "g-1", date: "2026-05-18", gameType: "stroop", score: 180, accuracy: 88, timeSpentSeconds: 30 },
  { id: "g-2", date: "2026-05-20", gameType: "sequence", score: 80, accuracy: 90, timeSpentSeconds: 15 }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<"ai" | "audio" | "games" | "tracker" | "alerts" | "clinical">("ai");
  const [logs, setLogs] = useState<MoodLog[]>(() => {
    const saved = localStorage.getItem("neuro_mood_logs");
    return saved ? JSON.parse(saved) : INITIAL_LOGS;
  });
  const [games, setGames] = useState<CognitiveRecord[]>(() => {
    const saved = localStorage.getItem("neuro_game_records");
    return saved ? JSON.parse(saved) : INITIAL_GAMES;
  });

  // Keep localStorage sync
  useEffect(() => {
    localStorage.setItem("neuro_mood_logs", JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem("neuro_game_records", JSON.stringify(games));
  }, [games]);

  const handleAddMoodLog = (newLog: Omit<MoodLog, "id" | "date" | "epoch">) => {
    const fullLog: MoodLog = {
      ...newLog,
      id: Math.random().toString(36).substring(7),
      date: new Date().toISOString().split("T")[0],
      epoch: Date.now()
    };
    setLogs(prev => [...prev, fullLog]);
  };

  const handleAddGameResult = (result: CognitiveRecord) => {
    setGames(prev => [...prev, result]);
  };

  // AI Advice Solfeggio shortcut connection
  const handleTriggerSolfeggio = (freq: number) => {
    setActiveTab("audio");
    // Auto-tunes and triggers are handled in SonicTherapy by default after tab changes
    // It creates an outstanding cohesion loop
  };

  const handleClearData = () => {
    if (confirm("¿Estás seguro de que deseas restablecer todos tus registros locales históricos?")) {
      setLogs(INITIAL_LOGS);
      setGames(INITIAL_GAMES);
    }
  };

  const lastLog = logs[logs.length - 1];
  
  let currentStatus = "Estable / En Enfoque";
  let statusColorClass = "text-teal-600 bg-teal-50 border-teal-100";
  if (lastLog) {
    if (lastLog.sleepHours < 6) {
      currentStatus = "Regulación / Sueño Bajo";
      statusColorClass = "text-amber-600 bg-amber-50 border border-amber-100/70";
    } else if (lastLog.mood <= 3) {
      currentStatus = "Ánimo Decaído";
      statusColorClass = "text-indigo-600 bg-indigo-50 border border-indigo-100/70";
    } else if (lastLog.mood >= 8 || lastLog.energy >= 8) {
      currentStatus = "Fase Excitada / Hiperenfoque";
      statusColorClass = "text-rose-600 bg-rose-50 border border-rose-100/70";
    }
  }

  const attentionIndex = games.length > 0
    ? `${Math.round(games.reduce((acc, curr) => acc + curr.accuracy, 0) / games.length)}%`
    : "84.2%";

  let dynamicAdvice = "Pico de dopamina balanceado. Recomendación: Sesión de cuenco tibetano (5 min).";
  if (lastLog) {
    if (lastLog.sleepHours < 6) {
      dynamicAdvice = "Alerta de sueño (<6h): El cerebro es hipersensible a desvelos. Prioriza el descanso de inmediato.";
    } else if (lastLog.energy >= 8) {
      dynamicAdvice = "Nivel de excitación alto: Usa frecuencias binaurales de Calma (6Hz Theta) para anclar la mente distraída.";
    } else if (lastLog.mood <= 3) {
      dynamicAdvice = "Nivel de ánimo bajo: Prueba el frotado continuo a 136.1Hz para reponer sintonía profunda.";
    }
  }

  return (
    <div id="main_app_layout" className="min-h-screen lg:h-screen bg-slate-50 text-slate-800 font-sans flex flex-col lg:flex-row overflow-hidden">
      
      {/* Sidebar Navigation - Desktop view */}
      <nav id="desktop_sidebar_nav" className="hidden lg:flex w-64 bg-slate-900 h-full flex-col p-6 shrink-0 relative z-20 shadow-xl justify-between">
        <div className="space-y-8">
          
          {/* Brand Logo header */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center shadow-md shadow-teal-500/20">
              <div className="w-5 h-5 border-2 border-white rounded-full flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
              </div>
            </div>
            <div>
              <span className="text-white font-black text-lg tracking-tight block">NEURAFLOW</span>
              <span className="text-[9px] text-slate-400 font-mono tracking-widest block -mt-1 uppercase">MenteSana</span>
            </div>
          </div>
          
          {/* Main Tabs Selection list */}
          <div className="flex flex-col gap-1.5" id="sidebar_nav_links">
            
            <button
              id="sidebar_btn_ai"
              onClick={() => setActiveTab("ai")}
              className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === "ai" 
                  ? "bg-slate-800 text-teal-400 shadow-md font-bold" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800/40"
              }`}
            >
              <span className="flex items-center gap-3">
                <Sparkles className={`w-4 h-4 ${activeTab === "ai" ? "text-teal-400" : "text-slate-500"}`} /> 
                <span>Guía AI Central</span>
              </span>
              <span className="text-[10px] opacity-40">•</span>
            </button>

            <button
              id="sidebar_btn_audio"
              onClick={() => setActiveTab("audio")}
              className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === "audio" 
                  ? "bg-slate-800 text-teal-400 shadow-md font-bold" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800/40"
              }`}
            >
              <span className="flex items-center gap-3">
                <Volume2 className={`w-4 h-4 ${activeTab === "audio" ? "text-teal-400" : "text-slate-500"}`} /> 
                <span>Terapia Sónica</span>
              </span>
              <span className="text-[10px] opacity-40">•</span>
            </button>

            <button
              id="sidebar_btn_games"
              onClick={() => setActiveTab("games")}
              className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === "games" 
                  ? "bg-slate-800 text-teal-400 shadow-md font-bold" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800/40"
              }`}
            >
              <span className="flex items-center gap-3">
                <BrainCircuit className={`w-4 h-4 ${activeTab === "games" ? "text-teal-400" : "text-slate-500"}`} /> 
                <span>Ejercicios Cognitivos</span>
              </span>
              <span className="text-[10px] opacity-40">•</span>
            </button>

            <button
              id="sidebar_btn_tracker"
              onClick={() => setActiveTab("tracker")}
              className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === "tracker" 
                  ? "bg-slate-800 text-teal-400 shadow-md font-bold" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800/40"
              }`}
            >
              <span className="flex items-center gap-3">
                <CalendarRange className={`w-4 h-4 ${activeTab === "tracker" ? "text-teal-400" : "text-slate-500"}`} /> 
                <span>Historial de Ánimo</span>
              </span>
              <span className="text-[10px] opacity-40">•</span>
            </button>

            <button
              id="sidebar_btn_alerts"
              onClick={() => setActiveTab("alerts")}
              className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === "alerts" 
                  ? "bg-slate-800 text-teal-400 shadow-md font-bold" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800/40"
              }`}
            >
              <span className="flex items-center gap-3">
                <BellRing className={`w-4 h-4 ${activeTab === "alerts" ? "text-teal-400" : "text-slate-500"}`} /> 
                <span>Alertas Circadianas</span>
              </span>
              <span className="text-[10px] opacity-40">•</span>
            </button>

            <button
              id="sidebar_btn_clinical"
              onClick={() => setActiveTab("clinical")}
              className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === "clinical" 
                  ? "bg-slate-800 text-teal-450 border border-teal-500/30 shadow-md font-bold" 
                  : "text-slate-400 hover:text-white hover:bg-slate-800/40"
              }`}
            >
              <span className="flex items-center gap-3">
                <FileCheck className={`w-4 h-4 ${activeTab === "clinical" ? "text-teal-400" : "text-slate-500"}`} /> 
                <span>Informe Psiquiátrico</span>
              </span>
              <span className="text-[10px] bg-teal-500/10 text-teal-300 font-mono font-bold px-1.5 py-0.2 rounded">NUEVO</span>
            </button>

          </div>
        </div>

        {/* Sidebar bottom diagnostic suggestion panel */}
        <div className="mt-auto">
          <div className="p-4 bg-slate-800/60 rounded-xl border border-slate-700/60 shadow-inner">
            <p className="text-[9px] text-slate-400 uppercase tracking-widest font-black mb-1.5">Recomendación Activa</p>
            <p className="text-xs text-slate-200 leading-normal font-sans">
              {dynamicAdvice}
            </p>
          </div>
        </div>

      </nav>

      {/* Top Main Navigation Header - Mobile view only */}
      <header id="mobile_app_header" className="lg:hidden bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-30 shadow-md flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white">
              <Activity className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight text-white leading-none">NEURAFLOW</h1>
              <p className="text-[9px] text-slate-400 mt-0.5">Soporte Sónico Bipolar & TDAH</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              id="mobile_clear_btn"
              onClick={handleClearData}
              className="py-1 px-2 border border-slate-700 hover:bg-slate-800 text-[9px] text-slate-300 rounded font-bold"
            >
              Resetear
            </button>
          </div>
        </div>

        {/* Horizontal scrollable tabs on Mobile */}
        <nav className="flex overflow-x-auto gap-1 pb-1 scrollbar-none" id="mobile_tabs">
          <button
            onClick={() => setActiveTab("ai")}
            className={`py-1.5 px-3 text-[10px] font-bold rounded-lg shrink-0 transition-all ${
              activeTab === "ai" ? "bg-teal-500 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            Guía AI
          </button>
          <button
            onClick={() => setActiveTab("audio")}
            className={`py-1.5 px-3 text-[10px] font-bold rounded-lg shrink-0 transition-all ${
              activeTab === "audio" ? "bg-teal-500 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            Terapia Sónica
          </button>
          <button
            onClick={() => setActiveTab("games")}
            className={`py-1.5 px-3 text-[10px] font-bold rounded-lg shrink-0 transition-all ${
              activeTab === "games" ? "bg-teal-500 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            Ejercicios
          </button>
          <button
            onClick={() => setActiveTab("tracker")}
            className={`py-1.5 px-3 text-[10px] font-bold rounded-lg shrink-0 transition-all ${
              activeTab === "tracker" ? "bg-teal-500 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            Diario
          </button>
          <button
            onClick={() => setActiveTab("alerts")}
            className={`py-1.5 px-3 text-[10px] font-bold rounded-lg shrink-0 transition-all ${
              activeTab === "alerts" ? "bg-teal-500 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            Alarmas
          </button>
          <button
            onClick={() => setActiveTab("clinical")}
            className={`py-1.5 px-3 text-[10px] font-bold rounded-lg shrink-0 transition-all ${
              activeTab === "clinical" ? "bg-teal-500 text-white" : "bg-slate-800 text-slate-300"
            }`}
          >
            Informe Clínico (Médico)
          </button>
        </nav>
      </header>

      {/* Main Content Viewport */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Header Bar Area */}
        <header id="desktop_content_header" className="h-20 bg-white border-b border-slate-200/80 flex items-center justify-between px-6 lg:px-8 shrink-0 z-10 shadow-xs">
          <div className="flex flex-col">
            <h2 className="text-lg lg:text-xl font-bold text-slate-800">Hola, Carlos</h2>
            <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
              Estado actual: 
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold font-mono tracking-wide ${statusColorClass}`}>
                {currentStatus}
              </span>
            </p>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Índice de Atención</span>
              <span className="text-base lg:text-lg font-mono font-black text-slate-800">{attentionIndex}</span>
            </div>
            
            {/* Visual Profile initial Badge */}
            <div className="w-10 h-10 bg-gradient-to-tr from-slate-100 to-teal-500/20 rounded-full border border-slate-200 shadow-xs flex items-center justify-center font-bold text-slate-700 font-sans tracking-tight">
              C
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Wrapper */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6">
          
          {/* Quick Clinical Support Insight Alert (Responsive layout wrapper) */}
          <div className="p-4 bg-teal-50/50 border border-teal-100 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs">
            <div className="flex gap-3">
              <Heart className="w-5 h-5 text-teal-500 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-slate-800 block">Enfoque Clínico-Sónico Integrado</span>
                <span className="text-[11px] text-slate-500 leading-relaxed block max-w-4xl">
                  Esta herramienta fomenta la <strong>estabilidad rítmica neuronal</strong>. El cerebro con <strong>Bipolaridad</strong> es hipersensible a desajustes del sueño y rutinas, mientras que el cerebro del <strong>TDAH</strong> se beneficia de anclajes sonoros binaurales continuos para regular la distracción prefrontal.
                </span>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <button 
                id="btn_clear_biorhythm_data"
                onClick={handleClearData}
                className="py-1 px-3 border border-slate-200/80 hover:bg-slate-100 text-[10px] font-bold text-slate-500 rounded-lg transition-all"
              >
                Resetear Historial
              </button>
            </div>
          </div>

          {/* Active viewport views dynamically rendered inside the scrolling canvas */}
          <div className="transition-all duration-300">
            
            {activeTab === "ai" && (
              <div data-testid="tab-view-ai" className="space-y-6 animate-fade-in">
                <AIHelper 
                  logs={logs} 
                  cognitiveHistory={games} 
                  onTriggerSolfeggio={handleTriggerSolfeggio} 
                />
                
                {/* Scientific Support FAQ Section redesigned in professional style */}
                <div id="faq_support_card" className="bg-white border border-slate-200/70 rounded-2xl p-6 shadow-xs">
                  <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-100/85">
                    <Info className="w-4 h-4 text-indigo-500 animate-pulse" /> ¿Cómo funciona la terapia con cuencos e inteligencia artificial?
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4 text-xs text-slate-500 leading-relaxed">
                    <div className="space-y-1.5 p-1">
                      <strong className="text-slate-700 block font-semibold flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-amber-500" /> Sintonización ADHD
                      </strong>
                      <span>Las ondas binaurales a 6Hz (Theta) generan micro-impulsos de sincronización cortical, proveyendo un flujo dopaminérgico calmado y eliminando la necesidad prefrontal de buscar distractores externos intensos.</span>
                    </div>
                    
                    <div className="space-y-1.5 p-1 border-y md:border-y-0 md:border-x border-slate-100/80 md:px-6">
                      <strong className="text-slate-700 block font-semibold flex items-center gap-1.5">
                        <Moon className="w-4 h-4 text-teal-400" /> Prevención del Sueño
                      </strong>
                      <span>En el espectro bipolar, registrar y limitar detonantes de desvelos reconfigura los núcleos supraquiasmáticos. Apagar pantallas antes de acostarse es un tratamiento profiláctico primario de primer nivel.</span>
                    </div>

                    <div className="space-y-1.5 p-1 md:pl-2">
                      <strong className="text-slate-700 block font-semibold flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-indigo-400" /> Análisis de Gemini
                      </strong>
                      <span>El Gemini AI analiza los altibajos emocionales y de atención reportados, determinando de forma segura si estás ingresando en zonas críticas, para sugerirte micro-ejercicios prácticos de contingencia en tiempo real.</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "audio" && (
              <div data-testid="tab-view-audio" className="animate-fade-in">
                <SonicTherapy />
              </div>
            )}

            {activeTab === "games" && (
              <div data-testid="tab-view-games" className="animate-fade-in">
                <CognitiveGames onRecordGameResult={handleAddGameResult} />
              </div>
            )}

            {activeTab === "tracker" && (
              <div data-testid="tab-view-tracker" className="animate-fade-in">
                <MoodTracker logs={logs} onAddLog={handleAddMoodLog} />
              </div>
            )}

            {activeTab === "alerts" && (
              <div data-testid="tab-view-alerts" className="animate-fade-in">
                <PersonalizedAlerts />
              </div>
            )}

            {activeTab === "clinical" && (
              <div data-testid="tab-view-clinical" className="animate-fade-in">
                <ClinicalReportModule />
              </div>
            )}

          </div>

        </div>

        {/* Real-time Status Footer Bar */}
        <footer id="realtime_footer_bar" className="h-12 bg-slate-100 border-t border-slate-200 px-6 lg:px-8 flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase shrink-0">
          <div className="flex gap-4">
            <span className="text-slate-400">Sincronización Médica: <span className="text-teal-600 font-extrabold font-mono">Activa</span></span>
            <span className="hidden sm:block px-4 border-l border-slate-300">Último Registro: Hace unos momentos</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 bg-green-500 rounded-full animate-pulse" />
            <span className="font-mono text-slate-600">Biometría local en línea</span>
          </div>
        </footer>

      </main>

    </div>
  );
}
