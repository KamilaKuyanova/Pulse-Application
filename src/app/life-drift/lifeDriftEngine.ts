import type { IdentityParams } from "../energy-identity/types";
import type { DriftDirection, DriftVectors, LifeDriftState, LifeDriftPersisted } from "./types";
import { getDriftInsight, getWeeklySuggestion } from "./driftInsights";
import { getIdentityState } from "../energy-identity/energyIdentityEngine";

const STORAGE_KEY = "pulse_life_drift";
const VERSION = 1;

function getMonthStart(date: Date): string {
  const d = new Date(date);
  d.setDate(1);
  return d.toISOString().slice(0, 10);
}

function getWeekStart(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().slice(0, 10);
}

function loadPersisted(): LifeDriftPersisted | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LifeDriftPersisted;
    if (parsed.version !== VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

function savePersisted(p: LifeDriftPersisted): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ignore
  }
}

/** Derive drift direction from identity current vs previous (and stability/turbulence) */
function computeDirection(
  current: IdentityParams,
  previous: IdentityParams | null
): DriftDirection {
  if (!previous) {
    if (current.stability >= 0.55 && current.turbulence < 0.5) return "stabilizing";
    if (current.balance < 0.4) return "depleting";
    if (current.turbulence >= 0.5) return "volatile";
    return "stabilizing";
  }
  const dStability = current.stability - previous.stability;
  const dTurbulence = current.turbulence - previous.turbulence;
  const dBalance = current.balance - previous.balance;
  if (dStability > 0.1 && current.turbulence < 0.5) return "stabilizing";
  if (dBalance < -0.15 || current.balance < 0.35) return "depleting";
  if (dTurbulence > 0.15 || current.turbulence >= 0.5) return "volatile";
  return "stabilizing";
}

/** Abstract vectors for visualization: from identity drift + direction */
function computeVectors(
  current: IdentityParams,
  direction: DriftDirection
): DriftVectors {
  const dx = current.driftX;
  const dy = current.driftY;
  const intensity = Math.min(1, Math.abs(dx) + Math.abs(dy) + current.turbulence * 0.5);
  return {
    dx: Math.max(-1, Math.min(1, dx)),
    dy: Math.max(-1, Math.min(1, dy)),
    intensity: Math.max(0.1, Math.min(1, intensity)),
  };
}

/** Update drift state at month boundary; uses identity data. */
export function updateDriftIfNeeded(): LifeDriftState | null {
  const { current: identityCurrent, previous: identityPrevious } = getIdentityState();
  const params = identityCurrent?.params ?? null;
  if (!params) return null;

  const now = new Date();
  const thisMonth = getMonthStart(now);
  let persisted = loadPersisted();
  if (!persisted) {
    persisted = {
      version: VERSION,
      lastUpdateIso: "",
      current: null,
      dismissedSuggestionWeek: null,
    };
  }
  if (persisted.lastUpdateIso === thisMonth && persisted.current) {
    return persisted.current;
  }

  const direction = computeDirection(params, identityPrevious?.params ?? null);
  const vectors = computeVectors(params, direction);
  const seed =
    params.stability * 7 +
    params.turbulence * 11 +
    params.balance * 13 +
    (params.driftX + 1) * 17;
  const insight = getDriftInsight(direction, seed * 1000);

  const state: LifeDriftState = {
    monthStartIso: thisMonth,
    direction,
    vectors,
    insight,
  };
  persisted.current = state;
  persisted.lastUpdateIso = thisMonth;
  savePersisted(persisted);
  return state;
}

/** Get current drift state (does not run update). */
export function getDriftState(): LifeDriftState | null {
  const persisted = loadPersisted();
  return persisted?.current ?? null;
}

/** Get optional weekly suggestion; null if dismissed this week. */
export function getWeeklySuggestionIfAvailable(): string | null {
  const persisted = loadPersisted();
  const thisWeek = getWeekStart(new Date());
  if (persisted?.dismissedSuggestionWeek === thisWeek) return null;
  return getWeeklySuggestion(Date.now() * 0.001);
}

export function dismissWeeklySuggestion(): void {
  const thisWeek = getWeekStart(new Date());
  let persisted = loadPersisted();
  if (!persisted) {
    persisted = {
      version: VERSION,
      lastUpdateIso: "",
      current: null,
      dismissedSuggestionWeek: null,
    };
  }
  persisted.dismissedSuggestionWeek = thisWeek;
  savePersisted(persisted);
}
