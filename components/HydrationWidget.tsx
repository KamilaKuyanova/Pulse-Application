"use client";

import { useMemo } from "react";
import { motion } from "motion/react";

const DEFAULT_GOAL_ML = 2500;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export interface HydrationWidgetProps {
  hydrationIntake: number;
  hydrationGoal?: number;
  onLogDrink: () => void;
  disabled?: boolean;
}

export function HydrationWidget({
  hydrationIntake,
  hydrationGoal = DEFAULT_GOAL_ML,
  onLogDrink,
  disabled = false,
}: HydrationWidgetProps) {
  const hydrationPercent = useMemo(
    () =>
      hydrationGoal > 0
        ? clamp((hydrationIntake / hydrationGoal) * 100, 0, 100)
        : 0,
    [hydrationIntake, hydrationGoal]
  );

  const displayPercent = Math.round(hydrationPercent);
  const circumference = 2 * Math.PI * 15.5;
  const strokeDashoffset = circumference * (1 - hydrationPercent / 100);

  return (
    <div
      className={
        "relative overflow-visible rounded-2xl border border-white/25 " +
        "bg-gradient-to-br from-white/80 to-white/50 backdrop-blur-md shadow-lg " +
        "p-4 flex flex-col gap-4"
      }
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-indigo-500 select-none" aria-hidden role="img">
            <WaterDropIcon />
          </span>
          <span className="text-sm font-semibold text-gray-900">Hydration</span>
        </div>
        <span className="text-xs text-gray-500">Today</span>
      </div>

      <div className="flex justify-center">
        <div className="relative inline-flex items-center justify-center">
          <svg
            className="w-32 h-32 -rotate-90"
            viewBox="0 0 36 36"
            aria-hidden
          >
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke="rgba(255,255,255,0.6)"
              strokeWidth="2.5"
            />
            <motion.circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke="url(#hydrationRingGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              style={{
                filter: "drop-shadow(0 0 4px rgba(99, 102, 241, 0.4))",
              }}
            />
            <defs>
              <linearGradient
                id="hydrationRingGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#818cf8" />
              </linearGradient>
            </defs>
          </svg>
          <span
            className="absolute text-xl font-bold text-gray-900 tabular-nums"
            aria-label={`${displayPercent} percent of daily hydration`}
          >
            {displayPercent}%
          </span>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onLogDrink}
          disabled={disabled}
          className={
            "rounded-full px-4 py-2 text-sm font-medium transition-colors " +
            "bg-indigo-600 text-white hover:bg-indigo-700 " +
            "disabled:opacity-60 disabled:pointer-events-none " +
            "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          }
        >
          Log Drink
        </button>
      </div>
    </div>
  );
}

function WaterDropIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="shrink-0"
    >
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0L12 2.69z" />
    </svg>
  );
}
