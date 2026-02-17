import type { EnergyDataPoint } from "../energy-identity/energyIdentityUtils";

export type DriftDirectionStatus = "↑ Growth" | "→ Stabilizing" | "↓ Recovery" | "↗ Acceleration" | "↘ Slowdown";

export type DriftCategory = "Growth" | "Recovery" | "Productivity" | "Reflection";

interface DriftCalculationResult {
  direction: DriftDirectionStatus;
  momentum: number;
  category: DriftCategory;
  insight: string;
}

/**
 * Calculates drift direction from energy data trend
 */
export function calculateDriftDirection(data: EnergyDataPoint[]): DriftDirectionStatus {
  if (!data || data.length < 2) return "→ Stabilizing";

  // Calculate slope using linear regression
  const n = data.length;
  const sumX = data.reduce((sum, _, idx) => sum + idx, 0);
  const sumY = data.reduce((sum, point) => sum + point.energy, 0);
  const sumXY = data.reduce((sum, point, idx) => sum + idx * point.energy, 0);
  const sumXX = data.reduce((sum, _, idx) => sum + idx * idx, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);

  // Calculate volatility (standard deviation)
  const mean = sumY / n;
  const variance = data.reduce((sum, point) => sum + Math.pow(point.energy - mean, 2), 0) / n;
  const volatility = Math.sqrt(variance);

  // Calculate momentum (rate of change)
  const recentValues = data.slice(-3);
  const olderValues = data.slice(0, Math.max(1, data.length - 3));
  const recentAvg = recentValues.reduce((sum, p) => sum + p.energy, 0) / recentValues.length;
  const olderAvg = olderValues.length > 0 
    ? olderValues.reduce((sum, p) => sum + p.energy, 0) / olderValues.length 
    : recentAvg;
  const momentum = recentAvg - olderAvg;

  // Determine direction based on slope, volatility, and momentum
  if (slope > 0.5 && momentum > 3 && volatility < 15) {
    return "↗ Acceleration";
  }
  if (slope > 0.3 && momentum > 1) {
    return "↑ Growth";
  }
  if (slope < -0.3 && momentum < -1) {
    return "↓ Recovery";
  }
  if (slope < -0.1 && momentum < 0) {
    return "↘ Slowdown";
  }
  return "→ Stabilizing";
}

/**
 * Calculates momentum score (0-100) based on rate of change
 */
export function calculateMomentumScore(data: EnergyDataPoint[]): number {
  if (!data || data.length < 2) return 50;

  // Use last 30% of data vs first 30% for momentum calculation
  const recentCount = Math.max(2, Math.floor(data.length * 0.3));
  const olderCount = Math.max(2, Math.floor(data.length * 0.3));

  const recent = data.slice(-recentCount);
  const older = data.slice(0, olderCount);

  const recentAvg = recent.reduce((sum, p) => sum + p.energy, 0) / recent.length;
  const olderAvg = older.reduce((sum, p) => sum + p.energy, 0) / older.length;

  // Calculate rate of change
  const rateOfChange = recentAvg - olderAvg;

  // Normalize to 0-100 scale
  // Assuming max change of ±20 points over the period
  const normalized = Math.max(0, Math.min(100, 50 + (rateOfChange / 20) * 50));

  return Math.round(normalized);
}

/**
 * Detects drift category from energy average, stability, and trend
 */
export function detectDriftCategory(
  data: EnergyDataPoint[],
  stability: number,
  trendDirection: DriftDirectionStatus
): DriftCategory {
  if (!data || data.length === 0) return "Reflection";

  const avg = data.reduce((sum, p) => sum + p.energy, 0) / data.length;

  // Growth: high energy, positive trend
  if (avg >= 70 && (trendDirection === "↑ Growth" || trendDirection === "↗ Acceleration")) {
    return "Growth";
  }

  // Recovery: low energy or negative trend
  if (avg < 50 || trendDirection === "↓ Recovery" || trendDirection === "↘ Slowdown") {
    return "Recovery";
  }

  // Productivity: moderate-high energy, stable
  if (avg >= 60 && stability >= 0.6 && trendDirection === "→ Stabilizing") {
    return "Productivity";
  }

  // Reflection: default for calm, moderate states
  return "Reflection";
}

/**
 * Generates dynamic insight based on drift state
 */
export function generateDriftInsight(
  direction: DriftDirectionStatus,
  momentum: number,
  category: DriftCategory
): string {
  const insights: Record<DriftDirectionStatus, string[]> = {
    "↑ Growth": [
      "Your rhythm is gradually accelerating.",
      "Energy is building momentum.",
      "A steady upward trend is forming.",
    ],
    "→ Stabilizing": [
      "Your rhythm is finding its ground.",
      "Energy fluctuations are decreasing.",
      "A sense of balance is emerging.",
    ],
    "↓ Recovery": [
      "Your system is cooling down.",
      "Rest is part of the rhythm.",
      "Energy is settling into recovery.",
    ],
    "↗ Acceleration": [
      "Momentum is building rapidly.",
      "Your energy is gaining speed.",
      "An acceleration phase is emerging.",
    ],
    "↘ Slowdown": [
      "The pace is naturally slowing.",
      "Energy is finding a gentler rhythm.",
      "A period of rest is approaching.",
    ],
  };

  const options = insights[direction] || ["Your drift is still forming."];
  // Use momentum to select insight (higher momentum = more dynamic insights)
  const index = Math.min(options.length - 1, Math.floor((momentum / 100) * options.length));
  return options[index];
}

/**
 * Main calculation function that returns all drift metrics
 */
export function calculateDriftMetrics(
  data: EnergyDataPoint[],
  stability: number
): DriftCalculationResult {
  const direction = calculateDriftDirection(data);
  const momentum = calculateMomentumScore(data);
  const category = detectDriftCategory(data, stability, direction);
  const insight = generateDriftInsight(direction, momentum, category);

  return {
    direction,
    momentum,
    category,
    insight,
  };
}
