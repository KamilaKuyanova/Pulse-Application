/**
 * Drift state derived from energy delta, focus density, and activity/rest balance.
 */
export type DriftStateKind =
  | "flow"
  | "stable"
  | "fatigued"
  | "overloaded"
  | "recovery";

export interface DriftState {
  kind: DriftStateKind;
  /** 0–1, for glow intensity and motion subtlety */
  intensity: number;
  /** Short label for UI */
  label: string;
}

/**
 * One point on the energy flow timeline (approximate time + energy level).
 */
export interface EnergyTimelinePoint {
  /** Approximate time "HH:mm" */
  time: string;
  /** 0–100 energy at this point */
  energy: number;
  /** Optional cause tag for tooltip */
  cause?: "sleep" | "activity" | "focus" | "hydration" | "rest";
}

/**
 * Micro-intervention suggestion. Max one at a time; only when drift worsens.
 * Visual only; dismissible; fade if ignored.
 */
export interface MicroIntervention {
  id: string;
  text: string;
  type:
    | "reset"
    | "hydrate"
    | "movement"
    | "sensory_reset"
    | "physical_reset"
    | "cognitive_unload";
}
