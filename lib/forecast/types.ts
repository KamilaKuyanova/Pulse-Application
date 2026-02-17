/**
 * Energy forecast types. Forecast is predicted energy if current rhythm continues.
 * Not historical data.
 */

import type { DayReplay } from "@/types/dayReplay";

/** One point for chart: hour (0–23) and level 0–100. Used for day view. */
export interface EnergyPoint {
  hour: number;
  /** 0–100. */
  level: number;
}

/**
 * Input for computing forecast from yesterday's Day Replay and metrics.
 * Can be built from DailyDataRow (yesterday). Optional fields when not in DB.
 */
export interface DayReplayForecastInput {
  /** Yesterday's Day Replay if available. */
  day_replay: DayReplay | null;
  /** Sleep duration in hours. */
  sleep_duration?: number;
  /** 1–5. */
  sleep_quality?: number | null;
  /** low | medium | high (derived from activity_minutes). */
  activity_level?: "low" | "medium" | "high";
  /** Focus blocks or equivalent (e.g. focus_minutes / 25). */
  focus_blocks_completed?: number;
  /** 1–5 if available. */
  stress_level?: number | null;
  /** 1–5 if available. */
  mood_score?: number | null;
  /** Yesterday's energy score 0–100. */
  energy_score?: number;
}

/**
 * Compact forecast result for Day Replay–driven computation.
 * confidenceScore 0–1; insightFactors are deterministic human-readable strings.
 */
export interface ForecastResult {
  hourlyEnergyCurve: { hour: number; energyScore: number }[];
  dailyEnergyScore: number;
  confidenceScore: number;
  insightFactors: string[];
}

/** A single human-readable forecast insight (deterministic). */
export type ForecastInsight = string;

/** Day = 24h hourly; Week = Mon–Sun average. */
export type RangeMode = "day" | "week";

/** Summary for chart + Summary Score card. */
export interface ChartSummary {
  bestWindow: string;
  dipWindow: string;
  /** Short interpretation sentence. */
  summaryText: string;
}

/** One hour slot for day view (0–23). Alias for EnergyPoint. */
export interface DayForecastPoint extends EnergyPoint {}

/** One day for week view: Mon–Sun. */
export interface WeekForecastPoint {
  dayLabel: string;
  dayIndex: number;
  /** 0–100 average daily energy. */
  level: number;
}

export type ForecastTrend = "stable" | "rising" | "declining";

export interface ForecastSummary {
  trend: ForecastTrend;
  trendLabel: string;
  /** Best hours for focus, e.g. "09:00–12:00". */
  peakWindow: string;
  /** Risk of fatigue, e.g. "15:00–17:00". */
  dipWindow: string;
  /** Energy rebound, e.g. "After 19:00". */
  recoveryWindow: string;
}

/** One explainability bullet. */
export interface ForecastBullet {
  label: string;
  value: string;
}

/** Badge label for Summary Score card (e.g. Flowing, Recharge, Stable). */
export type StateLabel =
  | "Flowing"
  | "Stable"
  | "Recharge"
  | "Low"
  | "Recovery";

/** Forecast confidence: reliability from data completeness and consistency. */
export interface ForecastConfidence {
  score: number;
  label: "High" | "Medium" | "Low";
}

/** Linked signals from yesterday's Day Replay used to adjust today's forecast. */
export interface LinkedReplaySignals {
  morningRampFactor: number;
  afternoonDipSeverity: number;
  eveningReboundFactor: number;
  carryover: "fatigue" | "recovery" | "overload" | "stability";
}

/** Sleep timing insight (deterministic from data). */
export interface SleepTimingInsight {
  /** Approximate, e.g. "23:00" */
  bedtime: string;
  /** Approximate, e.g. "06:20" */
  wakeTime: string;
  /** e.g. "6h 20m" */
  durationText: string;
  /** 1–5 */
  quality: number;
  /** Short sentence, e.g. "Late bedtime impacted morning energy." */
  sentence: string;
}

/** Energy windows (best focus, fatigue risk, recovery). */
export interface EnergyWindowsInsight {
  bestFocusWindow: string;
  fatigueRiskWindow: string;
  recoveryWindow: string;
}

/** Carryover from yesterday. */
export type CarryoverKind = "fatigue" | "recovery" | "overload" | "stability";

/** Expanded forecast insights under the graph. */
export interface ForecastExpandedInsights {
  sleepTiming: SleepTimingInsight;
  energyWindows: EnergyWindowsInsight;
  carryover: CarryoverKind;
  /** One short paragraph: what the day may feel like, why, when to be careful. No advice. */
  summaryParagraph: string;
}

export interface EnergyForecastResult {
  /** Day view: 00–23, 1-hour resolution (24 points). */
  dayCurve: DayForecastPoint[];
  /** Week view: Mon–Sun average daily energy. */
  weekCurve: WeekForecastPoint[];
  summary: ForecastSummary;
  chartSummary: ChartSummary;
  overallScore: number;
  stateLabel: StateLabel;
  bullets: ForecastBullet[];
  confidence: ForecastConfidence;
  linkedReplaySignals: LinkedReplaySignals | null;
  expandedInsights: ForecastExpandedInsights | null;
  /** Deterministic human-readable insights from Day Replay inputs (3–5). */
  insightFactors: string[];
}
