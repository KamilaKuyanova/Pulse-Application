import type { DriftDirection } from "./types";

/** Exactly one reflective sentence per drift direction. Calm, no urgency. */
const DRIFT_INSIGHTS: Record<DriftDirection, string[]> = {
  stabilizing: [
    "Your energy has been settling into a steadier rhythm.",
    "A calmer pattern is taking shape over time.",
    "Your rhythm is finding its ground.",
  ],
  depleting: [
    "Your energy has been leaning toward rest lately.",
    "The trend lately leans toward recovery.",
    "Your system is asking for a gentler pace.",
  ],
  volatile: [
    "Your energy has been moving through more variation.",
    "There’s more ebb and flow in your pattern lately.",
    "Your rhythm is in motion.",
  ],
};

const WEEKLY_SUGGESTIONS: string[] = [
  "However you feel today is enough.",
  "Small steps still move you forward.",
  "Rest is part of the rhythm.",
  "Your pace is yours alone.",
];

export function getDriftInsight(direction: DriftDirection, seed: number): string {
  const opts = DRIFT_INSIGHTS[direction];
  const idx = Math.floor(Math.abs(seed) % opts.length);
  return opts[idx];
}

export function getWeeklySuggestion(seed: number): string {
  const idx = Math.floor(Math.abs(seed) % WEEKLY_SUGGESTIONS.length);
  return WEEKLY_SUGGESTIONS[idx];
}
