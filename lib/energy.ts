/**
 * Deterministic energy score: Sleep 40%, Activity 20%, Nutrition 15%, Hydration 15%, Focus 10%.
 * Inputs are normalized to 0–100 contribution per component; result is 0–100.
 */
export function calculateEnergyScore(params: {
  sleepHours: number;
  sleepQuality: number | null;
  activityMinutes: number;
  caloriesLogged: number;
  hydrationMl: number;
  focusMinutes: number;
}): number {
  const {
    sleepHours,
    sleepQuality,
    activityMinutes,
    caloriesLogged,
    hydrationMl,
    focusMinutes,
  } = params;

  // Sleep: 40% — 7–9h ideal (100); quality 1–5 scales 0–100
  const sleepHoursScore = Math.min(100, Math.max(0, (sleepHours / 9) * 100));
  const sleepQualityScore =
    sleepQuality != null ? ((sleepQuality - 1) / 4) * 100 : 50;
  const sleepScore = (sleepHoursScore * 0.6 + sleepQualityScore * 0.4);

  // Activity: 20% — 60 min = 100
  const activityScore = Math.min(100, (activityMinutes / 60) * 100);

  // Nutrition: 15% — 2000 kcal as baseline 100
  const nutritionScore = Math.min(100, (caloriesLogged / 2000) * 100);

  // Hydration: 15% — 2500 ml = 100
  const hydrationScore = Math.min(100, (hydrationMl / 2500) * 100);

  // Focus: 10% — 120 min = 100
  const focusScore = Math.min(100, (focusMinutes / 120) * 100);

  const total =
    sleepScore * 0.4 +
    activityScore * 0.2 +
    nutritionScore * 0.15 +
    hydrationScore * 0.15 +
    focusScore * 0.1;

  return Math.round(Math.min(100, Math.max(0, total)));
}
