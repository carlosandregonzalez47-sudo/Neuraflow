/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Bell, 
  Plus, 
  Trash2, 
  Play, 
  Pause, 
  RotateCcw, 
  Clock, 
  Sparkles, 
  CheckCircle,
  HelpCircle,
  ShieldCheck,
  AlertOctagon
} from "lucide-react";
import { playBowlStrike } from "../audioEngine";
import { PersonalizedAlert } from "../types";

const INITIAL_ALERTS: PersonalizedAlert[] = [
  { id: "1", title: "📅 Organizar el día (TDAH)", description: "Planifica solo 3 tareas clave para evitar la parálisis por análisis.", category: "tdah", time: "09:00", active: true, soundType: "campana" },
  { id: "2", title: "💧 Hidratación consciente", description: "El cerebro TDAH olvida registrar la sed. Toma un vaso con agua.", category: "tdah", time: "11:30", active: true, soundType: "cuenco" },
  { id: "3", title: "⚖️ Monitorear hiperenfoque", description: "Si llevas más de 2 horas en la misma tarea, levántate y estira.", category: "tdah", time: "15:00", active: true, soundType: "cuenco" },
  { id: "4", title: "💊 Medicación / Estabilizador", description: "Recordatorio crucial de rutina de estabilidad química.", category: "bipolar", time: "21:00", active: false, soundType: "campana" },
  { id: "5", title: "💤 Desconexión digital", description: "Apagar pantallas para regular melatonina y asegurar tu sueño (vital bipolar).", category: "bipolar", time: "22:30", active: true, soundType: "cuenco" }
];

export default function PersonalizedAlerts() {
  const [alerts, setAlerts] = useState<PersonalizedAlert[]>(INITIAL_ALERTS);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCategory, setNewCategory] = useState<"tdah" | "bipolar" | "audio" | "general">("tdah");
  const [newTime, setNewTime] = useState("08:00");
  const [newSound, setNewSound] = useState<"cuenco" | "campana" | "off">("cuenco");

  // Focus and Breath timer states
  const [timerDuration, setTimerDuration] = useState(25 * 60); // default 25min
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerIntervalRef = useRef<number | null>(null);

  // Breathing state: Inhale (5s), Hold (5s), Exhale (5s)
  const [breathPhase, setBreathPhase] = useState<"Inhala" | "Sostén" | "Exhala">("Inhala");
  const [breathSeconds, setBreathSeconds] = useState(5);

  // Breathing cycle animation
  useEffect(() => {
    if (!timerRunning) return;
    const bInterval = setInterval(() => {
      setBreathSeconds((prev) => {
        if (prev <= 1) {
          // Switch phase
          setBreathPhase((curr) => {
            if (curr === "Inhala") return "Sostén";
            if (curr === "Sostén") return "Exhala";
            return "Inhala";
          });
          return 5; // 5 seconds per phase
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(bInterval);
  }, [timerRunning]);

  // Focus Timer countdown
  useEffect(() => {
    if (timerRunning) {
      timerIntervalRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [timerRunning]);

  const handleTimerComplete = () => {
    setTimerRunning(false);
    // Play relaxing cuenco sound when completed
    playBowlStrike(136.1);
    for (let i = 1; i <= 3; i++) {
      setTimeout(() => {
        playBowlStrike(136.1 * 1.5 * i);
      }, i * 1800);
    }
    alert("¡Felicidades! Completaste tu pausa consciente. Tu corteza prefrontal te lo agradece.");
  };

  const handleStartTimer = (mins: number) => {
    setTimerDuration(mins * 60);
    setTimeLeft(mins * 60);
    setTimerRunning(true);
    setBreathPhase("Inhala");
    setBreathSeconds(5);
  };

  const handleToggleTimerActive = () => {
    setTimerRunning(!timerRunning);
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setTimeLeft(timerDuration);
  };

  const toggleAlertActive = (id: string) => {
    setAlerts(prev => 
      prev.map(a => a.id === id ? { ...a, active: !a.active } : a)
    );
  };

  const deleteAlert = (id: string) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  const handleAddAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const added: PersonalizedAlert = {
      id: Math.random().toString(36).substring(7),
      title: newTitle,
      description: newDesc,
      category: newCategory,
      time: newTime,
      active: true,
      soundType: newSound === "off" ? "off" : newSound
    };

    setAlerts(prev => [...prev, added]);
    setNewTitle("");
    setNewDesc("");
    setShowAddForm(false);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remaining.toString().padStart(2, "0")}`;
  };

  return (
    <div id="personalized_alerts_section" className="space-y-6">
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Alerts Configuration List */}
        <div id="alarms_scheduler_card" className="lg:col-span-7 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Bell className="w-5 h-5 text-amber-500" />
                  Alertas Preventivas del Biorritmo
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Mantén tus rutinas alineadas para evitar la descompensación circadiana y regular distractores.
                </p>
              </div>
              
              <button
                id="btn_show_add_alert"
                onClick={() => setShowAddForm(!showAddForm)}
                className="py-2 px-3 bg-slate-800 hover:bg-slate-900 text-white font-medium rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm"
              >
                <Plus className="w-4 h-4" /> Nueva Alerta
              </button>
            </div>

            {/* Create Alert Inline Form */}
            {showAddForm && (
              <form 
                id="add_alert_form"
                onSubmit={handleAddAlert} 
                className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-3 shadow-inner"
              >
                <div className="text-xs font-bold text-slate-700">Configurar Alerta Preventiva</div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Título</label>
                    <input
                      id="input_alert_title"
                      type="text"
                      required
                      placeholder="Ej: Beber Agua o Estirar"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-400">Hora</label>
                      <input
                        id="input_alert_time"
                        type="time"
                        required
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                        className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-slate-400">Especialidad</label>
                      <select
                        id="select_alert_category"
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as any)}
                        className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs outline-none"
                      >
                        <option value="tdah">TDAH / Enfoque</option>
                        <option value="bipolar">Bipolar / Ánimo</option>
                        <option value="general">Recordatorio General</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-slate-400">Descripción Sencilla</label>
                  <input
                    id="input_alert_desc"
                    type="text"
                    placeholder="Instrucción corta para no abrumar al cerebro."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full p-2 border border-slate-200 bg-white rounded-lg text-xs outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    id="btn_cancel_add_alert"
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="py-1.5 px-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-500 font-medium rounded-lg text-[11px] transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    id="btn_save_add_alert"
                    type="submit"
                    className="py-1.5 px-4 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-lg text-[11px] transition-all shadow-xs"
                  >
                    Guardar Recordatorio
                  </button>
                </div>
              </form>
            )}

            {/* List entries */}
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1" id="alerts_list">
              {alerts.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400 border border-dashed rounded-xl">
                  No hay alertas programadas. Crea una para estructurar tus rutinas.
                </div>
              ) : (
                alerts.map((alert) => (
                  <div
                    key={alert.id}
                    id={`alert_item_${alert.id}`}
                    className={`p-3 border rounded-xl flex items-center justify-between gap-3 transition-all ${
                      alert.active 
                        ? alert.category === "tdah" 
                          ? "bg-teal-50/50 border-teal-100" 
                          : "bg-amber-50/50 border-amber-100"
                        : "bg-slate-50/50 border-slate-100 opacity-60"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="text-xs font-mono font-bold text-slate-500 bg-white border px-1.5 py-0.5 rounded shadow-xs shrink-0">
                        {alert.time}
                      </div>
                      <div>
                        <strong className="text-xs font-bold text-slate-800 block leading-tight">
                          {alert.title}
                        </strong>
                        <span className="text-[10px] text-slate-500 block leading-normal mt-0.5 max-w-sm">
                          {alert.description}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        id={`btn_toggle_alert_${alert.id}`}
                        onClick={() => toggleAlertActive(alert.id)}
                        className={`text-[9px] py-1 px-2.5 rounded-full font-bold uppercase ${
                          alert.active 
                            ? "bg-slate-800 hover:bg-slate-900 text-white" 
                            : "bg-slate-200 hover:bg-slate-300 text-slate-600"
                        }`}
                      >
                        {alert.active ? "Activo" : "Pausado"}
                      </button>
                      <button
                        id={`btn_delete_alert_${alert.id}`}
                        onClick={() => deleteAlert(alert.id)}
                        className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-2 text-[10px] text-slate-400 flex items-center gap-1 bg-slate-50 border p-2.5 rounded-xl">
            <ShieldCheck className="w-4 h-4 text-teal-500" />
            <span>Las alarmas preventivas de biorritmo te ayudan a predecir y evitar episodios disruptivos de desregulación en TDAH y bipolaridad.</span>
          </div>
        </div>

        {/* Focal Break and Harmonic Breathing Timer */}
        <div id="pomodoro_breathing_card" className="lg:col-span-5 bg-white border border-slate-100 rounded-2xl p-6 shadow-sm flex flex-col justify-between items-center text-center">
          
          <div className="w-full space-y-3">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 justify-center">
              <Clock className="w-5 h-5 text-teal-500" />
              Pausa de Regulación Atencional
            </h3>
            <p className="text-xs text-slate-500">
              Un temporizador para hiperenfoque. Incluye una respiración en ciclo rítmico para desacelerar ondas cerebrales.
            </p>
          </div>

          {/* Circle Visual Breathing Loop */}
          <div className="my-6 relative flex items-center justify-center">
            {/* Pulsating breathing outer circle */}
            <div 
              className={`absolute rounded-full transition-all duration-1000 ${
                !timerRunning 
                  ? "w-36 h-36 border border-slate-200 bg-slate-50" 
                  : breathPhase === "Inhala" 
                    ? "w-40 h-40 bg-teal-50 border border-teal-200/50 scale-105" 
                    : breathPhase === "Sostén" 
                      ? "w-44 h-44 bg-amber-50 border border-amber-200/50 scale-110" 
                      : "w-36 h-36 bg-indigo-50 border border-indigo-200/50 scale-95"
              }`} 
            />

            {/* Inner text timer info */}
            <div className="w-28 h-28 rounded-full bg-white z-10 shadow border flex flex-col items-center justify-center relative">
              <div className="text-2xl font-mono font-bold text-slate-800">
                {formatTime(timeLeft)}
              </div>
              {timerRunning && (
                <div className="text-[10px] font-bold text-teal-600 mt-1 uppercase tracking-widest animate-pulse">
                  {breathPhase} ({breathSeconds}s)
                </div>
              )}
            </div>
          </div>

          {/* Quick presets */}
          <div className="grid grid-cols-3 gap-2 w-full max-w-[240px]">
            <button
              id="btn_preset_5"
              onClick={() => handleStartTimer(5)}
              className="py-1 px-2 border rounded-lg bg-slate-50 hover:bg-slate-100 text-[10px] font-mono font-bold text-slate-600"
            >
              5 min
            </button>
            <button
              id="btn_preset_15"
              onClick={() => handleStartTimer(15)}
              className="py-1 px-2 border rounded-lg bg-slate-50 hover:bg-slate-100 text-[10px] font-mono font-bold text-slate-600"
            >
              15 min
            </button>
            <button
              id="btn_preset_25"
              onClick={() => handleStartTimer(25)}
              className="py-1 px-2 border rounded-lg bg-slate-50 hover:bg-slate-100 text-[10px] font-mono font-bold text-slate-600"
            >
              25 min
            </button>
          </div>

          {/* Timer controls */}
          <div className="flex gap-2 pt-6 w-full max-w-[220px]">
            <button
              id="btn_play_pause_timer"
              onClick={handleToggleTimerActive}
              className={`flex-1 py-2 px-3 rounded-lg font-bold text-xs text-white shadow-sm flex items-center justify-center gap-1.5 transition-all ${
                timerRunning ? "bg-slate-700 hover:bg-slate-800" : "bg-teal-500 hover:bg-teal-600"
              }`}
            >
              {timerRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5 fill-white" /> Pausar
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-white" /> Reanudar
                </>
              )}
            </button>

            <button
              id="btn_reset_timer"
              onClick={handleResetTimer}
              className="py-2 px-3 border rounded-lg hover:bg-slate-50 text-slate-600 transition-all text-xs flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reiniciar
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
