import type { PulseState } from "../hooks/usePulseEngine";

/** Action categories we correlate with energy state (aligned with Day Replay moment types) */
export type ActionType = "movement" | "hydration" | "focus" | "rest" | "sleep_prep";

/** One observed data point: optional action and resulting energy state */
export interface PEMDataPoint {
  dateIso: string; // YYYY-MM-DD
  action?: ActionType;
  state: PulseState;
  /** For delayed effect: 0 = same period, 1 = next day, 2 = later */
  delaySlot?: 0 | 1 | 2;
}

/** A learned recurring correlation, surfaced as one calm insight */
export interface EnergyPattern {
  id: string;
  actionType: ActionType;
  outcomeState: PulseState;
  delaySlot: 0 | 1 | 2;
  strength: number; // 0–1, used for ordering/filtering only
  insightSentence: string;
  /** Week when this pattern was last updated */
  updatedWeek: string;
}

/** Persisted PEM state (localStorage) */
export interface PEMPersisted {
  dataPoints: PEMDataPoint[];
  lastModelUpdateIso: string; // Start of week YYYY-MM-DD
  patterns: EnergyPattern[];
  version: number;
}
