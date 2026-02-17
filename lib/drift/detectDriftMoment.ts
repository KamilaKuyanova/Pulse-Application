import type { DailyDataRow } from "@/lib/types/daily";

/**
 * Session-only drift moment: short-lived state change when energy or focus meaningfully shifts.
 * One at a time; not stored.
 */
export interface DriftMoment {
  /** Short sentence for UI */
  sentence: string;
  /** For subtle glow pulse and light motion accent */
  variant: "momentum" | "fatigue" | "recovery" | "overload";
}

const ENERGY_DELTA_MOMENTUM = 8;
const ENERGY_DELTA_FATIGUE = -10;
const ENERGY_DELTA_RECOVERY = 6;
const FOCUS_DENSITY_SPIKE = 0.25;
const INACTIVITY_FOCUS_IMBALANCE = 45;

/**
 * Detects at most one drift moment from energy delta, focus density change, and activity/focus imbalance.
 * Memoize inputs to avoid unnecessary recalc.
 */
export function detectDriftMoment(
  row: DailyDataRow | null,
  input: {
    previousEnergyScore: number | null;
    previousFocusDensity: number | null;
    previousActivityMin: number | null;
  }
): DriftMoment | null {
  if (!row) return null;

  const energy = row.energy_score;
  const focusMin = row.focus_minutes;
  const activityMin = row.activity_minutes;
  const focusDensity = Math.min(1, focusMin / 120);

  const energyDelta =
    input.previousEnergyScore != null ? energy - input.previousEnergyScore : 0;
  const focusDelta =
    input.previousFocusDensity != null
      ? focusDensity - input.previousFocusDensity
      : 0;
  const activityDelta =
    input.previousActivityMin != null
      ? activityMin - input.previousActivityMin
      : 0;

  // Momentum: energy rose meaningfully
  if (energyDelta >= ENERGY_DELTA_MOMENTUM && energy >= 50) {
    return { sentence: "Momentum building", variant: "momentum" };
  }

  // Early fatigue: energy dropped meaningfully
  if (energyDelta <= ENERGY_DELTA_FATIGUE && energy < 55) {
    return { sentence: "Early fatigue detected", variant: "fatigue" };
  }

  // Recovery: energy up after low, with support (hydration/activity)
  if (
    energyDelta >= ENERGY_DELTA_RECOVERY &&
    energy >= 45 &&
    (row.hydration_ml >= 1000 || activityMin >= 15)
  ) {
    return { sentence: "Recovery initiated", variant: "recovery" };
  }

  // Cognitive overload: rapid focus jump + high focus + low sleep
  if (
    focusDelta >= FOCUS_DENSITY_SPIKE &&
    focusDensity >= 0.5 &&
    row.sleep_hours < 6 &&
    energy < 60
  ) {
    return { sentence: "Cognitive overload forming", variant: "overload" };
  }

  // Long inactivity vs activity imbalance: lots of focus, little movement
  if (
    focusMin >= INACTIVITY_FOCUS_IMBALANCE &&
    activityMin < 10 &&
    energy < 55
  ) {
    return { sentence: "Cognitive overload forming", variant: "overload" };
  }

  return null;
}
