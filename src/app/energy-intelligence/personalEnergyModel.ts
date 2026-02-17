import type { PEMDataPoint, EnergyPattern, PEMPersisted, ActionType } from "./types";
import type { PulseState } from "../hooks/usePulseEngine";
import { pickInsightSentence } from "./insightPhrases";

const STORAGE_KEY = "pulse_pem";
const VERSION = 1;
const MIN_STRENGTH = 0.25;
const MAX_PATTERNS = 5;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

function getWeekStart(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().slice(0, 10);
}

function seedDataPoints(): PEMDataPoint[] {
  const points: PEMDataPoint[] = [];
  const actions: ActionType[] = ["movement", "hydration", "focus", "rest", "sleep_prep"];
  const states: PulseState[] = ["flowing", "sharp", "restorative", "low_energy", "overloaded"];
  let date = new Date();
  date.setDate(date.getDate() - 21);
  for (let day = 0; day < 21; day++) {
    const dateIso = date.toISOString().slice(0, 10);
    const action = actions[day % actions.length];
    const state = states[(day + 1) % states.length];
    points.push({ dateIso, action, state, delaySlot: 0 });
    if (day % 3 === 0) {
      points.push({ dateIso, action, state: "flowing", delaySlot: 1 });
    }
    date.setDate(date.getDate() + 1);
  }
  return points;
}

function loadPersisted(): PEMPersisted | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PEMPersisted;
    if (parsed.version !== VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

function savePersisted(p: PEMPersisted): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ignore
  }
}

/** Count (action, outcomeState, delaySlot) and normalize to strength 0–1 */
function computePatterns(dataPoints: PEMDataPoint[]): EnergyPattern[] {
  const counts: Record<string, number> = {};
  const key = (a: ActionType, s: PulseState, d: 0 | 1 | 2) => `${a}|${s}|${d}`;
  for (const p of dataPoints) {
    if (!p.action) continue;
    const d = p.delaySlot ?? 0;
    const k = key(p.action, p.state, d);
    counts[k] = (counts[k] || 0) + 1;
  }
  const total = dataPoints.filter((p) => p.action).length;
  if (total === 0) return [];
  const week = getWeekStart(new Date());
  const candidates: { action: ActionType; state: PulseState; delay: 0 | 1 | 2; strength: number }[] = [];
  for (const [k, count] of Object.entries(counts)) {
    const [action, state, d] = k.split("|");
    const strength = Math.min(1, count / Math.max(1, total / 5));
    if (strength >= MIN_STRENGTH) {
      candidates.push({
        action: action as ActionType,
        state: state as PulseState,
        delay: Number(d) as 0 | 1 | 2,
        strength,
      });
    }
  }
  candidates.sort((a, b) => b.strength - a.strength);
  const selected = candidates.slice(0, MAX_PATTERNS);
  return selected.map((c, i) => ({
    id: `p-${c.action}-${c.state}-${c.delay}-${i}`,
    actionType: c.action,
    outcomeState: c.state,
    delaySlot: c.delay,
    strength: c.strength,
    insightSentence: pickInsightSentence(c.action, c.state, i + week.length),
    updatedWeek: week,
  }));
}

/** Returns persisted state; if missing or week changed, initializes or updates model. */
export function getOrUpdatePEM(
  currentState: PulseState,
  todayAction?: ActionType
): { dataPoints: PEMDataPoint[]; patterns: EnergyPattern[]; lastModelUpdateIso: string } {
  const now = new Date();
  const thisWeek = getWeekStart(now);
  let persisted = loadPersisted();

  if (!persisted) {
    const dataPoints = seedDataPoints();
    const patterns = computePatterns(dataPoints);
    persisted = {
      dataPoints,
      lastModelUpdateIso: thisWeek,
      patterns,
      version: VERSION,
    };
    savePersisted(persisted);
    return {
      dataPoints: persisted.dataPoints,
      patterns: persisted.patterns,
      lastModelUpdateIso: persisted.lastModelUpdateIso,
    };
  }

  const lastWeek = persisted.lastModelUpdateIso;
  const shouldUpdate = thisWeek > lastWeek;

  if (shouldUpdate) {
    const todayIso = now.toISOString().slice(0, 10);
    const newPoint: PEMDataPoint = {
      dateIso: todayIso,
      action: todayAction,
      state: currentState,
      delaySlot: 0,
    };
    const dataPoints = [...persisted.dataPoints, newPoint].slice(-90);
    const patterns = computePatterns(dataPoints);
    persisted = {
      ...persisted,
      dataPoints,
      lastModelUpdateIso: thisWeek,
      patterns,
    };
    savePersisted(persisted);
  }

  return {
    dataPoints: persisted.dataPoints,
    patterns: persisted.patterns,
    lastModelUpdateIso: persisted.lastModelUpdateIso,
  };
}

/** Get pattern-level insight for a moment type, if any learned pattern matches. */
export function getPatternInsightForMoment(
  momentActionType: ActionType,
  patterns: EnergyPattern[]
): string | null {
  const match = patterns.find((p) => p.actionType === momentActionType);
  return match ? match.insightSentence : null;
}

/** Whether a moment type has learned significance (we have a pattern for it). */
export function isMomentSignificant(momentActionType: ActionType, patterns: EnergyPattern[]): boolean {
  return patterns.some((p) => p.actionType === momentActionType);
}
