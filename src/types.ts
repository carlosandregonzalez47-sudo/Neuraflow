/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface MoodLog {
  id: string;
  date: string; // ISO string YYYY-MM-DD
  epoch: number; // timestamp
  mood: number; // 1-10 (1: muy bajo/depresivo, 10: muy alto/eufórico)
  energy: number; // 1-10
  focus: number; // 1-10
  impulsivity: number; // 1-10
  sleepHours: number;
  triggers: string[];
  notes: string;
}

export interface CognitiveRecord {
  id: string;
  date: string;
  gameType: "stroop" | "sequence";
  score: number;
  accuracy: number; // 0-100
  timeSpentSeconds: number;
}

export interface PersonalizedAlert {
  id: string;
  title: string;
  description: string;
  category: "tdah" | "bipolar" | "audio" | "general";
  time: string; // HH:MM
  active: boolean;
  soundType: "cuenco" | "binaural" | "campana" | "off";
}

export interface AIInsight {
  guide: string;
  recommendations: string[];
  suggestedFrequency: number; // e.g. 432, 528
  statusLevel: "balanced" | "action-required" | "alert-critical";
}

export interface ClinicalReport {
  id: string;
  date: string; // ISO string YYYY-MM-DD
  epoch: number;
  challenges: string[]; // Desafíos conductuales
  customChallengeNotes?: string;
  benefits: string[]; // Beneficios percibidos y avances
  customBenefitNotes?: string;
  medications: {
    pregabalina: string;
    quetiapina: string;
    litio: {
      current: string;
      past: string;
      notes: string;
    }
  };
  harmReduction: {
    method: "fumar" | "vaporizar" | "ninguno";
    frequency: string;
    customNotes?: string;
  };
  doctorNotes?: string; // Resumen ejecutivo generado para psiquiatra
}
