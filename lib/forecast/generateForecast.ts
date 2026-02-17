import type { DailyDataRow } from "@/lib/types/daily";
import type {
  DayForecastPoint,
  WeekForecastPoint,
  ForecastSummary,
  ForecastBullet,
  ForecastTrend,
  EnergyForecastResult,
  ChartSummary,
  StateLabel,
  LinkedReplaySignals,
} from "./types";
import { linkReplaySignals } from "./linkReplaySignals";
import { calculateForecastConfidence } from "./calculateForecastConfidence";
import type { ForecastConfidence } from "./types";
import { buildExpandedInsights } from "./buildExpandedInsights";
import { dayReplayForecastInputFromRow, buildInsightFactors } from "./computeEnergyForecast";

/** Full 24h: 00:00–23:00, hourly. */
const DAY_HOURS = Array.from({ length: 24 }, (_, i) => i);
const WEEK_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/**
 * Deterministic energy forecast from daily data.
 * Links to yesterday's Day Replay when available; uses confidence and expanded insights.
 */
export function generateForecast(rows: DailyDataRow[]): EnergyForecastResult {
  const today = rows[0] ?? null;
  const yesterday = rows[1] ?? null;
  const recent = rows.slice(0, 7);

  const linkedReplaySignals: LinkedReplaySignals | null = yesterday
    ? linkReplaySignals(yesterday)
    : null;

  const dayCurve = buildDayCurve(today, recent, linkedReplaySignals);
  const weekCurve = buildWeekCurve(recent);
  const summary = buildSummary(dayCurve, recent);
  const chartSummary = buildChartSummary(summary);
  const overallScore = Math.round(average(dayCurve.map((p) => p.level)));
  const stateLabel = getStateLabel(summary.trend, overallScore);
  const bullets = buildBullets(today, recent);
  const confidence: ForecastConfidence = calculateForecastConfidence(
    today,
    recent
  );
  const expandedInsights = buildExpandedInsights(
    today,
    dayCurve,
    summary,
    linkedReplaySignals,
    overallScore
  );

  const replayInput = yesterday ? dayReplayForecastInputFromRow(yesterday) : null;
  const insightFactors = replayInput ? buildInsightFactors(replayInput) : [];

  return {
    dayCurve,
    weekCurve,
    summary,
    chartSummary,
    overallScore,
    stateLabel,
    bullets,
    confidence,
    linkedReplaySignals,
    expandedInsights,
    insightFactors,
  };
}

function buildChartSummary(summary: ForecastSummary): ChartSummary {
  const summaryText = `You'll likely feel most focused between ${summary.peakWindow}. Expect a dip around ${summary.dipWindow.replace(/–.*$/, "").trim()}.`;
  return {
    bestWindow: summary.peakWindow,
    dipWindow: summary.dipWindow,
    summaryText,
  };
}

function getStateLabel(trend: ForecastTrend, score: number): StateLabel {
  if (score >= 70 && trend === "rising") return "Flowing";
  if (score >= 65 && trend === "stable") return "Stable";
  if (score < 45 || trend === "declining") return "Recharge";
  if (score < 55) return "Low";
  return "Recovery";
}

function buildDayCurve(
  today: DailyDataRow | null,
  recent: DailyDataRow[],
  replaySignals: LinkedReplaySignals | null
): DayForecastPoint[] {
  const avgEnergy = average(recent.map((r) => r.energy_score));
  const yesterdayEnergy = recent[1]?.energy_score ?? avgEnergy;
  const sleepHours = today?.sleep_hours ?? average(recent.map((r) => r.sleep_hours));
  const sleepQuality = today?.sleep_quality ?? average(recent.map((r) => r.sleep_quality ?? 3));
  const focusMin = today?.focus_minutes ?? average(recent.map((r) => r.focus_minutes));
  const activityMin = today?.activity_minutes ?? average(recent.map((r) => r.activity_minutes));
  const hydrationMl = today?.hydration_ml ?? average(recent.map((r) => r.hydration_ml));

  const sleepScore = Math.min(100, (sleepHours / 9) * 50 + ((sleepQuality - 1) / 4) * 50);
  const focusNorm = Math.min(1, focusMin / 120);
  const movementNorm = Math.min(1, activityMin / 60);
  const hydrationNorm = Math.min(1, hydrationMl / 2500);

  const ramp = replaySignals?.morningRampFactor ?? 1;
  const dipSeverity = replaySignals?.afternoonDipSeverity ?? 1;
  const rebound = replaySignals?.eveningReboundFactor ?? 1;

  const baseline =
    (avgEnergy / 100) * 0.4 + 0.3 + (yesterdayEnergy < 40 ? -0.03 : 0);
  const amplitude =
    (0.25 + (sleepScore / 100) * 0.2 + focusNorm * 0.1) * ramp;
  const morningPeak = 9;
  const afternoonDip = 15;
  const eveningRecovery = 19;

  return DAY_HOURS.map((hour) => {
    const morning = Math.exp(-Math.pow(hour - morningPeak, 2) / 8) * ramp;
    const evening =
      Math.exp(-Math.pow(hour - eveningRecovery, 2) / 10) * 0.7 * rebound;
    const dip =
      hour >= 14 && hour <= 17
        ? Math.exp(-Math.pow(hour - afternoonDip, 2) / 4) * -0.2 * dipSeverity
        : 0;
    let level = baseline + (morning + evening) * amplitude + dip;
    level += (hydrationNorm - 0.5) * 0.08 + (movementNorm - 0.5) * 0.05;
    level = Math.max(0.08, Math.min(0.98, level));
    return { hour, level: Math.round(level * 100) };
  });
}

function buildWeekCurve(recent: DailyDataRow[]): WeekForecastPoint[] {
  const byDay = new Map<number, number[]>();
  for (let i = 0; i < 7; i++) {
    byDay.set(i, []);
  }
  const now = new Date();
  const todayDow = (now.getDay() + 6) % 7;
  recent.forEach((r, idx) => {
    const dow = (todayDow - idx + 7) % 7;
    byDay.get(dow)!.push(r.energy_score);
  });
  return WEEK_LABELS.map((label, i) => {
    const values = byDay.get(i) ?? [];
    const level = values.length > 0 ? average(values) : 50;
    return { dayLabel: label, dayIndex: i, level: Math.round(level) };
  });
}

function buildSummary(dayCurve: DayForecastPoint[], recent: DailyDataRow[]): ForecastSummary {
  const energies = recent.map((r) => r.energy_score).filter((e) => e > 0);
  let trend: ForecastTrend = "stable";
  let trendLabel = "Stable";
  if (energies.length >= 2) {
    const first = average(energies.slice(0, Math.ceil(energies.length / 2)));
    const last = average(energies.slice(-Math.ceil(energies.length / 2)));
    const diff = last - first;
    if (diff > 5) {
      trend = "rising";
      trendLabel = "Rising ↑";
    } else if (diff < -5) {
      trend = "declining";
      trendLabel = "Declining ↓";
    } else {
      trendLabel = "Stable →";
    }
  }

  const peakIdx = dayCurve.reduce((best, p, i) => (p.level > dayCurve[best].level ? i : best), 0);
  const dipIdx = dayCurve.reduce((worst, p, i) => (p.level < dayCurve[worst].level ? i : worst), 0);
  const recoveryStart = dayCurve.findIndex((p) => p.hour >= 19 && p.level > (dayCurve[dipIdx]?.level ?? 0));
  const peakStart = dayCurve[Math.max(0, peakIdx - 1)];
  const peakEnd = dayCurve[Math.min(dayCurve.length - 1, peakIdx + 1)];
  const dipStart = dayCurve[Math.max(0, dipIdx - 1)];
  const dipEnd = dayCurve[Math.min(dayCurve.length - 1, dipIdx + 1)];

  return {
    trend,
    trendLabel,
    peakWindow: `${formatHour(peakStart.hour)}–${formatHour(peakEnd.hour)}`,
    dipWindow: `${formatHour(dipStart.hour)}–${formatHour(dipEnd.hour)}`,
    recoveryWindow: recoveryStart >= 0 ? `After ${formatHour(dayCurve[recoveryStart].hour)}` : "After 19:00",
  };
}

function formatHour(h: number): string {
  return `${h.toString().padStart(2, "0")}:00`;
}

function buildBullets(today: DailyDataRow | null, recent: DailyDataRow[]): ForecastBullet[] {
  const sleepQuality = today?.sleep_quality ?? average(recent.map((r) => r.sleep_quality ?? 3));
  const hydrationMl = today?.hydration_ml ?? average(recent.map((r) => r.hydration_ml));
  const focusMin = today?.focus_minutes ?? average(recent.map((r) => r.focus_minutes));
  const activityMin = today?.activity_minutes ?? average(recent.map((r) => r.activity_minutes));

  const sleepLabel =
    sleepQuality >= 4 ? "good" : sleepQuality >= 3 ? "moderate" : "low";
  const hydrationLabel =
    hydrationMl >= 2000 ? "good" : hydrationMl >= 1200 ? "slightly low" : "low";
  const focusLabel =
    focusMin >= 60 ? "consistent" : focusMin >= 30 ? "moderate" : "light";
  const movementLabel =
    activityMin >= 45 ? "good" : activityMin >= 20 ? "below average" : "low";

  return [
    { label: "Sleep quality", value: sleepLabel },
    { label: "Hydration", value: hydrationLabel },
    { label: "Focus sessions", value: focusLabel },
    { label: "Movement", value: movementLabel },
  ];
}

function average(arr: number[]): number {
  if (arr.length === 0) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}
