/**
 * Calculates overall score (0-100) from forecast data points.
 * Handles edge cases: empty arrays, NaN, single values, different ranges.
 */

import type { EnergyPoint } from "./types";

/**
 * Calculates overall score from energy forecast data.
 * @param data Array of energy points with level 0-100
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

  // Calculate average
  const sum = validLevels.reduce((acc, level) => acc + level, 0);
  const avg = sum / validLevels.length;

  // Normalize to 0-100 if needed (assuming data is already 0-100, but handle edge cases)
  let normalizedAvg = avg;
  
  // If values are outside 0-100 range, normalize
  const min = Math.min(...validLevels);
  const max = Math.max(...validLevels);
  
  if (max > 100 || min < 0) {
    // Normalize to 0-100
    if (max === min) {
      normalizedAvg = 50; // If all values are the same, default to middle
    } else {
      normalizedAvg = ((avg - min) / (max - min)) * 100;
    }
  }

  // Clamp to 0-100 and round
  return Math.max(0, Math.min(100, Math.round(normalizedAvg)));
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
