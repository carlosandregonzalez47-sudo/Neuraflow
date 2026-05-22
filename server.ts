/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize the GoogleGenAI instance safely inside a helper
let genAI: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Using offline diagnostic fallback.");
    }
    genAI = new GoogleGenAI({
      apiKey: apiKey || "OFFLINE_MODE",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return genAI;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check Endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // Neural Insights Endpoint using Gemini
  app.post("/api/neuro-insights", async (req, res) => {
    const { moodLog, lastScores } = req.body;

    if (!moodLog) {
      return res.status(400).json({ error: "moodLog is required in body" });
    }

    const {
      mood = 5,
      energy = 5,
      focus = 5,
      impulsivity = 5,
      sleepHours = 8,
      triggers = [],
      notes = ""
    } = moodLog;

    const gameFeedback = lastScores ? JSON.stringify(lastScores) : "No cognitive tests taken of late.";

    const systemPrompt = `Eres un neuropsicólogo experto y guía cognitivo para personas con trastorno bipolar y TDAH (Trastorno por Déficit de Atención e Hiperactividad). Tu objetivo es analizar los datos diarios de estado de ánimo, horas de sueño, nivel de impulsividad, enfoque y desempeño cognitivo del usuario para ofrecer una 'Guía de Ajuste Neuronal' diaria, sumamente empática, cálida, enfocada en la neurodiversidad, sin alarmar, sino fomentando la estabilidad, atención y calma mediante técnicas cognitivas y terapia sónica de cuencos tibetanos. Deberás responder estrictamente usando el esquema JSON solicitado, todo redactado en español.`;

    const promptText = `
    DATOS DEL DÍA DEL USUARIO:
    - Estado de Ánimo: ${mood}/10 (donde 1-3 es depresión/bajo, 4-7 es balance/estabilidad, 8-10 es hipomanía/sobreexcitación)
    - Nivel de Energía: ${energy}/10 (muy bajo a sumamente acelerado)
    - Enfoque / Atención: ${focus}/10
    - Impulsividad: ${impulsivity}/10
    - Horas de Sueño: ${sleepHours} horas
    - Detonantes de hoy: ${triggers.join(", ") || "Ninguno"}
    - Notas del diario: "${notes}"
    - Resultados de ejercicios cognitivos recientes: ${gameFeedback}

    Analiza detalladamente especialmente:
    - Si el sueño es inferior a 6 horas (riesgo crítico de desencadenar un episodio maníaco en bipolaridad o mayor inatención en TDAH).
    - Si la impulsividad y la energía son muy altas mientras que el enfoque es bajo (característico de hiperactividad/TDAH o hipomanía).
    - Si la energía y el ánimo son muy bajos (episodio depresivo).

    Asigna un nivel de alerta preventivo ('balanced', 'action-required' si hay desviaciones ligeras del sueño o impulsividad, 'alert-critical' si hay menos de 5 horas de sueño o combinación extrema de energía alta/baja con inatención) y propón una frecuencia Solfeggio ideal para hoy:
    - 396 Hz (Liberación de miedo y culpa, ideal para depresión o ansiedad severa).
    - 432 Hz (Afinación natural de calma profunda, integral para episodios mixtos / bipolaridad).
    - 528 Hz (Concentración, reparación de enfoque y calma mental, ideal para mejorar TDAH por el día).
    `;

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "OFFLINE_MODE") {
        throw new Error("API Key is missing or invalid");
      }

      const ai = getGenAI();
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: promptText,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              guide: { 
                type: Type.STRING, 
                description: "Párrafo detallado explicativo en español con el análisis neuronal, dándole consejos médicos comprensivos al usuario según su nivel de sueño, bipolaridad o TDAH." 
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array de exactamente 3 recomendaciones o ejercicios prácticos muy cortos, específicos y directos para el día de hoy."
              },
              suggestedFrequency: { 
                type: Type.NUMBER, 
                description: "Frecuencia solfeggio sugerida (número entero como 396, 432 o 528) para relajar o sintonizar." 
              },
              statusLevel: { 
                type: Type.STRING, 
                description: "Debe ser estrictamente uno de: 'balanced', 'action-required', 'alert-critical'." 
              }
            },
            required: ["guide", "recommendations", "suggestedFrequency", "statusLevel"]
          }
        }
      });

      const responseText = response.text || "{}";
      const result = JSON.parse(responseText.trim());
      return res.json(result);

    } catch (error: any) {
      console.warn("Failing back to offline rule-based neural engine:", error.message);
      
      // Smart offline fallback logic for high resilience
      let statusLevel: "balanced" | "action-required" | "alert-critical" = "balanced";
      let suggestedFrequency = 432;
      let guide = "Analizando tu estado actual... Hemos activado el asistente offline. Tu registro indica estabilidad general.";
      let recommendations = [
        "Realiza la terapia sónica con campanas o cuencos tibetanos durante 3 minutos en la pestaña de Terapias.",
        "Monitorea de cerca tus actividades; mantén rutinas regulares si es posible.",
        "Asegura un sueño reparador continuo esta noche."
      ];

      if (sleepHours < 6) {
        statusLevel = "alert-critical";
        suggestedFrequency = 396;
        guide = "Alerta preventiva de descanso: Registrar menos de 6 horas de sueño es un detonante crítico para la desregulación emocional en el espectro bipolar y agrava la inatención en el TDAH. Es prioritario desacelerar tu ritmo neurológico de inmediato.";
        recommendations = [
          "Evita estimulantes como cafeína o pantallas brillantes en las próximas 4 horas.",
          "Realiza una sesión de respiración profunda con Cuenco Tibetano a 136.1 Hz por 5 minutos.",
          "Procura ir a la cama temprano y establece un ambiente fresco y totalmente oscuro."
        ];
      } else if (impulsivity > 7 || energy > 7) {
        statusLevel = "action-required";
        suggestedFrequency = 432;
        guide = "Detección de hiperactividad / estado elevado: Notamos niveles de energía o impulsividad sobre el promedio. En personas con TDAH esto dificulta detener tareas secundarias, y en bipolaridad puede indicar hipomanía temprana.";
        recommendations = [
          "Toma una pausa de hiperenfoque usando el temporizador preventivo de la aplicación.",
          "Sintoniza vibraciones de cuenco tibetano constantes para anclar tu atención corporal.",
          "Haz una lista física de 2 prioridades y pospón compras o decisiones mayores hoy."
        ];
      } else if (mood < 4) {
        statusLevel = "action-required";
        suggestedFrequency = 396;
        guide = "Fase de baja energía y ánimo: Tu registro muestra indicios de vulnerabilidad depresiva o sobrecarga cognitiva. Es normal experimentar baja motivación, no te autoexijas en exceso hoy.";
        recommendations = [
          "Escucha frecuencia Solfeggio de 396 Hz para calmar la rumiación de pensamientos.",
          "Haz un ejercicio cognitivo de baja presión (Atención) para reactivar los circuitos dopaminérgicos suavemente.",
          "Completa tareas en incrementos de solo 10 minutos y descansa."
        ];
      } else if (focus < 5) {
        statusLevel = "action-required";
        suggestedFrequency = 528;
        guide = "Déficit de enfoque: Tus niveles de atención reportados están reducidos. Tu cerebro de TDAH está pidiendo dopamina natural de forma urgente.";
        recommendations = [
          "Juega el ejercicio de Neuro-Atención (Stroop) de la pestaña de Juegos para encender tu corteza prefrontal.",
          "Escucha binaural beats a 528 Hz para la regeneración del enfoque por 10 minutos con audífonos.",
          "Usa la técnica Pomodoro y elimina las pestañas del navegador que no uses."
        ];
      }

      return res.json({
        guide,
        recommendations,
        suggestedFrequency,
        statusLevel
      });
    }
  });

  // Serve static application in production OR Vite middleware in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Neural Helper Server booted on port ${PORT}`);
  });
}

startServer();
