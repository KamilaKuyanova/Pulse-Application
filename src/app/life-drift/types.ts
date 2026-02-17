/** Long-term drift direction (abstract, no metrics) */
export type DriftDirection = "stabilizing" | "depleting" | "volatile";

/** Abstract drift vectors and intensity for visualization only */
export interface DriftVectors {
  /** -1 to 1, flow direction */
  dx: number;
  dy: number;
  /** 0–1, strength of drift (for subtle motion) */
  intensity: number;
}

/** Full drift state, updated monthly */
export interface LifeDriftState {
  monthStartIso: string;
  direction: DriftDirection;
  vectors: DriftVectors;
  /** Exactly one reflective insight sentence */
  insight: string;
}

/** Optional weekly suggestion (dismissible) */
export interface WeeklySuggestion {
  weekStartIso: string;
  text: string;
}

export interface LifeDriftPersisted {
  version: number;
  lastUpdateIso: string;
  current: LifeDriftState | null;
  dismissedSuggestionWeek: string | null;
}
