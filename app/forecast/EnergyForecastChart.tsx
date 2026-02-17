"use client";

import { useMemo, useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import type { EnergyPoint } from "@/lib/forecast/types";
import type { WeekForecastPoint } from "@/lib/forecast/types";
import { calculateOverallScore, getScoreAssessment } from "@/lib/forecast/calculateOverallScore";

export type RangeMode = "day" | "week";

export interface ChartSummary {
  bestWindow: string;
  dipWindow: string;
}

const CHART_COLOR = "#6366f1";
const X_TICK_HOURS = [0, 3, 6, 9, 12, 15, 18, 21];
const Y_TICKS = [100, 50, 0] as const;

function energyLevelLabel(level: number): "Low" | "Moderate" | "High" {
  if (level >= 67) return "High";
  if (level >= 34) return "Moderate";
  return "Low";
}

function pointInsight(
  hour: number,
  level: number,
  peakHour: number,
  dipHour: number,
  currentHour: number
): string {
  if (hour === peakHour) return "Peak focus window";
  if (hour === dipHour) return "Expected dip";
  if (hour === currentHour) return "Current time";
  const label = energyLevelLabel(level);
  if (label === "High") return "Good focus window";
  if (label === "Low") return "Lower energy";
  return "Moderate energy";
}

interface EnergyForecastChartProps {
  mode: RangeMode;
  data: EnergyPoint[];
  weekData?: WeekForecastPoint[];
  score: number;
  stateLabel: string;
  summary: ChartSummary;
  /** 0–100: high = smoother/calmer motion, low = slightly quicker. */
  confidence?: number;
  color?: string;
}

export function EnergyForecastChart({
  mode,
  data,
  weekData = [],
  score,
  stateLabel,
  summary,
  confidence = 50,
  color = CHART_COLOR,
}: EnergyForecastChartProps) {
  const motionDuration = useMemo(
    () => (confidence >= 70 ? 0.7 : confidence < 40 ? 0.4 : 0.55),
    [confidence]
  );
  /** High confidence → full opacity; low → softer curve (subtle uncertainty). */
  const curveOpacity = useMemo(
    () => Math.min(1, 0.7 + (confidence / 100) * 0.3),
    [confidence]
  );
  const [activePoint, setActivePoint] = useState<{ hour: number; level: number } | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  const { peakIdx, dipIdx } = useMemo(() => {
    if (data.length === 0) return { peakIdx: 0, dipIdx: 0 };
    const peak = data.reduce((best, p, i) => (p.level > data[best].level ? i : best), 0);
    const dip = data.reduce((worst, p, i) => (p.level < data[worst].level ? i : worst), 0);
    return { peakIdx: peak, dipIdx: dip };
  }, [data]);

  const peakHour = data[peakIdx]?.hour ?? 0;
  const dipHour = data[dipIdx]?.hour ?? 0;
  const currentHour = new Date().getHours();

  useEffect(() => {
    if (!activePoint) return;
    const closeOnClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (document.querySelector("[data-forecast-chart]")?.contains(target)) return;
      setActivePoint(null);
    };
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePoint(null);
    };
    document.addEventListener("click", closeOnClick, true);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("click", closeOnClick, true);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [activePoint]);

  const handlePointClick = useCallback(
    (hour: number, level: number, ev: { clientX: number; clientY: number }) => {
      const el = document.querySelector("[data-forecast-chart]") as HTMLElement;
      const rect = el?.getBoundingClientRect();
      if (!rect) return;
      const x = Math.max(8, Math.min(ev.clientX - rect.left, rect.width - 148));
      const y = Math.max(8, ev.clientY - rect.top - 100);
      setActivePoint({ hour, level });
      setTooltipPos({ x, y });
    },
    []
  );

  if (mode === "week") {
    // Calculate overall score from week data
    const weekScore = useMemo(() => {
      if (!weekData || weekData.length === 0) return 0;
      const weekPoints: EnergyPoint[] = weekData.map(p => ({ hour: p.dayIndex, level: p.level }));
      return calculateOverallScore(weekPoints);
    }, [weekData]);
    const weekScoreAssessment = getScoreAssessment(weekScore);

    return (
      <div data-forecast-chart className="w-full">
        {/* Header with metric label, description, time range chip, and overall score */}
        <div className="mb-3 flex flex-col gap-2">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-gray-900 mb-1">
                Energy Forecast
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Predicted average energy level for the next 7 days
              </p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {/* Time range chip */}
              <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700 whitespace-nowrap">
                This week • Daily
              </span>
              {/* Overall score badge */}
              <div className="flex flex-col items-end">
                <div className="flex items-baseline gap-1">
                  <span className="text-xs text-gray-500">Overall</span>
                  <span className="text-sm font-bold text-gray-900">{weekScore}</span>
                  <span className="text-xs text-gray-500">/100</span>
                </div>
                <span className={`text-[10px] font-medium mt-0.5 ${
                  weekScoreAssessment === "Great" ? "text-emerald-600" :
                  weekScoreAssessment === "Good" ? "text-indigo-600" :
                  weekScoreAssessment === "Moderate" ? "text-amber-600" :
                  "text-gray-500"
                }`}>
                  {weekScoreAssessment}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between gap-1 h-44">
          {weekData.map((p, i) => (
            <motion.div
              key={p.dayLabel}
              initial={{ height: 0 }}
              animate={{ height: `${Math.max(6, (p.level / 100) * 100)}%` }}
              transition={{ duration: motionDuration * 0.8, delay: i * 0.03 }}
              className="flex-1 min-w-0 flex flex-col items-center"
            >
              <div
                className="w-full rounded-t min-h-[6px]"
                style={{
                  backgroundColor: color,
                  opacity: 0.5 + (p.level / 100) * 0.5,
                }}
              />
            </motion.div>
          ))}
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-600">
          {weekData.map((p) => (
            <span key={p.dayLabel} className="flex-1 text-center">
              {p.dayLabel}
            </span>
          ))}
        </div>
        <div className="flex flex-col justify-between h-8 mt-1 text-xs text-gray-500 -mb-1">
          {Y_TICKS.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
        
        {/* Subcaption under chart */}
        <p className="mt-2 text-xs text-gray-500 leading-relaxed">
          Showing predicted average energy for the next 7 days
        </p>
      </div>
    );
  }

  const width = 100;
  const height = 140;
  const step = data.length > 1 ? width / (data.length - 1) : width;

  // Calculate overall score from data
  const calculatedScore = useMemo(() => calculateOverallScore(data), [data]);
  const scoreAssessment = getScoreAssessment(calculatedScore);
  
  // Format time range label
  const timeRangeLabel = mode === "day" ? "Next 24h • Hourly" : "This week • Daily";
  
  // Get time range description
  const timeRangeDescription = mode === "day" 
    ? "Showing predicted energy over the next 24 hours"
    : "Showing predicted average energy for the next 7 days";

  // Format X-axis labels - show only key hours for better readability
  const visibleXTicks = useMemo(() => {
    if (data.length === 0) return X_TICK_HOURS;
    const firstHour = data[0]?.hour ?? 0;
    const lastHour = data[data.length - 1]?.hour ?? 23;
    // Show 00, 06, 12, 18, 21 if they're in range, otherwise show first, middle, last
    const hours = data.map(p => p.hour);
    const filtered = X_TICK_HOURS.filter(h => hours.includes(h));
    if (filtered.length >= 3) return filtered;
    // Fallback: show first, middle, last
    if (hours.length >= 3) {
      return [hours[0], hours[Math.floor(hours.length / 2)], hours[hours.length - 1]];
    }
    return hours;
  }, [data]);

  return (
    <div data-forecast-chart className="w-full relative">
      {/* Header with metric label, description, time range chip, and overall score */}
      <div className="mb-3 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-gray-900 mb-1">
              Energy Forecast
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              Predicted energy level based on your recent metrics
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Time range chip */}
            <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700 whitespace-nowrap">
              {timeRangeLabel}
            </span>
            {/* Overall score badge */}
            <div className="flex flex-col items-end">
              <div className="flex items-baseline gap-1">
                <span className="text-xs text-gray-500">Overall</span>
                <span className="text-sm font-bold text-gray-900">{calculatedScore}</span>
                <span className="text-xs text-gray-500">/100</span>
              </div>
              <span className={`text-[10px] font-medium mt-0.5 ${
                scoreAssessment === "Great" ? "text-emerald-600" :
                scoreAssessment === "Good" ? "text-indigo-600" :
                scoreAssessment === "Moderate" ? "text-amber-600" :
                "text-gray-500"
              }`}>
                {scoreAssessment}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Y-axis: 100 / 50 / 0 */}
      <div
        className="absolute left-0 top-[80px] bottom-6 flex flex-col justify-between text-xs text-gray-600 font-medium w-6"
        aria-hidden
      >
        {Y_TICKS.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>

      <div className="ml-7 relative" style={{ minHeight: 180 }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
          className="w-full h-44"
          aria-label="24h energy forecast chart"
        >
          <defs>
            <linearGradient id="dayGradChart" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.4" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Area: opacity reflects confidence */}
          <motion.path
            d={buildDayPath(data, width, height, 100)}
            fill="url(#dayGradChart)"
            initial={{ opacity: 0 }}
            animate={{ opacity: curveOpacity }}
            transition={{ duration: motionDuration }}
          />
          {/* Line: opacity reflects confidence */}
          <motion.path
            d={buildDayLine(data, width, height, 100)}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: motionDuration * 1.1, ease: "easeOut" }}
            style={{ opacity: curveOpacity }}
          />
          {/* Interactive points: peak, dip, current hour */}
          {data.map((p, i) => {
            const isMarker = p.hour === peakHour || p.hour === dipHour || p.hour === currentHour;
            const x = i * step;
            const y = height - (p.level / 100) * height;
            return (
              <g key={p.hour}>
                <motion.circle
                  cx={x}
                  cy={y}
                  r={isMarker ? 6 : 4}
                  fill="white"
                  stroke={color}
                  strokeWidth={2}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.01 }}
                  className="cursor-pointer"
                  style={{ touchAction: "manipulation" }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${p.hour}:00, ${p.level}% ${energyLevelLabel(p.level)}`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      const target = e.currentTarget.getBoundingClientRect();
                      handlePointClick(p.hour, p.level, {
                        clientX: target.left + target.width / 2,
                        clientY: target.top + target.height / 2,
                      });
                    }
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePointClick(p.hour, p.level, { clientX: e.clientX, clientY: e.clientY });
                  }}
                />
              </g>
            );
          })}
        </svg>

        {/* Tooltip (portal-style so it doesn't break layout) */}
        <AnimatePresence>
          {activePoint && tooltipPos && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute z-10 rounded-lg border border-white/30 bg-white/95 backdrop-blur-sm shadow-lg p-3 min-w-[140px] max-w-[200px]"
              style={{
                left: tooltipPos.x,
                top: tooltipPos.y,
              }}
              role="tooltip"
            >
              <p className="text-sm font-medium text-gray-800">
                Time: {String(activePoint.hour).padStart(2, "0")}:00
              </p>
              <p className="text-sm text-gray-600">
                Energy: {activePoint.level}% ({energyLevelLabel(activePoint.level)})
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {pointInsight(activePoint.hour, activePoint.level, peakHour, dipHour, currentHour)}
              </p>
              <button
                type="button"
                onClick={() => setActivePoint(null)}
                className="sr-only focus:not-sr-only mt-1 text-xs text-indigo-600"
              >
                Close tooltip
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* X-axis: dynamic labels based on data */}
      <div className="ml-7 relative mt-1 text-xs text-gray-600 font-medium" style={{ height: '16px' }}>
        {visibleXTicks.map((h) => {
          // Find the position of this hour in the data
          const idx = data.findIndex(p => p.hour === h);
          if (idx === -1) return null;
          const position = data.length > 1 ? (idx / (data.length - 1)) * 100 : 0;
          return (
            <span 
              key={h} 
              className="absolute transform -translate-x-1/2"
              style={{ left: `${position}%` }}
            >
              {String(h).padStart(2, "0")}:00
            </span>
          );
        })}
      </div>
      
      {/* Subcaption under chart */}
      <p className="ml-7 mt-2 text-xs text-gray-500 leading-relaxed">
        {timeRangeDescription}
      </p>
    </div>
  );
}

function buildDayPath(
  points: EnergyPoint[],
  width: number,
  height: number,
  max: number
): string {
  if (points.length === 0) return "";
  const step = width / (points.length - 1);
  let d = `M 0 ${height} L 0 ${height - (points[0].level / max) * height}`;
  for (let i = 1; i < points.length; i++) {
    d += ` L ${i * step} ${height - (points[i].level / max) * height}`;
  }
  d += ` L ${width} ${height} Z`;
  return d;
}

function buildDayLine(
  points: EnergyPoint[],
  width: number,
  height: number,
  max: number
): string {
  if (points.length === 0) return "";
  const step = width / (points.length - 1);
  let d = `M 0 ${height - (points[0].level / max) * height}`;
  for (let i = 1; i < points.length; i++) {
    d += ` L ${i * step} ${height - (points[i].level / max) * height}`;
  }
  return d;
}
