import type { EnergyDataPoint } from "../energy-identity/energyIdentityUtils";
import { calculateDriftMetrics, type DriftCategory } from "./driftCalculations";
import { calculateStabilityScore, calculateDailyAverage } from "../energy-identity/energyIdentityUtils";

export interface DriftComparison {
  current: {
    direction: string;
    momentum: number;
    category: DriftCategory;
    stability: number;
    averageEnergy: number;
  };
  previous: {
    direction: string;
    momentum: number;
    category: DriftCategory;
    stability: number;
    averageEnergy: number;
  } | null;
  improvements: string[];
  changes: string[];
  recommendations: string[];
}

/**
 * Compare current drift with previous period
 */
export function compareDriftPeriods(
  currentData: EnergyDataPoint[],
  previousData: EnergyDataPoint[]
): DriftComparison {
  const currentStability = calculateStabilityScore(currentData);
  const currentMetrics = currentData.length >= 2 
    ? calculateDriftMetrics(currentData, currentStability)
    : {
        direction: "→ Stabilizing",
        momentum: 50,
        category: "Reflection" as DriftCategory,
        insight: "",
      };
  const currentAvg = calculateDailyAverage(currentData);

  const previousStability = previousData.length > 0 ? calculateStabilityScore(previousData) : 0;
  const previousMetrics = previousData.length >= 2
    ? calculateDriftMetrics(previousData, previousStability)
    : null;
  const previousAvg = previousData.length > 0 ? calculateDailyAverage(previousData) : 0;

  const improvements: string[] = [];
  const changes: string[] = [];
  const recommendations: string[] = [];

  if (previousMetrics) {
    // Compare momentum
    if (currentMetrics.momentum > previousMetrics.momentum + 5) {
      improvements.push(`Momentum increased by ${Math.round(currentMetrics.momentum - previousMetrics.momentum)} points`);
    } else if (currentMetrics.momentum < previousMetrics.momentum - 5) {
      changes.push(`Momentum decreased by ${Math.round(previousMetrics.momentum - currentMetrics.momentum)} points`);
    }

    // Compare stability
    if (currentStability > previousStability + 0.1) {
      improvements.push(`Stability improved by ${Math.round((currentStability - previousStability) * 100)}%`);
    } else if (currentStability < previousStability - 0.1) {
      changes.push(`Stability decreased by ${Math.round((previousStability - currentStability) * 100)}%`);
    }

    // Compare average energy
    if (currentAvg > previousAvg + 3) {
      improvements.push(`Average energy increased by ${Math.round(currentAvg - previousAvg)} points`);
    } else if (currentAvg < previousAvg - 3) {
      changes.push(`Average energy decreased by ${Math.round(previousAvg - currentAvg)} points`);
    }

    // Compare direction
    if (currentMetrics.direction !== previousMetrics.direction) {
      changes.push(`Direction changed from ${previousMetrics.direction} to ${currentMetrics.direction}`);
    }

    // Compare category
    if (currentMetrics.category !== previousMetrics.category) {
      changes.push(`Focus shifted from ${previousMetrics.category} to ${currentMetrics.category}`);
    }
  }

  // Generate recommendations
  if (currentStability < 0.5) {
    recommendations.push("Focus on consistent routines to improve stability");
  }
  if (currentMetrics.momentum < 40) {
    recommendations.push("Consider small daily improvements to build momentum");
  }
  if (currentAvg < 50) {
    recommendations.push("Prioritize rest and recovery to boost energy");
  }
  if (currentMetrics.category === "Recovery") {
    recommendations.push("Allow time for natural recovery cycles");
  }
  if (currentMetrics.direction === "↘ Slowdown") {
    recommendations.push("This slowdown is natural; embrace the gentler pace");
  }

  return {
    current: {
      direction: currentMetrics.direction,
      momentum: currentMetrics.momentum,
      category: currentMetrics.category,
      stability: currentStability,
      averageEnergy: currentAvg,
    },
    previous: previousMetrics ? {
      direction: previousMetrics.direction,
      momentum: previousMetrics.momentum,
      category: previousMetrics.category,
      stability: previousStability,
      averageEnergy: previousAvg,
    } : null,
    improvements,
    changes,
    recommendations,
  };
}
