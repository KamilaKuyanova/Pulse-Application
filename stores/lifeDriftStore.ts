"use client";

import { create } from "zustand";
import type { DriftMoment } from "@/lib/drift/detectDriftMoment";

const TODAY_KEY = "life_drift_date";
const INTENT_SHOWN_KEY = "life_drift_intent_shown_date";

function getTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function getIntentShownDate(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(INTENT_SHOWN_KEY);
  } catch {
    return null;
  }
}

function setIntentShownDate(date: string): void {
  try {
    localStorage.setItem(INTENT_SHOWN_KEY, date);
  } catch {
    // ignore
  }
}

interface LifeDriftState {
  /** Session-only; one at a time. Cleared after display or on next qualifying moment. */
  currentDriftMoment: DriftMoment | null;
  /** Last time an intervention was shown (for 90-min cooldown). */
  lastInterventionAt: number | null;
  /** When true, do not show interventions (e.g. user in focus mode). */
  inFocusSession: boolean;
  /** App open count this session; reset when date changes. */
  appOpenCount: number;
  /** Date used for appOpenCount; when different from today, reset count. */
  appOpenDate: string;
  /** Intent shown once per day (persisted to localStorage as date string). */
  intentShownDate: string | null;
  /** Previous focus density for drift moment detection (0–1). */
  previousFocusDensity: number | null;
  /** Previous activity minutes for drift moment detection. */
  previousActivityMin: number | null;

  setDriftMoment: (moment: DriftMoment | null) => void;
  setLastInterventionAt: (at: number | null) => void;
  setInFocusSession: (value: boolean) => void;
  recordAppOpen: () => void;
  markIntentShown: () => void;
  getIntentShownDate: () => string | null;
  setPreviousFocusDensity: (d: number | null) => void;
  setPreviousActivityMin: (m: number | null) => void;
}

export const useLifeDriftStore = create<LifeDriftState>((set) => ({
  currentDriftMoment: null,
  lastInterventionAt: null,
  inFocusSession: false,
  appOpenCount: 0,
  appOpenDate: getTodayISO(),
  intentShownDate: null,
  previousFocusDensity: null,
  previousActivityMin: null,

  setDriftMoment(moment) {
    set({ currentDriftMoment: moment });
  },

  setLastInterventionAt(at) {
    set({ lastInterventionAt: at });
  },

  setInFocusSession(value) {
    set({ inFocusSession: value });
  },

  recordAppOpen() {
    const today = getTodayISO();
    set((s) => {
      if (s.appOpenDate !== today) {
        return { appOpenCount: 1, appOpenDate: today };
      }
      return { appOpenCount: s.appOpenCount + 1 };
    });
  },

  markIntentShown() {
    const today = getTodayISO();
    setIntentShownDate(today);
    set({ intentShownDate: today });
  },

  getIntentShownDate() {
    return getIntentShownDate();
  },

  setPreviousFocusDensity(d) {
    set({ previousFocusDensity: d });
  },

  setPreviousActivityMin(m) {
    set({ previousActivityMin: m });
  },
}));
