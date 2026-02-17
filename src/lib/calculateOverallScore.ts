/**
 * Calculates overall score (0-100) from forecast data points.
 * Handles edge cases: empty arrays, NaN, single values, different ranges.
 */

import type { EnergyPoint } from "../app/hooks/useEnergyForecast";

/**
 * Calculates overall score from energy forecast data.
 * @param data Array of energy points with level 0-1
 * @returns Score 0-100, or 0 if data is invalid
 */
export function calculateOverallScore(data: EnergyPoint[]): number {
  if (!data || data.length === 0) {
    return 0;
  }

  // Filter out invalid values
  const validLevels = data
    .map((p) => p.level)
    .filter((level) => typeof level === "number" && !isNaN(level) && isFinite(level));

  if (validLevels.length === 0) {
    return 0;
  }

  // Calculate average (data is already 0-1, convert to 0-100)
  const sum = validLevels.reduce((acc, level) => acc + level, 0);
  const avg = sum / validLevels.length;

  // Convert 0-1 to 0-100 and round
  const score = Math.round(avg * 100);

  // Clamp to 0-100
  return Math.max(0, Math.min(100, score));
}

/**
 * Gets verbal assessment for score.
 * @param score 0-100
 * @returns "Low" | "Moderate" | "Good" | "Great"
 */
export function getScoreAssessment(score: number): "Low" | "Moderate" | "Good" | "Great" {
  if (score >= 75) return "Great";
  if (score >= 60) return "Good";
  if (score >= 40) return "Moderate";
  return "Low";
}
