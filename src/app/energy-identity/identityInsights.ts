import type { IdentityParams } from "./types";

/**
 * Reflective identity statements only. No instructions, numbers, or metrics.
 * Language is calm and observational; update monthly with params.
 */
const STABILITY_PHRASES: string[] = [
  "Your energy has been steady lately.",
  "A quiet consistency runs through your rhythm.",
  "You tend to return to a familiar baseline.",
  "Your pattern holds a certain steadiness.",
];

const TURBULENCE_PHRASES: string[] = [
  "There’s more movement in your energy lately.",
  "Your rhythm has been shifting.",
  "Change has been present in your pattern.",
  "Your energy moves through more variation now.",
];

const BALANCE_PHRASES: string[] = [
  "Recovery and effort sit in a kind of balance.",
  "You lean a little more toward restoration.",
  "Strain and recovery have been in dialogue.",
  "Your system finds its own equilibrium.",
];

const DRIFT_PHRASES: string[] = [
  "Your energy has been drifting toward clarity.",
  "A gentle shift toward flow is visible.",
  "Your pattern tilts toward rest.",
  "There’s a slow move toward intensity.",
  "Your rhythm is finding a new lean.",
];

function pick(phrases: string[], seed: number): string {
  const idx = Math.floor(Math.abs(seed) % phrases.length);
  return phrases[idx];
}

export function generateIdentityInsights(
  params: IdentityParams,
  count: number
): string[] {
  const out: string[] = [];
  const seed =
    params.stability * 7 +
    params.turbulence * 11 +
    params.balance * 13 +
    (params.driftX + 1) * 17 +
    (params.driftY + 1) * 19;

  if (params.stability >= 0.5) {
    out.push(pick(STABILITY_PHRASES, seed));
  }
  if (params.turbulence >= 0.4 && out.length < count) {
    out.push(pick(TURBULENCE_PHRASES, seed + 1));
  }
  if (out.length < count) {
    out.push(pick(BALANCE_PHRASES, seed + 2));
  }
  if (out.length < count && (Math.abs(params.driftX) > 0.2 || Math.abs(params.driftY) > 0.2)) {
    out.push(pick(DRIFT_PHRASES, seed + 3));
  }
  while (out.length < count && out.length < 3) {
    out.push(pick(BALANCE_PHRASES, seed + out.length + 10));
  }
  return out.slice(0, Math.min(count, 3));
}
