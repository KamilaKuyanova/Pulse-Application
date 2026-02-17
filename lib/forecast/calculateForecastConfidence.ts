import type { DailyDataRow } from "@/lib/types/daily";

export type ForecastConfidenceLabel = "High" | "Medium" | "Low";

export interface ForecastConfidence {
  score: number;
  label: ForecastConfidenceLabel;
}

/**
 * Forecast confidence 0–100: how reliable the forecast is from data completeness and consistency.
 * Affects UI behavior (smoother curve, calmer motion when high).
 */
export function calculateForecastConfidence(
  today: DailyDataRow | null,
  recent: DailyDataRow[]
): ForecastConfidence {
  if (!today && recent.length === 0) {
    return { score: 0, label: "Low" };
  }

  const row = today ?? recent[0] ?? null;
  if (!row) return { score: 30, label: "Low" };

  const used = recent.slice(0, 5);
  const energies = used.map((r) => r.energy_score).filter((e) => e > 0);

  let score = 0;

  const sleepHours = row.sleep_hours;
  const sleepQuality = row.sleep_quality ?? 0;
  if (sleepHours > 0) score += 25;
  else if (recent.some((r) => r.sleep_hours > 0)) score += 10;
  if (sleepQuality >= 1 && sleepQuality <= 5) score += 15;

  const focusMin = row.focus_minutes;
  const hasFocusConsistency = used.filter((r) => r.focus_minutes >= 20).length >= 2;
  if (focusMin >= 30) score += 15;
  else if (hasFocusConsistency) score += 8;

  const hydrationMl = row.hydration_ml;
  if (hydrationMl >= 1500) score += 15;
  else if (hydrationMl >= 800) score += 8;

  const variance =
    energies.length >= 2
      ? Math.sqrt(
          energies.reduce((acc, e) => acc + Math.pow(e - mean(energies), 2), 0) /
            energies.length
        )
      : 20;
  if (variance < 15) score += 15;
  else if (variance < 25) score += 8;

  const total = Math.round(Math.min(100, Math.max(0, score)));
  const label: ForecastConfidenceLabel =
    total >= 75 ? "High" : total >= 50 ? "Medium" : "Low";
  return { score: total, label };
}

function mean(arr: number[]): number {
  return arr.length === 0 ? 0 : arr.reduce((a, b) => a + b, 0) / arr.length;
}
