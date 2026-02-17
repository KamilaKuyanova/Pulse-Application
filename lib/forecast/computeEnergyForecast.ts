import type { DailyDataRow } from "@/lib/types/daily";
import type { DayReplayForecastInput, ForecastResult } from "./types";
import { generateForecast } from "./generateForecast";

/**
 * Builds DayReplayForecastInput from a daily row (e.g. yesterday).
 * Maps sleep_hours → sleep_duration, activity_minutes → activity_level, focus_minutes → focus_blocks.
 */
export function dayReplayForecastInputFromRow(row: DailyDataRow): DayReplayForecastInput {
  const activity_level: "low" | "medium" | "high" =
    row.activity_minutes >= 45 ? "high" : row.activity_minutes >= 20 ? "medium" : "low";
  const focus_blocks_completed = Math.floor(row.focus_minutes / 25);
  return {
    day_replay: row.day_replay ?? null,
    sleep_duration: row.sleep_hours,
    sleep_quality: row.sleep_quality ?? null,
    activity_level,
    focus_blocks_completed,
    stress_level: null,
    mood_score: null,
    energy_score: row.energy_score,
  };
}

/**
 * Deterministic insight strings from Day Replay input.
 * 3–5 human-readable insights derived from actual inputs.
 */
export function buildInsightFactors(input: DayReplayForecastInput): string[] {
  const factors: string[] = [];
  const sleepH = input.sleep_duration ?? 0;
  const quality = input.sleep_quality ?? 3;
  const activity = input.activity_level ?? "medium";
  const focusBlocks = input.focus_blocks_completed ?? 0;
  const hasReplay = input.day_replay?.moments?.length ? true : false;

  if (sleepH > 0) {
    if (sleepH < 6) {
      factors.push("Short sleep duration (<6h) lowers morning energy stability.");
    } else if (sleepH >= 7 && quality >= 4) {
      factors.push("Adequate sleep and good quality support a steady energy curve.");
    }
  }
  if (quality >= 1 && quality <= 5 && quality <= 2 && sleepH > 0) {
    factors.push("Low sleep quality can deepen the afternoon dip.");
  }
  if (focusBlocks >= 3 || (hasReplay && focusBlocks >= 2)) {
    factors.push("High focus intensity yesterday increases midday fatigue risk.");
  }
  if (focusBlocks >= 1 && focusBlocks <= 4) {
    factors.push("Moderate focus yesterday supports predictable energy windows.");
  }
  if (quality >= 4 && sleepH >= 6) {
    factors.push("Consistent sleep quality improves afternoon recovery.");
  }
  if (activity === "high") {
    factors.push("High activity yesterday may bring an earlier afternoon dip.");
  }
  if (activity === "low" && (input.energy_score ?? 50) >= 55) {
    factors.push("Light activity with decent energy supports evening rebound.");
  }
  if (hasReplay && (input.energy_score ?? 50) < 40) {
    factors.push("Yesterday's low energy carries over; morning ramp may be slower.");
  }

  return factors.slice(0, 5);
}

/**
 * Converts DayReplayForecastInput into a minimal DailyDataRow for yesterday.
 * Used so we can call generateForecast([todayPlaceholder, yesterdayRow]).
 */
function inputToYesterdayRow(input: DayReplayForecastInput, date: string): DailyDataRow {
  const activityMin =
    input.activity_level === "high" ? 50 : input.activity_level === "medium" ? 30 : 10;
  const focusMin = (input.focus_blocks_completed ?? 0) * 25;
  return {
    id: "",
    user_id: "",
    date,
    sleep_hours: input.sleep_duration ?? 7,
    sleep_quality: input.sleep_quality ?? 3,
    tasks_completed: 0,
    activity_minutes: activityMin,
    calories_logged: 0,
    hydration_ml: 2000,
    focus_minutes: focusMin,
    energy_score: input.energy_score ?? 50,
    day_replay: input.day_replay ?? undefined,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

/**
 * Computes today's energy forecast from yesterday's Day Replay and metrics.
 * Returns hourly curve, daily score, confidence (0–1), and deterministic insight factors.
 */
export function computeEnergyForecast(input: DayReplayForecastInput): ForecastResult {
  const yesterday = inputToYesterdayRow(input, "yesterday");
  const todayPlaceholder: DailyDataRow = {
    ...yesterday,
    date: "today",
    sleep_hours: input.sleep_duration ?? 7,
    sleep_quality: input.sleep_quality ?? 3,
    activity_minutes: yesterday.activity_minutes,
    focus_minutes: yesterday.focus_minutes,
    hydration_ml: 2000,
    energy_score: input.energy_score ?? 50,
  };
  const rows: DailyDataRow[] = [todayPlaceholder, yesterday];
  const result = generateForecast(rows);

  const insightFactors = buildInsightFactors(input);
  if (insightFactors.length === 0) {
    insightFactors.push("Add sleep and activity data to improve forecast insights.");
  }

  return {
    hourlyEnergyCurve: result.dayCurve.map((p) => ({ hour: p.hour, energyScore: p.level })),
    dailyEnergyScore: result.overallScore,
    confidenceScore: result.confidence.score / 100,
    insightFactors,
  };
}
