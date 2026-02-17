/**
 * Utility functions for Energy Identity calculations
 * All functions handle edge cases (empty arrays, single values, invalid data)
 */

export interface EnergyDataPoint {
  /** Energy score 0-100 */
  energy: number;
  /** Optional timestamp for time-based analysis */
  timestamp?: Date;
}

/**
 * Generates energy identity type based on average, variance, and peak timing
 */
export function generateEnergyIdentity(data: EnergyDataPoint[]): string {
  if (!data || data.length === 0) {
    return "Forming";
  }

  const validData = data.filter(d => typeof d.energy === "number" && !isNaN(d.energy) && isFinite(d.energy));
  if (validData.length === 0) return "Forming";

  const avg = validData.reduce((sum, d) => sum + d.energy, 0) / validData.length;
  const variance = calculateVariance(validData.map(d => d.energy));
  
  // Normalize variance (0-100 scale, typical range 0-2500)
  const normalizedVariance = Math.min(1, variance / 2500);
  
  // Detect peak timing if timestamps available
  let peakTiming = "balanced";
  if (validData.length >= 3 && validData[0].timestamp) {
    const sorted = [...validData].sort((a, b) => (b.timestamp?.getHours() ?? 0) - (a.timestamp?.getHours() ?? 0));
    const peakHour = sorted[0].timestamp?.getHours() ?? 12;
    if (peakHour >= 6 && peakHour <= 11) peakTiming = "morning";
    else if (peakHour >= 12 && peakHour <= 17) peakTiming = "afternoon";
    else if (peakHour >= 18) peakTiming = "evening";
  }

  // High avg + low variance → "Steady Performer"
  if (avg >= 70 && normalizedVariance < 0.2) {
    return "Steady Performer";
  }
  
  // High variance → "Rhythmic Surger"
  if (normalizedVariance > 0.4) {
    return "Rhythmic Surger";
  }
  
  // Low avg + stable → "Calm Regulator"
  if (avg < 50 && normalizedVariance < 0.25) {
    return "Calm Regulator";
  }
  
  // Medium avg + medium variance → "Balanced Flow"
  if (avg >= 50 && avg < 70 && normalizedVariance < 0.3) {
    return "Balanced Flow";
  }
  
  // High avg + medium variance → "Dynamic Peak"
  if (avg >= 70 && normalizedVariance >= 0.2) {
    return "Dynamic Peak";
  }
  
  // Default
  return "Evolving Pattern";
}

/**
 * Calculates stability score (0-100) from inverse variance
 */
export function calculateStabilityScore(data: EnergyDataPoint[]): number {
  if (!data || data.length === 0) return 0;
  
  const validData = data.filter(d => typeof d.energy === "number" && !isNaN(d.energy) && isFinite(d.energy));
  if (validData.length === 0) return 0;
  if (validData.length === 1) return 100; // Single value = perfect stability
  
  const variance = calculateVariance(validData.map(d => d.energy));
  
  // Normalize: variance 0-2500 maps to score 100-0
  // Higher variance = lower stability
  const normalizedVariance = Math.min(1, variance / 2500);
  const stability = Math.round((1 - normalizedVariance) * 100);
  
  return Math.max(0, Math.min(100, stability));
}

/**
 * Detects peak window (continuous high segment)
 */
export function detectPeakWindow(data: EnergyDataPoint[]): string {
  if (!data || data.length === 0) return "N/A";
  
  const validData = data.filter(d => typeof d.energy === "number" && !isNaN(d.energy) && isFinite(d.energy));
  if (validData.length === 0) return "N/A";
  
  const avg = validData.reduce((sum, d) => sum + d.energy, 0) / validData.length;
  const threshold = avg * 1.1; // 10% above average
  
  // Find longest continuous segment above threshold
  let maxLength = 0;
  let maxStart = 0;
  let currentLength = 0;
  let currentStart = 0;
  
  for (let i = 0; i < validData.length; i++) {
    if (validData[i].energy >= threshold) {
      if (currentLength === 0) currentStart = i;
      currentLength++;
      if (currentLength > maxLength) {
        maxLength = currentLength;
        maxStart = currentStart;
      }
    } else {
      currentLength = 0;
    }
  }
  
  if (maxLength === 0) {
    // No peak found, return highest point
    const maxIdx = validData.reduce((max, d, i) => d.energy > validData[max].energy ? i : max, 0);
    const hour = validData[maxIdx].timestamp?.getHours() ?? 12;
    return formatTimeRange(hour, hour + 2);
  }
  
  const startHour = validData[maxStart].timestamp?.getHours() ?? 12;
  const endHour = validData[Math.min(maxStart + maxLength - 1, validData.length - 1)].timestamp?.getHours() ?? 14;
  
  return formatTimeRange(startHour, endHour);
}

/**
 * Detects lowest dip point
 */
export function detectLowestPoint(data: EnergyDataPoint[]): string {
  if (!data || data.length === 0) return "N/A";
  
  const validData = data.filter(d => typeof d.energy === "number" && !isNaN(d.energy) && isFinite(d.energy));
  if (validData.length === 0) return "N/A";
  
  const minIdx = validData.reduce((min, d, i) => d.energy < validData[min].energy ? i : min, 0);
  const hour = validData[minIdx].timestamp?.getHours() ?? 22;
  
  return formatTime(hour);
}

/**
 * Classifies volatility from variance
 */
export function classifyVolatility(data: EnergyDataPoint[]): "Low" | "Medium" | "High" {
  if (!data || data.length === 0) return "Low";
  
  const validData = data.filter(d => typeof d.energy === "number" && !isNaN(d.energy) && isFinite(d.energy));
  if (validData.length === 0) return "Low";
  if (validData.length === 1) return "Low";
  
  const variance = calculateVariance(validData.map(d => d.energy));
  const normalizedVariance = variance / 2500; // Normalize to 0-1
  
  if (normalizedVariance < 0.2) return "Low";
  if (normalizedVariance < 0.4) return "Medium";
  return "High";
}

/**
 * Generates energy recommendations based on pattern
 */
export function generateEnergyRecommendations(
  data: EnergyDataPoint[],
  peakWindow: string,
  lowestDip: string
): string[] {
  const recommendations: string[] = [];
  
  if (!data || data.length === 0) {
    return ["Collect more data to receive personalized recommendations"];
  }
  
  const volatility = classifyVolatility(data);
  const stability = calculateStabilityScore(data);
  
  // Peak window recommendation
  if (peakWindow !== "N/A") {
    recommendations.push(`Schedule deep work during ${peakWindow}`);
  }
  
  // Dip recommendation
  if (lowestDip !== "N/A") {
    const dipHour = parseInt(lowestDip.split(":")[0]);
    if (dipHour >= 14 && dipHour <= 18) {
      recommendations.push(`Plan lighter tasks after ${lowestDip}`);
    } else if (dipHour >= 20) {
      recommendations.push(`Wind down activities recommended after ${lowestDip}`);
    }
  }
  
  // Stability recommendation
  if (stability >= 70) {
    recommendations.push("Maintain consistent routines to preserve stability");
  } else if (stability < 50) {
    recommendations.push("Establish regular patterns to improve energy consistency");
  }
  
  // Volatility recommendation
  if (volatility === "High") {
    recommendations.push("Consider energy management strategies to reduce fluctuations");
  }
  
  // Ensure we have at least 2-3 recommendations
  if (recommendations.length === 0) {
    recommendations.push("Continue tracking to refine your energy patterns");
  }
  
  return recommendations.slice(0, 3); // Max 3 recommendations
}

/**
 * Calculates variance of a number array
 */
function calculateVariance(values: number[]): number {
  if (values.length === 0) return 0;
  if (values.length === 1) return 0;
  
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
  const squaredDiffs = values.map(v => Math.pow(v - mean, 2));
  const variance = squaredDiffs.reduce((sum, v) => sum + v, 0) / values.length;
  
  return variance;
}

/**
 * Formats hour to time string (HH:MM)
 */
function formatTime(hour: number): string {
  const h = Math.max(0, Math.min(23, Math.round(hour)));
  return `${String(h).padStart(2, "0")}:00`;
}

/**
 * Formats time range (HH:MM - HH:MM)
 */
function formatTimeRange(startHour: number, endHour: number): string {
  const start = Math.max(0, Math.min(23, Math.round(startHour)));
  const end = Math.max(0, Math.min(23, Math.round(endHour)));
  return `${formatTime(start)}–${formatTime(end)}`;
}

/**
 * Calculates daily average from data
 */
export function calculateDailyAverage(data: EnergyDataPoint[]): number {
  if (!data || data.length === 0) return 0;
  const validData = data.filter(d => typeof d.energy === "number" && !isNaN(d.energy) && isFinite(d.energy));
  if (validData.length === 0) return 0;
  return Math.round(validData.reduce((sum, d) => sum + d.energy, 0) / validData.length);
}

/**
 * Calculates trend direction (↑ or ↓) vs previous period
 */
export function calculateTrendDirection(
  currentData: EnergyDataPoint[],
  previousData: EnergyDataPoint[]
): "↑" | "↓" | "→" {
  const currentAvg = calculateDailyAverage(currentData);
  const previousAvg = calculateDailyAverage(previousData);
  
  if (previousAvg === 0) return "→";
  
  const diff = currentAvg - previousAvg;
  if (diff > 2) return "↑";
  if (diff < -2) return "↓";
  return "→";
}
