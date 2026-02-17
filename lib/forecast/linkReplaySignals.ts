import type { DailyDataRow } from "@/lib/types/daily";
import type { DayReplay } from "@/types/dayReplay";

/**
 * Signals derived from yesterday's Day Replay and energy_score.
 * Used to adjust today's forecast: baseline, morning ramp, afternoon dip, evening rebound.
 */
export interface ReplaySignals {
  /** Multiplier for morning energy ramp (e.g. <1 if yesterday ended in fatigue). */
  morningRampFactor: number;
  /** Severity of afternoon dip (e.g. >1 if late focus overload). */
  afternoonDipSeverity: number;
  /** Strength of evening rebound (e.g. >1 if recovery detected in replay). */
  eveningReboundFactor: number;
  /** What is carrying over from yesterday into today. */
  carryover: "fatigue" | "recovery" | "overload" | "stability";
}

/**
 * Derives replay signals from yesterday's row (day_replay + energy_score).
 * Deterministic: keywords in moment titles/narratives and closing energy.
 */
export function linkReplaySignals(yesterday: DailyDataRow | null): ReplaySignals {
  const replay = yesterday?.day_replay ?? null;
  const yesterdayEnergy = yesterday?.energy_score ?? 50;

  const defaultSignals: ReplaySignals = {
    morningRampFactor: 1,
    afternoonDipSeverity: 1,
    eveningReboundFactor: 1,
    carryover: "stability",
  };

  if (!replay?.moments?.length) {
    if (yesterdayEnergy < 40) {
      return {
        morningRampFactor: 0.85,
        afternoonDipSeverity: 1.1,
        eveningReboundFactor: 1,
        carryover: "fatigue",
      };
    }
    if (yesterdayEnergy >= 65) {
      return { ...defaultSignals, carryover: "stability" };
    }
    return defaultSignals;
  }

  const titles = replay.moments.map((m) => m.title.toLowerCase()).join(" ");
  const narratives = replay.moments.map((m) => m.narrative.toLowerCase()).join(" ");
  const combined = titles + " " + narratives;
  const closing = replay.moments[replay.moments.length - 1];
  const closingImpact = closing?.impact ?? 0;

  let morningRampFactor = 1;
  let afternoonDipSeverity = 1;
  let eveningReboundFactor = 1;
  let carryover: ReplaySignals["carryover"] = "stability";

  if (
    combined.includes("fatigue") ||
    combined.includes("early fatigue") ||
    closingImpact <= -5
  ) {
    carryover = "fatigue";
    morningRampFactor = 0.82;
    afternoonDipSeverity = 1.15;
  }

  if (
    combined.includes("recovery") ||
    combined.includes("recovery initiated") ||
    (closingImpact >= 5 && yesterdayEnergy >= 50)
  ) {
    if (carryover === "stability") carryover = "recovery";
    eveningReboundFactor = 1.2;
    if (carryover === "recovery") morningRampFactor = 1.05;
  }

  if (
    combined.includes("overload") ||
    combined.includes("cognitive overload") ||
    combined.includes("late focus")
  ) {
    afternoonDipSeverity = Math.max(afternoonDipSeverity, 1.25);
    if (carryover === "stability") carryover = "overload";
  }

  if (combined.includes("hydration") && combined.includes("low")) {
    afternoonDipSeverity *= 1.05;
  }

  if (yesterdayEnergy >= 70 && carryover === "stability") {
    morningRampFactor = 1.08;
  }

  return {
    morningRampFactor: Math.max(0.7, Math.min(1.2, morningRampFactor)),
    afternoonDipSeverity: Math.max(0.8, Math.min(1.4, afternoonDipSeverity)),
    eveningReboundFactor: Math.max(0.9, Math.min(1.3, eveningReboundFactor)),
    carryover,
  };
}
