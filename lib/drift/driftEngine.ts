import type { DailyDataRow } from "@/lib/types/daily";
import type {
  DriftState,
  DriftStateKind,
  EnergyTimelinePoint,
  MicroIntervention,
} from "./types";

export interface DriftEngineInput {
  previousEnergyScore?: number | null;
  previousDriftKind?: DriftStateKind | null;
}

/**
 * Computes drift state from daily data: energy delta, focus density, activity vs rest.
 * Deterministic; no AI. Pass previousEnergyScore/previousDriftKind from store for delta and interventions.
 */
export function computeDriftState(
  row: DailyDataRow | null,
  input?: DriftEngineInput
): DriftState | null {
  if (!row) return null;

  const energy = row.energy_score;
  const focusMin = row.focus_minutes;
  const activityMin = row.activity_minutes;
  const hydrationMl = row.hydration_ml;
  const sleepHours = row.sleep_hours;

  const delta =
    input?.previousEnergyScore != null ? energy - input.previousEnergyScore : 0;

  // Focus density: focus minutes vs "expected" for a full day (e.g. 120 min = 1)
  const focusDensity = Math.min(1, focusMin / 120);
  // Activity vs rest: high activity with low sleep = overloaded; low both = fatigued
  const activityRestBalance =
    activityMin / 60 + (sleepHours >= 7 ? 0.5 : 0) - (sleepHours < 5 ? 0.5 : 0);

  let kind: DriftStateKind;
  let intensity: number;

  if (energy >= 70 && delta >= 0 && focusDensity >= 0.4) {
    kind = "flow";
    intensity = 0.4 + Math.min(0.4, (energy - 70) / 50);
  } else if (energy >= 55 && delta >= -5 && activityRestBalance >= 0.3) {
    kind = "stable";
    intensity = 0.3 + Math.min(0.3, (energy - 55) / 50);
  } else if (energy < 40 || (delta < -10 && energy < 55)) {
    kind = "fatigued";
    intensity = 0.5 + Math.min(0.3, (40 - Math.min(energy, 40)) / 40);
  } else if (
    focusDensity >= 0.7 &&
    activityMin >= 45 &&
    sleepHours < 6 &&
    energy < 60
  ) {
    kind = "overloaded";
    intensity = 0.6;
  } else if (delta > 5 && energy >= 45 && (hydrationMl >= 1500 || activityMin >= 20)) {
    kind = "recovery";
    intensity = 0.35 + Math.min(0.25, delta / 20);
  } else {
    kind = "stable";
    intensity = 0.25;
  }

  const labels: Record<DriftStateKind, string> = {
    flow: "Flow",
    stable: "Stable",
    fatigued: "Fatigued",
    overloaded: "Overloaded",
    recovery: "Recovery",
  };
  return { kind, intensity: Math.min(1, intensity), label: labels[kind] };
}

export type { DriftStateKind };

/**
 * Builds a synthetic energy timeline from daily data (no intraday timestamps).
 * Spreads sleep → morning, activity/focus/hydration across the day for visualization.
 */
export function buildEnergyTimeline(row: DailyDataRow | null): EnergyTimelinePoint[] {
  if (!row) return [];

  const energy = row.energy_score;
  const sleep = row.sleep_hours;
  const activity = row.activity_minutes;
  const focus = row.focus_minutes;
  const hydration = row.hydration_ml;

  // Baseline from sleep: morning energy
  const morningEnergy = Math.min(100, Math.max(0, (sleep / 8) * 60 + 20));
  const points: EnergyTimelinePoint[] = [
    { time: "06:00", energy: Math.round(morningEnergy * 0.7), cause: "sleep" },
    { time: "08:00", energy: Math.round(morningEnergy), cause: "sleep" },
  ];

  // Mid morning dip or hold
  const midMorning = Math.round(morningEnergy * 0.9);
  points.push({ time: "10:00", energy: midMorning });

  // Activity and focus push afternoon
  const activityBoost = Math.min(15, (activity / 60) * 15);
  const focusBoost = Math.min(10, (focus / 120) * 10);
  const afternoon = Math.min(100, Math.round(energy * 0.85 + activityBoost + focusBoost));
  points.push({ time: "12:00", energy: Math.round(energy * 0.8), cause: "hydration" });
  points.push({ time: "14:00", energy: afternoon, cause: "focus" });
  points.push({ time: "16:00", energy: Math.round(afternoon * 0.95), cause: "activity" });

  // Current / evening
  const hydrationFactor = hydration >= 2000 ? 1.05 : hydration >= 1000 ? 1 : 0.95;
  const evening = Math.min(100, Math.round(energy * hydrationFactor));
  points.push({ time: "18:00", energy: evening });
  points.push({ time: "21:00", energy: Math.round(evening * 0.9) });

  return points;
}

/**
 * Returns at most one micro-intervention when drift has worsened.
 * No notifications; visual cue only.
 */
export function getMicroIntervention(
  row: DailyDataRow | null,
  currentDrift: DriftState | null,
  previousDriftKind: DriftStateKind | null
): MicroIntervention | null {
  if (!row || !currentDrift) return null;
  if (currentDrift.kind === "flow" || currentDrift.kind === "stable") return null;
  // Only suggest when drift worsened (e.g. moved to fatigued or overloaded)
  const worsened =
    previousDriftKind !== "fatigued" &&
    previousDriftKind !== "overloaded" &&
    (currentDrift.kind === "fatigued" || currentDrift.kind === "overloaded");
  if (!worsened) return null;

  if (row.hydration_ml < 1200)
    return { id: "hydrate", text: "Hydrate now", type: "hydrate" };
  if (row.activity_minutes < 15)
    return { id: "move", text: "Light movement", type: "movement" };
  return { id: "reset", text: "5 min reset", type: "reset" };
}
