import type { DailyDataRow } from "@/lib/types/daily";

/**
 * Energy Confidence (0–100): how confident the system is that today's energy trend is stable.
 * Not shown as a number; only influences UI behavior (calm vs softer gradients, motion speed).
 */
export function calculateEnergyConfidence(
  row: DailyDataRow | null,
  energyDelta: number | null
): number {
  if (!row) return 50;

  const sleepQuality = row.sleep_quality ?? 3;
  const focusMin = row.focus_minutes;
  const hydrationMl = row.hydration_ml;
  const activityMin = row.activity_minutes;

  // Sleep quality: 1–5 → 0–25
  const sleepScore = ((sleepQuality - 1) / 4) * 25;

  // Consistency of energy: small delta = more confidence (we only have current vs previous)
  const deltaAbs = energyDelta != null ? Math.abs(energyDelta) : 0;
  const consistencyScore = Math.max(0, 25 - deltaAbs * 2);

  // Focus regularity: some focus (e.g. >= 30 min) suggests structure
  const focusScore = focusMin >= 30 ? 25 : focusMin >= 15 ? 12 : 0;

  // Recovery signals: hydration + activity
  const recoveryScore =
    (hydrationMl >= 2000 ? 12 : hydrationMl >= 1000 ? 6 : 0) +
    (activityMin >= 30 ? 13 : activityMin >= 15 ? 6 : 0);

  const total =
    sleepScore + consistencyScore + focusScore + Math.min(25, recoveryScore);
  return Math.round(Math.min(100, Math.max(0, total)));
}
