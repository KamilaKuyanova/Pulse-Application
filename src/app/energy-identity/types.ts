import type { PulseState } from "../hooks/usePulseEngine";

/** Distribution of PulseState over a week (counts or ratios per state) */
export type PulseStateDistribution = Partial<Record<PulseState, number>>;

/** One week of aggregated inputs for identity computation */
export interface WeeklySnapshot {
  weekStartIso: string; // YYYY-MM-DD (Monday)
  pulseDistribution: PulseStateDistribution;
  /** 0–1: how often forecast "matched" (simplified proxy) */
  forecastAlignment: number;
  /** 0–1: recovery-dominated = higher */
  recoveryVsStrain: number;
  /** 0–1: consistency of rhythm (e.g. similar wake/energy patterns) */
  rhythmConsistency: number;
}

/** Abstract parameters driving the energy field and insights (no raw metrics) */
export interface IdentityParams {
  /** 0–1: how steady the field feels */
  stability: number;
  /** 0–1: how much fluctuation */
  turbulence: number;
  /** 0–1: recovery vs strain balance */
  balance: number;
  /** -1 to 1: horizontal drift of the field */
  driftX: number;
  /** -1 to 1: vertical drift */
  driftY: number;
}

/** Full identity state for one month */
export interface EnergyIdentityState {
  monthStartIso: string; // YYYY-MM-DD (first day of month)
  params: IdentityParams;
  /** 2–3 reflective statements, updated monthly */
  insights: string[];
  /** Snapshot of weekly data used (for next month's contrast) */
  weeklySnapshots: WeeklySnapshot[];
}

/** Persisted store for engine */
export interface EnergyIdentityPersisted {
  version: number;
  weeklySnapshots: WeeklySnapshot[];
  lastIdentityUpdateIso: string;
  currentIdentity: EnergyIdentityState | null;
  previousIdentity: EnergyIdentityState | null;
}
