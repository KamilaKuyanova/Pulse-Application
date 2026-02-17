import type { DailyDataRow } from "@/lib/types/daily";
import type { DayForecastPoint, ForecastSummary } from "./types";
import type { ReplaySignals } from "./linkReplaySignals";
import type {
  ForecastExpandedInsights,
  SleepTimingInsight,
  EnergyWindowsInsight,
} from "./types";

function formatHour(h: number): string {
  return `${h.toString().padStart(2, "0")}:00`;
}

function durationText(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/**
 * Builds sleep timing insight from today's sleep_hours and quality.
 * Bedtime/wake are inferred (e.g. 7h sleep → wake 06:00 if assumed bedtime 23:00).
 */
function buildSleepTiming(row: DailyDataRow | null): SleepTimingInsight {
  const hours = row?.sleep_hours ?? 0;
  const quality = row?.sleep_quality ?? 3;
  const wakeHour = 6;
  const wakeMin = 0;
  const bedtimeHour =
    hours >= 1 ? (24 + wakeHour - Math.ceil(hours)) % 24 : 23;
  const wakeTime = `${String(wakeHour).padStart(2, "0")}:${String(wakeMin).padStart(2, "0")}`;
  const qualityLabel = quality >= 4 ? "Good" : quality >= 3 ? "Fair" : "Poor";
  let sentence = "";
  if (hours > 0) {
    if (hours < 6) sentence = "Short sleep may weigh on morning energy.";
    else if (quality <= 2) sentence = "Sleep quality was low; pacing helps.";
    else if (bedtimeHour >= 23 || bedtimeHour <= 1)
      sentence = "Late bedtime impacted morning energy.";
    else sentence = "Sleep supports a steady start.";
  } else {
    sentence = "No sleep logged; forecast uses recent patterns.";
  }
  return {
    bedtime: formatHour(bedtimeHour),
    wakeTime: wakeTime,
    durationText: hours > 0 ? durationText(hours) : "—",
    quality,
    sentence,
  };
}

/**
 * Energy windows from curve and summary.
 */
function buildEnergyWindows(
  summary: ForecastSummary,
  _curve: DayForecastPoint[]
): EnergyWindowsInsight {
  return {
    bestFocusWindow: summary.peakWindow,
    fatigueRiskWindow: summary.dipWindow,
    recoveryWindow: summary.recoveryWindow,
  };
}

/**
 * One short paragraph: what the day may feel like, why, when to be careful. Deterministic.
 */
function buildSummaryParagraph(
  row: DailyDataRow | null,
  summary: ForecastSummary,
  carryover: ReplaySignals["carryover"],
  overallScore: number
): string {
  const parts: string[] = [];
  if (overallScore >= 65) {
    parts.push("The day may feel steady, with a clear window for focus in the morning.");
  } else if (overallScore >= 45) {
    parts.push("Energy is moderate; the morning is likely your best window.");
  } else {
    parts.push("The day may feel heavier; small steps and rest matter.");
  }
  if (carryover === "fatigue") {
    parts.push("Yesterday’s fatigue is carrying over, so the morning ramp may be slower.");
  } else if (carryover === "recovery") {
    parts.push("Recovery from yesterday is supporting a stronger evening.");
  } else if (carryover === "overload") {
    parts.push("Yesterday’s load may deepen the afternoon dip.");
  }
  parts.push(`Be mindful of the dip around ${summary.dipWindow.replace(/–.*$/, "").trim()}.`);
  return parts.join(" ");
}

/**
 * Builds expanded insights: sleep timing, energy windows, carryover, summary paragraph.
 */
export function buildExpandedInsights(
  today: DailyDataRow | null,
  dayCurve: DayForecastPoint[],
  summary: ForecastSummary,
  replaySignals: ReplaySignals | null,
  overallScore: number
): ForecastExpandedInsights {
  const sleepTiming = buildSleepTiming(today);
  const energyWindows = buildEnergyWindows(summary, dayCurve);
  const carryover = replaySignals?.carryover ?? "stability";
  const summaryParagraph = buildSummaryParagraph(
    today,
    summary,
    carryover,
    overallScore
  );
  return {
    sleepTiming,
    energyWindows,
    carryover,
    summaryParagraph,
  };
}
