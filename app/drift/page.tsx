"use client";

import { useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { useDailyStore } from "@/stores/useDailyStore";
import { useLifeDriftStore } from "@/stores/lifeDriftStore";
import { calculateEnergyConfidence } from "@/lib/energy/calculateEnergyConfidence";
import { deriveDailyIntent } from "@/lib/intent/deriveDailyIntent";
import type { DriftStateKind } from "@/lib/drift/driftEngine";

/**
 * Time of day: morning (0-12), afternoon (12-17), evening (17-24).
 * Morning: more responsive, slightly faster motion.
 * Afternoon: balanced, neutral.
 * Evening: slower, lower contrast, softer transitions.
 */
function getTimeOfDay(): "morning" | "afternoon" | "evening" {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}

const DRIFT_COLORS: Record<DriftStateKind, string> = {
  flow: "#8B5CF6",
  stable: "#6B7280",
  fatigued: "#F59E0B",
  overloaded: "#EF4444",
  recovery: "#10B981",
};

const MOMENT_GLOW: Record<string, string> = {
  momentum: "#10B981",
  fatigue: "#F59E0B",
  recovery: "#3B82F6",
  overload: "#EF4444",
};

export default function DriftPage() {
  const {
    row,
    loading,
    driftState,
    energyTimeline,
    microIntervention,
    previousEnergyScore,
    load,
    dismissMicroIntervention,
  } = useDailyStore();
  const {
    currentDriftMoment,
    setDriftMoment,
    intentShownDate,
    markIntentShown,
    getIntentShownDate,
    appOpenCount,
    appOpenDate,
  } = useLifeDriftStore();
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const intentAlreadyShown =
    intentShownDate === today || (typeof window !== "undefined" && getIntentShownDate() === today);

  // Drift moments are short-lived: clear after 6s so the next can show
  useEffect(() => {
    if (!currentDriftMoment) return;
    const t = setTimeout(() => setDriftMoment(null), 6000);
    return () => clearTimeout(t);
  }, [currentDriftMoment, setDriftMoment]);

  const timeOfDay = useMemo(() => getTimeOfDay(), []);
  const energyDelta = useMemo(
    () =>
      row && previousEnergyScore != null
        ? row.energy_score - previousEnergyScore
        : null,
    [row, previousEnergyScore]
  );
  const confidence = useMemo(
    () => calculateEnergyConfidence(row, energyDelta),
    [row, energyDelta]
  );
  const intent = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    if (appOpenDate !== today || !row) return null;
    return deriveDailyIntent({
      focusMinutes: row.focus_minutes,
      activityMinutes: row.activity_minutes,
      appOpenCount,
      hour: new Date().getHours(),
    });
  }, [row, appOpenCount, appOpenDate]);

  const showIntent = !intentAlreadyShown && intent != null;
  const intentShownRef = useRef(false);
  useEffect(() => {
    if (showIntent && intent && !intentShownRef.current) {
      intentShownRef.current = true;
      markIntentShown();
    }
  }, [showIntent, intent, markIntentShown]);

  // Time-of-day personality: motion speed, glass opacity, gradient
  const periodBase = timeOfDay === "morning" ? 0.85 : timeOfDay === "afternoon" ? 1 : 1.15;
  const period = useMemo(() => {
    if (confidence >= 70) return periodBase * 1.1;
    if (confidence < 40) return periodBase * 0.9;
    return periodBase;
  }, [confidence, periodBase]);
  const glassOpacity = useMemo(() => {
    let base = timeOfDay === "morning" ? 0.08 : timeOfDay === "afternoon" ? 0.12 : 0.06;
    if (confidence < 40) base *= 0.85;
    return base;
  }, [timeOfDay, confidence]);
  const gradientTemp = useMemo(() => {
    const eveningSofter = timeOfDay === "evening" ? 0.04 : 0.06;
    return timeOfDay === "morning"
      ? "rgba(251, 191, 36, 0.06)"
      : timeOfDay === "afternoon"
        ? "rgba(59, 130, 246, 0.06)"
        : `rgba(139, 92, 246, ${eveningSofter})`;
  }, [timeOfDay]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading && !row) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <p className="text-gray-500">Loading…</p>
      </div>
    );
  }

  const color = driftState ? DRIFT_COLORS[driftState.kind] : "#6B7280";
  const glowIntensity = driftState?.intensity ?? 0.2;

  return (
    <div className="min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background: `linear-gradient(135deg, ${gradientTemp} 0%, transparent 50%)`,
          opacity: 1,
        }}
      />
      <div
        className="absolute inset-0 backdrop-blur-[1px] transition-opacity duration-700"
        style={{ backgroundColor: `rgba(255,255,255,${glassOpacity})` }}
      />

      <div className="relative z-10 flex flex-col min-h-screen">
        <header className="flex justify-between items-center p-4">
          <Link href="/" className="text-sm text-indigo-600 hover:underline">
            ← Back
          </Link>
          <h1 className="text-lg font-medium text-gray-800">Life Drift</h1>
          <div className="w-12" />
        </header>

        <main className="flex-1 px-4 pb-8">
          {/* Drift state: label + glow */}
          <motion.div
            key={driftState?.kind ?? "none"}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center py-6"
          >
            <motion.div
              className="rounded-full w-24 h-24 flex items-center justify-center text-white font-medium text-lg"
              style={{
                background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
                boxShadow: `0 0 ${40 + glowIntensity * 40}px ${color}40`,
              }}
              animate={{
                scale: [1, 1 + glowIntensity * 0.05, 1],
                opacity: [0.9, 1, 0.9],
              }}
              transition={{
                duration: 3 * period,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {driftState?.label ?? "—"}
            </motion.div>
            <p className="mt-2 text-sm text-gray-500">Where your energy is tending</p>
          </motion.div>

          {/* Drift moment: one at a time, short sentence, subtle glow pulse */}
          <AnimatePresence mode="wait">
            {currentDriftMoment && (
              <motion.div
                key={currentDriftMoment.sentence}
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="flex justify-center mt-2"
              >
                <motion.span
                  className="inline-block px-3 py-1.5 rounded-full text-xs font-medium text-gray-600"
                  style={{
                    backgroundColor: `${MOMENT_GLOW[currentDriftMoment.variant] ?? "#6B7280"}18`,
                    boxShadow: `0 0 ${12}px ${MOMENT_GLOW[currentDriftMoment.variant] ?? "#6B7280"}30`,
                  }}
                  animate={{
                    boxShadow: [
                      `0 0 12px ${MOMENT_GLOW[currentDriftMoment.variant] ?? "#6B7280"}30`,
                      `0 0 20px ${MOMENT_GLOW[currentDriftMoment.variant] ?? "#6B7280"}40`,
                      `0 0 12px ${MOMENT_GLOW[currentDriftMoment.variant] ?? "#6B7280"}30`,
                    ],
                  }}
                  transition={{ duration: 2.5 * period, repeat: Infinity, ease: "easeInOut" }}
                >
                  {currentDriftMoment.sentence}
                </motion.span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Intent: once per day, ambient */}
          {showIntent && intent && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="text-center mt-3 text-sm text-gray-400 italic"
            >
              {intent.sentence}
            </motion.p>
          )}

          {/* Energy flow timeline */}
          <section className="mt-6">
            <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-3">
              Energy flow
            </h2>
            <div className="rounded-xl border border-gray-200/80 bg-white/60 p-4 overflow-hidden">
              <EnergyTimeline points={energyTimeline} period={period} color={color} />
            </div>
          </section>

          {/* Micro-intervention: one at a time, visual only */}
          {microIntervention && (
            <motion.section
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6"
            >
              <div
                className="rounded-lg border border-amber-200/80 bg-amber-50/80 px-4 py-3 flex items-center justify-between"
                role="status"
                aria-live="polite"
              >
                <span className="text-sm text-amber-800">{microIntervention.text}</span>
                <button
                  type="button"
                  onClick={dismissMicroIntervention}
                  className="text-amber-600 hover:text-amber-800 text-xs font-medium"
                  aria-label="Dismiss suggestion"
                >
                  Dismiss
                </button>
              </div>
            </motion.section>
          )}

          {/* Insight line */}
          {driftState && (
            <p className="mt-6 text-sm text-gray-600 leading-relaxed px-1">
              {driftState.kind === "flow" &&
                "Energy and focus are aligned. A good window for demanding work."}
              {driftState.kind === "stable" &&
                "Steady state. Pacing will keep you on track."}
              {driftState.kind === "fatigued" &&
                "Energy is low. Small steps and rest will help."}
              {driftState.kind === "overloaded" &&
                "High demand with limited recovery. A short break could reset the curve."}
              {driftState.kind === "recovery" &&
                "You're building back. Hydration and light movement support the trend."}
            </p>
          )}
        </main>
      </div>
    </div>
  );
}

function EnergyTimeline({
  points,
  period,
  color,
}: {
  points: { time: string; energy: number }[];
  period: number;
  color: string;
}) {
  if (points.length === 0) return null;
  return (
    <div className="flex items-end justify-between gap-1 h-24">
      {points.map((p, i) => (
        <motion.div
          key={p.time}
          initial={{ height: 0, opacity: 0 }}
          animate={{
            height: `${Math.max(8, (p.energy / 100) * 80)}%`,
            opacity: 1,
          }}
          transition={{
            duration: 0.5 * period,
            delay: i * 0.04,
            ease: "easeOut",
          }}
          className="flex-1 min-w-0 flex flex-col items-center min-h-0"
        >
          <div
            className="w-full flex-1 rounded-t min-h-[4px]"
            style={{
              backgroundColor: color,
              opacity: 0.6 + (p.energy / 100) * 0.4,
            }}
          />
          <span className="text-[10px] text-gray-400 mt-1 truncate w-full text-center">
            {p.time.slice(0, 5)}
          </span>
        </motion.div>
      ))}
    </div>
  );
}
