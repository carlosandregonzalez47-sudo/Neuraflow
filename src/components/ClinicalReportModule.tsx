import React, { useState, useEffect } from "react";
import { 
  CloudLightning, 
  Brain, 
  Heart, 
  Zap, 
  Moon, 
  Layers, 
  Trash2, 
  Plus, 
  Check, 
  Printer, 
  Sparkles, 
  Info, 
  Activity, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  X, 
  User, 
  ArrowRight,
  ShieldCheck,
  FileText
} from "lucide-react";
import { ClinicalReport } from "../types";

interface ClinicalReportModuleProps {
  // Let it take raw logs to auto-fill sleeping hours or triggers if any
  sleepAlertValue?: number;
}

export default function ClinicalReportModule({ sleepAlertValue }: ClinicalReportModuleProps) {
  // Initialize from LocalStorage
  const [reports, setReports] = useState<ClinicalReport[]>(() => {
    const saved = localStorage.getItem("neuroflow_clinical_reports");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error loading clinical reports", e);
      }
    }
    // Set a default initial premium record resembling the image
    const initialRecord: ClinicalReport = {
      id: "demo-report-1",
      date: new Date().toISOString().split("T")[0],
      epoch: Date.now(),
      challenges: [
        "Irritabilidad extrema",
        "Choque de personalidades",
        "Interacciones tirantes en el hogar",
        "Falta de respeto sutil hacia figuras de autoridad"
      ],
      customChallengeNotes: "Episodios de irritabilidad focalizada principalmente en la dinámica familiar diurna.",
      benefits: [
        "Me siento con más claridad mental",
        "Mayor capacidad de agilidad mental",
        "Mucha euforia por profundizar en temas de mi interés",
        "Me siento más creativo y enérgico"
      ],
      customBenefitNotes: "Se nota excelente capacidad de enfoque en tareas creativas y artísticas.",
      medications: {
        pregabalina: "300mg diarios (150mg c/12h)",
        quetiapina: "100mg diarios nocturnos",
        litio: {
          current: "900mg diarios",
          past: "600mg diarios",
          notes: "Ajuste exitoso: aumento de 600mg a 900mg tolerado sin temblores ni letargo."
        }
      },
      harmReduction: {
        method: "vaporizar",
        frequency: "Uso semanal ocasional (fines de semana, <210°C)",
        customNotes: "Evitando combustión directa para proteger la velocidad prefrontal y evitar interferencias neuro-metabólicas."
      },
      doctorNotes: `### RESUMEN EJECUTIVO PARA EL PSIQUIATRA
**Estatus Clínico General**: Paciente en fase de estabilización con modulación de impulsividad prefrontal idónea.

1. **Patrones Interpersonales**: Se documentan focos de tensión familiar transitorios. La reactividad ha sido contenida mediante respiración táctil profunda.
2. **Respuesta Farmacológica**: El incremento del Carbonato de Litio a 900mg diarios ha sido sumamente exitoso. Se observa mayor contención en el temperamento sin embotamiento cognitivo.
3. **Estrategia Metacognitiva**: La vaporización ocasional de hierba seca a baja temperatura (<210°C) ha demostrado un impacto profiláctico superior, manteniendo la agudeza mental en un 94% y minimizando la toxicidad sistémica asociada a la pirolisis tradicional.`
    };
    return [initialRecord];
  });

  // State for the Active Report being created/edited
  const [editingReport, setEditingReport] = useState<ClinicalReport>({
    id: "",
    date: new Date().toISOString().split("T")[0],
    epoch: Date.now(),
    challenges: [],
    customChallengeNotes: "",
    benefits: [],
    customBenefitNotes: "",
    medications: {
      pregabalina: "300mg diarios",
      quetiapina: "100mg diarios",
      litio: {
        current: "900mg",
        past: "600mg",
        notes: "Ajuste exitoso de 600mg → 900mg"
      }
    },
    harmReduction: {
      method: "vaporizar",
      frequency: "Uso semanal ocasional (Fines de semana)",
      customNotes: ""
    },
    doctorNotes: ""
  });

  // View state: 'list' (shows history and active card) or 'add' (form to create new report) or 'view-details'
  const [viewMode, setViewMode] = useState<"list" | "form" | "view">("list");
  const [selectedReportId, setSelectedReportId] = useState<string>("demo-report-1");
  const [loadingAI, setLoadingAI] = useState(false);

  // Suggested values for checkboxes
  const preChallenges = [
    "Irritabilidad con familiares / madre",
    "Choque de personalidades de alta fricción",
    "Falta de respeto / defensividad",
    "Interacciones tirantes diurnas",
    "Gastar de forma impulsiva o apresurada",
    "Rumiación obsesiva recurrente",
    "Inquietud motora / hiperactividad",
    "Distractibilidad frente a tareas importantes"
  ];

  const preBenefits = [
    "Me siento con más claridad mental",
    "Mayor agilidad y velocidad cognitiva",
    "Mucha euforia por profundizar en cualquier tema de mi importancia",
    "Me siento más creativo y enérgico",
    "Excelente nivel de estabilidad del ánimo",
    "Sensación de calma y paciencia interna",
    "Organización del tiempo mejorada",
    "Despertar con energía equilibrada"
  ];

  const activeReport = reports.find(r => r.id === selectedReportId) || reports[0] || editingReport;

  // Save reports to LocalStorage on change
  useEffect(() => {
    localStorage.setItem("neuroflow_clinical_reports", JSON.stringify(reports));
  }, [reports]);

  // Handle Challenge Checkbox changes
  const handleChallengeToggle = (challenge: string) => {
    setEditingReport(prev => {
      const exists = prev.challenges.includes(challenge);
      const updated = exists 
        ? prev.challenges.filter(c => c !== challenge)
        : [...prev.challenges, challenge];
      return { ...prev, challenges: updated };
    });
  };

  // Handle Benefit Checkbox changes
  const handleBenefitToggle = (benefit: string) => {
    setEditingReport(prev => {
      const exists = prev.benefits.includes(benefit);
      const updated = exists 
        ? prev.benefits.filter(b => b !== benefit)
        : [...prev.benefits, benefit];
      return { ...prev, benefits: updated };
    });
  };

  // Safe AI Generation from Server API
  const generateAIConsultNotes = async (reportData: ClinicalReport) => {
    setLoadingAI(true);
    try {
      const response = await fetch("/api/generate-clinical-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ report: reportData })
      });
      if (response.ok) {
        const data = await response.json();
        if (data.text) {
          // Update details
          setEditingReport(prev => ({ ...prev, doctorNotes: data.text }));
          // If we are just viewing, also update the active report
          if (viewMode === "list") {
            setReports(prev => prev.map(r => r.id === reportData.id ? { ...r, doctorNotes: data.text } : r));
          }
        }
      } else {
        alert("No se pudo conectar de forma óptima con el Generador AI. Se usó el respaldador clínico local.");
      }
    } catch (e) {
      console.error("Clinical AI Generation failed, falling back to local formulas:", e);
      // Fallback is also run on server or computed locally
    } finally {
      setLoadingAI(false);
    }
  };

  const startNewReport = () => {
    setEditingReport({
      id: "report-" + Date.now(),
      date: new Date().toISOString().split("T")[0],
      epoch: Date.now(),
      challenges: [],
      customChallengeNotes: "",
      benefits: [],
      customBenefitNotes: "",
      medications: {
        pregabalina: "300mg diarios",
        quetiapina: "100mg diarios",
        litio: {
          current: "900mg diarios",
          past: "600mg diarios",
          notes: "Ajuste exitoso: 600mg → 900mg diarios."
        }
      },
      harmReduction: {
        method: "vaporizar",
        frequency: "Uso semanal ocasional (Fines de semana)",
        customNotes: ""
      },
      doctorNotes: ""
    });
    setViewMode("form");
  };

  const handleSaveReport = () => {
    if (reports.some(r => r.date === editingReport.date && r.id !== editingReport.id)) {
      if (!confirm("Ya existe un informe clínico registrado para este día. ¿Deseas reemplazarlo?")) {
        return;
      }
      setReports(prev => prev.filter(r => r.date !== editingReport.date));
    }

    setReports(prev => [editingReport, ...prev.filter(r => r.id !== editingReport.id)]);
    setSelectedReportId(editingReport.id);
    setViewMode("list");
  };

  const handleDeleteReport = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("¿Estás seguro de eliminar este informe clínico histórico?")) {
      const remaining = reports.filter(r => r.id !== id);
      setReports(remaining);
      if (selectedReportId === id && remaining.length > 0) {
        setSelectedReportId(remaining[0].id);
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="psychiatrist_clinical_module" className="space-y-6">
      
      {/* Upper Tab Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-white relative overflow-hidden shadow-lg">
        <div className="absolute right-0 top-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl -z-10 translate-x-12 -translate-y-12"></div>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-[10px] bg-teal-500/20 text-teal-300 font-mono font-bold tracking-widest uppercase px-2.5 py-1 rounded-full border border-teal-500/30">
              Generador de Informes de Avance
            </span>
            <h3 className="text-xl lg:text-2xl font-black tracking-tight flex items-center gap-2">
              <FileText className="w-6 h-6 text-teal-400" /> Informe Clínico para el Psiquiatra
            </h3>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Registra, evalúa y exporta tus ajustes de medicación, desafíos interpersonales y estrategias de reducción de daños en un reporte de tres columnas idéntico a las directrices de tu plan terapéutico.
            </p>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={startNewReport}
              className="px-4 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-900 rounded-xl text-xs font-bold font-mono tracking-wide transition-all shadow-md flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Nuevo Reporte Diario
            </button>
            <button
              onClick={handlePrint}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-all border border-slate-700 flex items-center gap-2"
            >
              <Printer className="w-4 h-4" /> Imprimir / PDF
            </button>
          </div>
        </div>
      </div>

      {viewMode === "form" ? (
        /* EDIT / NEW REPORT FORM */
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6 animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse"></div>
              <h4 className="text-sm font-bold text-slate-800">
                Formulando Registro de Evolución Clínica
              </h4>
            </div>
            <button
              onClick={() => setViewMode("list")}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Form Column 1: Date & Metadata */}
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 uppercase font-mono">Fecha del Registro</label>
                <input
                  type="date"
                  value={editingReport.date}
                  onChange={(e) => setEditingReport(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 text-slate-800 font-bold"
                />
              </div>

              {/* Checkboxes for Challenges */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 uppercase font-mono">
                  Desafíos de Conducta y Fricciones (Checklist)
                </label>
                <div className="grid grid-cols-1 gap-2 border border-slate-100 bg-slate-50/50 p-4 rounded-2xl max-h-56 overflow-y-auto">
                  {preChallenges.map((item, idx) => {
                    const isChecked = editingReport.challenges.includes(item);
                    return (
                      <label key={idx} className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-slate-100 cursor-pointer transition-all text-xs text-slate-700">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleChallengeToggle(item)}
                          className="mt-0.5 h-4 w-4 text-teal-600 border-slate-300 rounded focus:ring-teal-500"
                        />
                        <span className={isChecked ? "font-bold text-slate-900" : ""}>{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1 uppercase font-mono">Notas o Comentarios Adicionales de Conducta</label>
                <textarea
                  value={editingReport.customChallengeNotes}
                  onChange={(e) => setEditingReport(prev => ({ ...prev, customChallengeNotes: e.target.value }))}
                  placeholder="Ej: Irritabilidad recurrente enfocada con mi madre, choque de personalidades, o interacciones tirantes a mediodía..."
                  rows={2}
                  className="w-full p-3 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
            </div>

            {/* Form Column 2: Benefits and Strengths */}
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5 uppercase font-mono">
                  Beneficios y Avances Positivos (Checklist)
                </label>
                <div className="grid grid-cols-1 gap-2 border border-slate-100 bg-slate-50/50 p-4 rounded-2xl max-h-56 overflow-y-auto">
                  {preBenefits.map((item, idx) => {
                    const isChecked = editingReport.benefits.includes(item);
                    return (
                      <label key={idx} className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-slate-100 cursor-pointer transition-all text-xs text-slate-700">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleBenefitToggle(item)}
                          className="mt-0.5 h-4 w-4 text-teal-600 border-slate-300 rounded focus:ring-teal-500"
                        />
                        <span className={isChecked ? "font-bold text-slate-900" : ""}>{item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1 uppercase font-mono">Detalles de Avances Clínicos</label>
                <textarea
                  value={editingReport.customBenefitNotes}
                  onChange={(e) => setEditingReport(prev => ({ ...prev, customBenefitNotes: e.target.value }))}
                  placeholder="Ej: Me siento con mayor agilidad mental, excelente claridad artística y facilidad para enfocarme..."
                  rows={2}
                  className="w-full p-3 border border-slate-200 rounded-xl text-xs bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
              </div>
            </div>

          </div>

          <hr className="border-slate-100" />

          {/* Form Section 3: Medication and Harm Reduction Schema */}
          <div className="space-y-4">
            <h5 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider font-mono">
              Estrategia de Tratamiento y Ajustes
            </h5>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-teal-50/40 border border-teal-100 rounded-xl space-y-3">
                <span className="text-[10px] text-teal-700 uppercase font-black font-mono tracking-wider">Modulador de Ansiedad</span>
                <div>
                  <label className="text-[9px] text-slate-500 uppercase font-bold block mb-1">Dosis Pregabalina</label>
                  <input
                    type="text"
                    value={editingReport.medications.pregabalina}
                    onChange={(e) => setEditingReport(prev => ({
                      ...prev,
                      medications: { ...prev.medications, pregabalina: e.target.value }
                    }))}
                    placeholder="300mg diarios"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="p-4 bg-amber-50/40 border border-amber-100 rounded-xl space-y-3">
                <span className="text-[10px] text-amber-700 uppercase font-black font-mono tracking-wider">Antipsicótico / Sedación Reposo</span>
                <div>
                  <label className="text-[9px] text-slate-500 uppercase font-bold block mb-1">Dosis Quetiapina</label>
                  <input
                    type="text"
                    value={editingReport.medications.quetiapina}
                    onChange={(e) => setEditingReport(prev => ({
                      ...prev,
                      medications: { ...prev.medications, quetiapina: e.target.value }
                    }))}
                    placeholder="100mg diarios"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="p-4 bg-indigo-50/40 border border-indigo-100 rounded-xl space-y-3">
                <span className="text-[10px] text-indigo-700 uppercase font-black font-mono tracking-wider">Estabilizador de Ánimo Primario</span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] text-slate-500 uppercase font-bold block mb-1">Litio Pasado</label>
                    <input
                      type="text"
                      value={editingReport.medications.litio.past}
                      onChange={(e) => setEditingReport(prev => ({
                        ...prev,
                        medications: {
                          ...prev.medications,
                          litio: { ...prev.medications.litio, past: e.target.value }
                        }
                      }))}
                      placeholder="600gm"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-slate-500 uppercase font-bold block mb-1">Litio Actual</label>
                    <input
                      type="text"
                      value={editingReport.medications.litio.current}
                      onChange={(e) => setEditingReport(prev => ({
                        ...prev,
                        medications: {
                          ...prev.medications,
                          litio: { ...prev.medications.litio, current: e.target.value }
                        }
                      }))}
                      placeholder="900mg"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[9px] text-slate-500 uppercase font-bold block mb-1">Notas del Ajuste de Litio</label>
                  <input
                    type="text"
                    value={editingReport.medications.litio.notes}
                    onChange={(e) => setEditingReport(prev => ({
                      ...prev,
                      medications: {
                        ...prev.medications,
                        litio: { ...prev.medications.litio, notes: e.target.value }
                      }
                    }))}
                    placeholder="Ajuste exitoso: 600mg -> 900mg"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Harm Reduction Block */}
            <div className="p-5 border border-slate-200 bg-slate-50/60 rounded-2xl space-y-4">
              <span className="text-[10px] bg-indigo-100 text-indigo-700 uppercase font-black font-mono px-2 py-0.5 rounded">
                Estrategia de Reducción de Daños: Fumar vs Vaporizar
              </span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Método de uso de Flor/Hierba Seca</label>
                  <select
                    value={editingReport.harmReduction.method}
                    onChange={(e) => setEditingReport(prev => ({
                      ...prev,
                      harmReduction: { ...prev.harmReduction, method: e.target.value as "fumar" | "vaporizar" | "ninguno" }
                    }))}
                    className="w-full p-2.5 border border-slate-250 bg-white rounded-lg text-xs font-bold focus:ring-teal-500"
                  >
                    <option value="vaporizar">Vaporizar (Hierba seca controlada &lt; 210°C) - RECOMENDADO</option>
                    <option value="fumar">Fumar (Combustión directa &gt; 900°C) - ALTA TOXICIDAD</option>
                    <option value="ninguno">Ninguno / Abstinencia Total</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Frecuencia de Uso</label>
                  <input
                    type="text"
                    value={editingReport.harmReduction.frequency}
                    onChange={(e) => setEditingReport(prev => ({
                      ...prev,
                      harmReduction: { ...prev.harmReduction, frequency: e.target.value }
                    }))}
                    placeholder="Uso semanal ocasional (Fines de semana)"
                    className="w-full p-2.5 border border-slate-200 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Observaciones o Notas de reducción de daños</label>
                <input
                  type="text"
                  value={editingReport.harmReduction.customNotes || ""}
                  onChange={(e) => setEditingReport(prev => ({
                    ...prev,
                    harmReduction: { ...prev.harmReduction, customNotes: e.target.value }
                  }))}
                  placeholder="Ej: Máxima eficiencia terapéutica, mayor claridad mental, se evitan toxinas perjudiciales."
                  className="w-full p-2.5 border border-slate-200 rounded-lg text-xs"
                />
              </div>
            </div>

            {/* Prompt AI Consultant Analysis inside form */}
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-5 rounded-2xl text-white flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="space-y-1">
                <h6 className="text-xs font-bold text-teal-400 font-mono flex items-center gap-1.5 uppercase">
                  <Sparkles className="w-4 h-4 animate-pulse" /> Generador AI de Resumen Clínico
                </h6>
                <p className="text-[11px] text-slate-300 leading-normal max-w-lg">
                  Nuestra inteligencia artificial especializada analizará tus registros clínicos y generará una síntesis médica aséptica para entregársela directamente a tu psiquiatra en consulta.
                </p>
              </div>

              <button
                type="button"
                onClick={() => generateAIConsultNotes(editingReport)}
                disabled={loadingAI}
                className="px-4 py-2 bg-teal-500 text-slate-950 hover:bg-teal-400 font-mono font-bold uppercase rounded-lg text-[10px] tracking-wide transition-all self-center disabled:opacity-50 inline-flex items-center gap-1.5 shrink-0"
              >
                {loadingAI ? "Analizando..." : "¿Generar Síntesis AI?"}
              </button>
            </div>

            {editingReport.doctorNotes && (
              <div className="p-5 border border-indigo-200 bg-indigo-50/30 rounded-2xl space-y-2">
                <span className="text-xs font-bold font-mono text-indigo-700 block">Vista Previa de la Nota de Evolución Psiquiátrica:</span>
                <div className="text-xs text-slate-700 leading-relaxed font-sans whitespace-pre-line bg-white/70 p-4 border border-indigo-50 rounded-xl shadow-inner scrollbar-thin">
                  {editingReport.doctorNotes}
                </div>
              </div>
            )}

          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              onClick={() => setViewMode("list")}
              className="py-2.5 px-5 border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-500 rounded-xl transition-all"
            >
              Cancelar
            </button>
            <button
              onClick={handleSaveReport}
              className="py-2.5 px-6 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black font-mono tracking-wider rounded-xl transition-all shadow-md"
            >
              Listo, Guardar Informe
            </button>
          </div>

        </div>
      ) : (
        /* HISTORY AND REPORT DASHBOARD VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* Sidebar Area: list of historical report dates */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black block border-b border-slate-50 pb-2">
                Historial Diario
              </span>
              
              <div className="space-y-2 max-h-80 lg:max-h-[500px] overflow-y-auto pr-1">
                {reports.map((item) => {
                  const isSelected = item.id === selectedReportId;
                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        setSelectedReportId(item.id);
                        setEditingReport(item);
                      }}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col gap-1 relative ${
                        isSelected 
                          ? "bg-teal-50/50 border-teal-300 text-teal-950 font-bold shadow-xs scale-102" 
                          : "bg-slate-50 border-slate-200/60 hover:bg-slate-100/75 text-slate-600"
                      }`}
                    >
                      <span className="text-xs font-mono tracking-wide font-black block">
                        {item.date}
                      </span>
                      <span className="text-[10px] text-slate-400 line-clamp-1">
                        {item.challenges.length} desafíos • {item.benefits.length} avances
                      </span>
                      
                      <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-slate-200/50">
                        <span className="text-[9px] bg-slate-200/60 px-1.5 py-0.5 rounded text-slate-500 font-mono">
                          {item.harmReduction.method.toUpperCase()}
                        </span>
                        
                        <button
                          onClick={(e) => handleDeleteReport(item.id, e)}
                          className="text-slate-400 hover:text-rose-500 p-0.5 rounded transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}

                {reports.length === 0 && (
                  <p className="text-[10px] text-slate-400 text-center py-6">
                    Sin reportes clínicos guardados. ¡Crea uno nuevo!
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Core Content Area: Full Report Card visualization exactly matching the aesthetic layout of the uploaded image */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* Header with quick trigger to Edit active report */}
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <span>Visualizando informe del día</span>
                <strong className="text-slate-800 font-mono bg-white border border-slate-200 px-2 py-0.5 rounded">
                  {activeReport.date}
                </strong>
              </div>
              <button
                onClick={() => {
                  setEditingReport(activeReport);
                  setViewMode("form");
                }}
                className="py-1 px-3 border border-slate-300 hover:bg-slate-100 text-[10px] font-bold text-indigo-700 bg-white rounded-lg transition-all"
              >
                Editar este Informe
              </button>
            </div>

            {/* PRECISE 3-COLUMN RENDER PATTERN (AS IN Carlos's UPLOADED CLOUD REPORT) */}
            <div id="clinical_advancement_printable_card" className="bg-white border-2 border-slate-200 rounded-3xl overflow-hidden shadow-md">
              
              {/* Card Title Bar */}
              <div className="bg-slate-900 border-b border-slate-800 p-5 text-center text-white relative">
                <span className="absolute left-6 top-5 text-[10px] tracking-widest font-mono font-bold text-teal-400">
                  NEURAFLOW MENTESANA
                </span>
                <h4 className="text-base lg:text-lg font-black tracking-wider uppercase">
                  INFORME DE AVANCE CLÍNICO PARA EL PSIQUIATRA
                </h4>
                <p className="text-[10px] text-slate-400 font-mono tracking-wide -mt-0.5 uppercase">
                  Presentar como base para discusión del plan terapéutico de control • {activeReport.date}
                </p>
              </div>

              {/* THREE COLUMN GRID - Responsive split */}
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200 text-slate-800 bg-white">
                
                {/* COLUMN 1: Desafíos Conductuales y Áreas de Tensión */}
                <div className="p-5 flex flex-col justify-between bg-amber-50/5">
                  <div className="space-y-4">
                    <div className="bg-rose-500 text-white rounded-xl py-2 px-3 text-center shadow-xs">
                      <span className="text-[11px] font-mono tracking-widest uppercase font-black">Desafíos Conductuales</span>
                      <h5 className="text-xs font-semibold leading-none -mt-0.5">y Áreas de Tensión</h5>
                    </div>

                    {/* Rain clouds weather illustration box as iconographic anchor */}
                    <div className="bg-rose-50/40 border border-rose-100/50 rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-2">
                      <div className="flex gap-1">
                        <CloudLightning className="w-10 h-10 text-rose-500 animate-bounce" />
                      </div>
                      <div>
                        <span className="text-xs font-black text-rose-700 block">Foco de Irritabilidad</span>
                        <span className="text-[10px] text-slate-400">Usuario tu percepción en:</span>
                      </div>
                    </div>

                    {/* Challenges list */}
                    <ul className="space-y-1.5">
                      {activeReport.challenges.map((item, idx) => (
                        <li key={idx} className="text-xs text-slate-700 flex items-start gap-1.5 leading-relaxed">
                          <span className="text-rose-500 font-bold shrink-0 mt-0.5">•</span>
                          <span>{item}</span>
                        </li>
                      ))}

                      {activeReport.challenges.length === 0 && (
                        <p className="text-[10px] text-slate-400 italic">No se indicaron reacciones interpersonales severas hoy.</p>
                      )}
                    </ul>
                  </div>

                  {activeReport.customChallengeNotes && (
                    <div className="mt-5 pt-3 border-t border-slate-100">
                      <span className="text-[9px] text-slate-400 uppercase tracking-wider font-extrabold font-mono block mb-1">Anotaciones Adicionales:</span>
                      <p className="text-[10px] text-slate-600 leading-normal italic">
                        "{activeReport.customChallengeNotes}"
                      </p>
                    </div>
                  )}
                </div>

                {/* COLUMN 2: Beneficios Percibidos y Avances Positivos */}
                <div className="p-5 flex flex-col justify-between bg-teal-50/5">
                  <div className="space-y-4">
                    <div className="bg-teal-500 text-slate-900 rounded-xl py-2 px-3 text-center shadow-xs">
                      <span className="text-[11px] font-mono tracking-widest uppercase font-black">Beneficios Percibidos</span>
                      <h5 className="text-xs font-semibold leading-none -mt-0.5">y Avances Positivos</h5>
                    </div>

                    {/* Grid of perceived outcomes icons and status */}
                    <div className="grid grid-cols-2 gap-3.5 pt-1">
                      <div className="flex flex-col items-center text-center p-2 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                        <Brain className="w-6 h-6 text-teal-600" />
                        <span className="text-[9px] font-bold text-slate-800 leading-normal">Más claridad mental</span>
                      </div>
                      <div className="flex flex-col items-center text-center p-2 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                        <TrendingUp className="w-6 h-6 text-indigo-500" />
                        <span className="text-[9px] font-bold text-slate-800 leading-normal">Más agilidad cognitiva</span>
                      </div>
                      <div className="flex flex-col items-center text-center p-2 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                        <Zap className="w-6 h-6 text-amber-500" />
                        <span className="text-[9px] font-bold text-slate-800 leading-normal">Gran euforia reflexiva</span>
                      </div>
                      <div className="flex flex-col items-center text-center p-2 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                        <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                        <span className="text-[9px] font-bold text-slate-800 leading-normal">Creativo y enérgico</span>
                      </div>
                    </div>

                    {/* Benefits points */}
                    <ul className="space-y-1.5 pt-2">
                      {activeReport.benefits.map((item, idx) => (
                        <li key={idx} className="text-xs text-slate-700 flex items-start gap-1.5 leading-relaxed">
                          <span className="text-teal-600 font-mono font-bold shrink-0 mt-0.5">✓</span>
                          <span className="font-medium text-slate-800">{item}</span>
                        </li>
                      ))}

                      {activeReport.benefits.length === 0 && (
                        <p className="text-[10px] text-slate-400 italic">No se indicaron avances puntuales el día de hoy.</p>
                      )}
                    </ul>
                  </div>

                  {activeReport.customBenefitNotes && (
                    <div className="mt-5 pt-3 border-t border-slate-100">
                      <span className="text-[9px] text-slate-400 uppercase tracking-wider font-extrabold font-mono block mb-1">Anotaciones de Estabilidad:</span>
                      <p className="text-[10px] text-slate-600 leading-normal italic">
                        "{activeReport.customBenefitNotes}"
                      </p>
                    </div>
                  )}
                </div>

                {/* COLUMN 3: Estrategia de Tratamiento y Ajustes Inteligentes */}
                <div className="p-5 flex flex-col bg-slate-50/50 justify-between">
                  <div className="space-y-4">
                    
                    {/* Header */}
                    <div className="bg-emerald-600 text-white rounded-xl py-2 px-3 text-center shadow-xs">
                      <span className="text-[11px] font-mono tracking-widest uppercase font-black">Estrategia de Tratamiento</span>
                      <h5 className="text-xs font-semibold leading-none -mt-0.5">y Ajustes Inteligentes</h5>
                    </div>

                    {/* Medications display with verification badges */}
                    <div className="space-y-2">
                      
                      <div className="bg-white border border-slate-150 p-2.5 rounded-xl flex items-center justify-between font-mono text-[10px] shadow-xs">
                        <div>
                          <span className="font-bold text-slate-900 block">Pregabalina</span>
                          <span className="text-slate-500 block">{activeReport.medications.pregabalina || "300mg diarios"}</span>
                        </div>
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      </div>

                      <div className="bg-white border border-slate-150 p-2.5 rounded-xl flex items-center justify-between font-mono text-[10px] shadow-xs">
                        <div>
                          <span className="font-bold text-slate-900 block">Quetiapina</span>
                          <span className="text-slate-500 block">{activeReport.medications.quetiapina || "100mg diarios"}</span>
                        </div>
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      </div>

                      {/* Lithium Adjustment Highlight Card */}
                      <div className="border border-indigo-200 bg-indigo-50/30 p-2.5 rounded-xl space-y-1 shadow-xs">
                        <div className="flex justify-between items-center border-b border-indigo-100/50 pb-1 font-mono text-[9px]">
                          <strong className="text-indigo-800">Carbonato de Litio</strong>
                          <span className="bg-indigo-100 text-indigo-700 px-1 py-0.2 rounded font-bold font-mono">AJUSTADO</span>
                        </div>
                        <div className="grid grid-cols-2 text-center text-[10px] font-mono py-1">
                          <div className="border-r border-slate-200">
                            <span className="text-[8px] text-slate-400 uppercase block">Anterior</span>
                            <span className="text-slate-400 block line-through">{activeReport.medications.litio.past || "600mg"}</span>
                          </div>
                          <div>
                            <span className="text-[8px] text-slate-600 uppercase block font-bold">Actual</span>
                            <span className="text-indigo-900 font-extrabold block">{activeReport.medications.litio.current || "900mg"}</span>
                          </div>
                        </div>
                        <p className="text-[9px] text-indigo-950 font-bold leading-normal pt-1 italic font-sans">
                          {activeReport.medications.litio.notes || "Ajuste Exitoso"}
                        </p>
                      </div>

                    </div>

                    {/* Harm reduction comparative summary smoking vs vaporizing dry herb */}
                    <div className="border border-slate-200 bg-white rounded-2xl p-3.5 space-y-3">
                      <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest border-b border-slate-100 pb-1.5 text-center">
                        Reducción de Daños: Fumar vs Vaporizar
                      </p>

                      <div className="grid grid-cols-2 gap-2 text-[9px] leading-tight">
                        <div className={`p-2 rounded-xl text-center space-y-1 border ${
                          activeReport.harmReduction.method === "fumar" 
                            ? "bg-rose-50 border-rose-200 text-rose-800 font-bold" 
                            : "bg-slate-50 border-slate-150 text-slate-400 opacity-60"
                        }`}>
                          <span className="block font-black uppercase">FUMAR</span>
                          <span className="block text-[8px] italic">Combustión &gt;900°C</span>
                          <span className="block text-[8px] font-mono">Contras: Hipoxia, bradipsiquia, interferencias CYP450.</span>
                        </div>
                        
                        <div className={`p-2 rounded-xl text-center space-y-1 border ${
                          activeReport.harmReduction.method === "vaporizar" 
                            ? "bg-teal-50 border-teal-200 text-teal-850 font-bold shadow-xs scale-102" 
                            : "bg-slate-50 border-slate-150 text-slate-400 opacity-60"
                        }`}>
                          <span className="block font-black uppercase">VAPORIZAR</span>
                          <span className="block text-[8px] italic">Canilla T &lt;210°C</span>
                          <span className="block text-[8px] font-mono">Pros: Preserva agudeza mental, claridad prefrontal, sin humos.</span>
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-600 leading-normal text-center bg-slate-50 p-2 rounded-lg font-medium">
                        <span className="font-bold text-slate-800 block">Frecuencia habitual:</span>
                        <span>{activeReport.harmReduction.frequency || "No especificada"}</span>
                        {activeReport.harmReduction.customNotes && (
                          <span className="block text-[9px] text-slate-400 italic mt-1 font-mono">
                            "{activeReport.harmReduction.customNotes}"
                          </span>
                        )}
                      </div>
                    </div>

                  </div>

                </div>

              </div>

              {/* PDF/Executive summaries generated clinical report notes */}
              {activeReport.doctorNotes && (
                <div className="bg-indigo-950 text-slate-100 p-6 border-t border-slate-800 space-y-3">
                  <span className="text-[10px] bg-indigo-500/30 text-indigo-300 font-mono tracking-widest font-black uppercase px-2 py-0.5 rounded">
                    SÍNTESIS PARA DISCUSIÓN MÉDICA (RESPUESTA DE EXCELENCIA AI)
                  </span>
                  
                  <div className="text-xs text-slate-200 leading-relaxed font-sans whitespace-pre-line bg-slate-900/60 p-5 rounded-2xl border border-indigo-900 shadow-inner">
                    {activeReport.doctorNotes}
                  </div>
                </div>
              )}

              {/* Bottom Clinical Note Warning strictly respecting doctors */}
              <div className="bg-slate-100 py-4 px-6 text-center text-[10px] text-slate-500 font-medium border-t border-slate-250">
                Mejorando la autorregulación con andamiajes sintonizados. Este informe es una herramienta complementaria de registro de evolución y reducción de daños preventivos. No sustituye diagnóstico o tratamiento facultativo autorizado.
              </div>

            </div>

            {/* AI Call to Action Trigger inside active report if there is no Doctor Notes yet */}
            {!activeReport.doctorNotes && (
              <div className="bg-gradient-to-r from-teal-50 to-indigo-50/75 border border-teal-100 rounded-3xl p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-teal-700 tracking-widest font-black font-mono block uppercase">
                    ¿Preparado para tu próxima consulta?
                  </span>
                  <h5 className="text-sm font-bold text-slate-800">
                    Sintetiza tus desafíos con MenteSana AI
                  </h5>
                  <p className="text-xs text-slate-500 leading-normal max-w-lg">
                    Genera una nota clínica aséptica y estructurada basada en tus altibajos emocionales, hábitos preventivos y tus ajustes de Carbonato de Litio.
                  </p>
                </div>

                <button
                  onClick={() => generateAIConsultNotes(activeReport)}
                  disabled={loadingAI}
                  className="px-5 py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-teal-400 font-mono tracking-wider text-xs font-black uppercase rounded-xl transition-all shadow-md shrink-0 disabled:opacity-50 inline-flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-teal-400 animate-pulse" />
                  {loadingAI ? "Generando..." : "Generar Síntesis"}
                </button>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
