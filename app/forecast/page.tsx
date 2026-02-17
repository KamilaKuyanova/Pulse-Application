"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { getRecentDailyData } from "@/app/actions/daily";
import { generateForecast } from "@/lib/forecast/generateForecast";
import { EnergyForecastChart } from "./EnergyForecastChart";
import type { RangeMode } from "./EnergyForecastChart";
import type { DailyDataRow } from "@/lib/types/daily";
import type { EnergyPoint } from "@/lib/forecast/types";

const GLASS_CLASS =
  "rounded-xl border border-white/20 bg-white/70 backdrop-blur-md shadow-sm";

export default function ForecastPage() {
  const [rows, setRows] = useState<DailyDataRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<RangeMode>("day");
  const [explainOpen, setExplainOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getRecentDailyData(7).then((res) => {
      if (cancelled) return;
      setLoading(false);
      if ("data" in res && res.data) setRows(res.data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const forecast = useMemo(() => {
    if (!rows || rows.length === 0) return null;
    return generateForecast(rows);
  }, [rows]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <p className="text-gray-600">Loading forecast…</p>
      </div>
    );
  }

  if (!forecast) {
    return (
      <div className="min-h-screen p-4 max-w-2xl mx-auto">
        <header className="flex justify-between items-center mb-6">
          <Link href="/" className="text-sm text-indigo-600 hover:underline">
            ← Back
          </Link>
        </header>
        <div className={GLASS_CLASS + " p-6 text-center text-gray-600"}>
          Add some daily data to see your energy forecast.
        </div>
      </div>
    );
  }

  const {
    dayCurve,
    weekCurve,
    summary,
    chartSummary,
    overallScore,
    stateLabel,
    bullets,
    confidence,
    expandedInsights,
    insightFactors,
  } = forecast;

  const hasReplayCarryover = Boolean(rows && rows[1]?.day_replay != null);
  const replayCarryoverText =
    "Yesterday's Day Replay suggested reduced late-evening recovery, which influences today's energy baseline.";

  const chartData: EnergyPoint[] = dayCurve.map((p) => ({ hour: p.hour, level: p.level }));

  return (
    <div className="min-h-screen p-4 max-w-2xl mx-auto pb-8">
      <header className="flex justify-between items-center mb-4">
        <Link href="/" className="text-sm text-indigo-600 hover:underline font-medium">
          ← Back
        </Link>
        <div className="w-12" />
      </header>

      {/* Header copy */}
      <div className="mb-4">
        <h1 className="text-xl font-semibold text-gray-900">
          Forecast
        </h1>
      </div>

      {/* Summary Score card (first card) */}
      <div className={GLASS_CLASS + " p-4 mb-4"}>
        <div className="flex items-baseline justify-between gap-2 flex-wrap">
          <span className="text-sm font-medium text-gray-500">
            Overall Energy Score
          </span>
          <span className="text-2xl font-bold text-gray-900">{overallScore}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span
            className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800"
            aria-label={`State: ${stateLabel}`}
          >
            {stateLabel}
          </span>
          <span
            className={
              "inline-block px-2.5 py-0.5 rounded-full text-xs font-medium " +
              (confidence.score >= 75
                ? "bg-emerald-100 text-emerald-800"
                : confidence.score >= 50
                  ? "bg-amber-100 text-amber-800"
                  : "bg-gray-100 text-gray-600")
            }
            aria-label={`Forecast confidence: ${confidence.label}`}
          >
            {confidence.label} confidence
          </span>
        </div>
        <p className="text-sm text-gray-700 mt-3 leading-relaxed">
          {chartSummary.summaryText}
        </p>
      </div>

      {/* Time-range switch */}
      <div
        className={GLASS_CLASS + " p-1 flex gap-1 mb-4"}
        role="tablist"
        aria-label="Forecast view"
      >
        {(["day", "week"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            role="tab"
            aria-selected={viewMode === mode}
            onClick={() => setViewMode(mode)}
            className={
              "flex-1 py-2.5 px-3 rounded-lg text-sm font-medium transition-colors " +
              (viewMode === mode
                ? "bg-indigo-100 text-indigo-700"
                : "text-gray-600 hover:bg-white/60")
            }
          >
            {mode === "day" ? "Day" : "Week"}
          </button>
        ))}
      </div>

      {/* Chart */}
      <div className={GLASS_CLASS + " p-4 mb-4 min-h-[280px]"}>
        <AnimatePresence mode="wait">
          <EnergyForecastChart
            key={viewMode}
            mode={viewMode}
            data={chartData}
            weekData={viewMode === "week" ? weekCurve : undefined}
            score={overallScore}
            stateLabel={stateLabel}
            summary={{
              bestWindow: chartSummary.bestWindow,
              dipWindow: chartSummary.dipWindow,
            }}
            confidence={confidence.score}
          />
        </AnimatePresence>
      </div>

      {/* Yesterday's Day Replay sentence — only when replay exists */}
      {hasReplayCarryover && (
        <div className={GLASS_CLASS + " p-4 mb-4"}>
          <p className="text-sm text-gray-700 leading-relaxed">
            {replayCarryoverText}
          </p>
        </div>
      )}

      {/* Summary details (Trend, Peak, Dip, Recovery) */}
      <div className={GLASS_CLASS + " p-4 mb-4"}>
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          Summary
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <li className="flex justify-between gap-2">
            <span className="text-gray-600">Trend</span>
            <span className="font-medium text-gray-900">{summary.trendLabel}</span>
          </li>
          <li className="flex justify-between gap-2">
            <span className="text-gray-600">Peak</span>
            <span className="font-medium text-gray-900">{summary.peakWindow}</span>
          </li>
          <li className="flex justify-between gap-2">
            <span className="text-gray-600">Dip</span>
            <span className="font-medium text-gray-900">{summary.dipWindow}</span>
          </li>
          <li className="flex justify-between gap-2">
            <span className="text-gray-600">Recovery</span>
            <span className="font-medium text-gray-900">
              {summary.recoveryWindow}
            </span>
          </li>
        </ul>
      </div>

      {/* Expanded insights: sleep timing, energy windows, carryover, summary paragraph */}
      {expandedInsights && (
        <div className={GLASS_CLASS + " p-4 mb-4 space-y-4"}>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Forecast insights
          </h2>
          <div>
            <p className="text-xs font-medium text-gray-500 mb-1">Sleep</p>
            <p className="text-sm text-gray-800">
              {expandedInsights.sleepTiming.durationText}
              {expandedInsights.sleepTiming.quality >= 1 && (
                <> · Quality: {expandedInsights.sleepTiming.quality}/5</>
              )}
              {expandedInsights.sleepTiming.sentence && (
                <> · {expandedInsights.sleepTiming.sentence}</>
              )}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
            <div>
              <p className="text-xs text-gray-500">Best focus</p>
              <p className="font-medium text-gray-800">
                {expandedInsights.energyWindows.bestFocusWindow}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Fatigue risk</p>
              <p className="font-medium text-gray-800">
                {expandedInsights.energyWindows.fatigueRiskWindow}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Recovery</p>
              <p className="font-medium text-gray-800">
                {expandedInsights.energyWindows.recoveryWindow}
              </p>
            </div>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Carryover from yesterday</p>
            <p className="text-sm text-gray-800 capitalize">
              {expandedInsights.carryover}
            </p>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed border-t border-gray-100 pt-3">
            {expandedInsights.summaryParagraph}
          </p>
        </div>
      )}

      {/* Deterministic insights from Day Replay inputs (3–5) */}
      {insightFactors && insightFactors.length > 0 && (
        <div className={GLASS_CLASS + " p-4 mb-4"}>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Insights
          </h2>
          <ul className="space-y-2">
            {insightFactors.map((factor, i) => (
              <li key={i} className="text-sm text-gray-700 leading-relaxed flex gap-2">
                <span className="text-indigo-400 shrink-0" aria-hidden>•</span>
                <span>{factor}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Why this forecast? — expandable */}
      <div className={GLASS_CLASS + " overflow-hidden"}>
        <button
          type="button"
          onClick={() => setExplainOpen((o) => !o)}
          className="w-full flex items-center justify-between p-4 text-left"
          aria-expanded={explainOpen}
        >
          <span className="text-sm font-semibold text-gray-700">
            Why this forecast?
          </span>
          <motion.span
            animate={{ rotate: explainOpen ? 180 : 0 }}
            className="text-gray-500 text-xs"
          >
            ▼
          </motion.span>
        </button>
        <AnimatePresence>
          {explainOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="border-t border-white/20"
            >
              <ul className="p-4 pt-2 space-y-2">
                {bullets.map((b) => (
                  <li
                    key={b.label}
                    className="flex justify-between gap-2 text-sm"
                  >
                    <span className="text-gray-600">{b.label}:</span>
                    <span className="text-gray-800 capitalize font-medium">
                      {b.value}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
