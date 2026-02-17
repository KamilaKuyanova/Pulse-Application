import type { PulseState } from "../hooks/usePulseEngine";
import type {
  WeeklySnapshot,
  IdentityParams,
  EnergyIdentityState,
  EnergyIdentityPersisted,
  PulseStateDistribution,
} from "./types";
import { generateIdentityInsights } from "./identityInsights";

const STORAGE_KEY = "pulse_energy_identity";
const VERSION = 1;

const PULSE_STATES: PulseState[] = [
  "flowing",
  "sharp",
  "restorative",
  "low_energy",
  "overloaded",
];

function getWeekStart(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().slice(0, 10);
}

function getMonthStart(date: Date): string {
  const d = new Date(date);
  d.setDate(1);
  return d.toISOString().slice(0, 10);
}

function loadPersisted(): EnergyIdentityPersisted | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EnergyIdentityPersisted;
    if (parsed.version !== VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

function savePersisted(p: EnergyIdentityPersisted): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // ignore
  }
}

/** Seed a few weeks of snapshots so identity can be computed without real history */
function seedWeeklySnapshots(): WeeklySnapshot[] {
  const snapshots: WeeklySnapshot[] = [];
  const now = new Date();
  for (let w = -5; w <= 0; w++) {
    const d = new Date(now);
    d.setDate(d.getDate() + w * 7);
    const weekStart = getWeekStart(d);
    const dist: PulseStateDistribution = {
      flowing: 0.35 + Math.random() * 0.2,
      sharp: 0.15 + Math.random() * 0.15,
      restorative: 0.2 + Math.random() * 0.15,
      low_energy: 0.1 + Math.random() * 0.1,
      overloaded: 0.05 + Math.random() * 0.1,
    };
    snapshots.push({
      weekStartIso: weekStart,
      pulseDistribution: dist,
      forecastAlignment: 0.5 + Math.random() * 0.4,
      recoveryVsStrain: 0.4 + Math.random() * 0.4,
      rhythmConsistency: 0.45 + Math.random() * 0.4,
    });
  }
  return snapshots.sort(
    (a, b) => a.weekStartIso.localeCompare(b.weekStartIso)
  );
}

/** Compute abstract identity params from the last N weeks of snapshots */
function computeIdentityParams(
  snapshots: WeeklySnapshot[]
): IdentityParams {
  if (snapshots.length === 0) {
    return {
      stability: 0.5,
      turbulence: 0.3,
      balance: 0.5,
      driftX: 0,
      driftY: 0,
    };
  }

  const n = snapshots.length;
  const avgAlignment =
    snapshots.reduce((s, w) => s + w.forecastAlignment, 0) / n;
  const avgRecovery =
    snapshots.reduce((s, w) => s + w.recoveryVsStrain, 0) / n;
  const avgConsistency =
    snapshots.reduce((s, w) => s + w.rhythmConsistency, 0) / n;

  const varianceAlignment =
    snapshots.reduce((s, w) => s + Math.pow(w.forecastAlignment - avgAlignment, 2), 0) / n;
  const varianceRecovery =
    snapshots.reduce((s, w) => s + Math.pow(w.recoveryVsStrain - avgRecovery, 2), 0) / n;

  const stability = Math.min(1, avgConsistency * 0.7 + (1 - Math.min(1, varianceAlignment * 4)) * 0.3);
  const turbulence = Math.min(1, varianceAlignment * 2 + varianceRecovery * 1.5);
  const balance = avgRecovery;

  const firstHalf = snapshots.slice(0, Math.floor(n / 2));
  const secondHalf = snapshots.slice(Math.floor(n / 2));
  const flowFirst =
    firstHalf.reduce(
      (s, w) => s + (w.pulseDistribution.flowing ?? 0) + (w.pulseDistribution.sharp ?? 0),
      0
    ) / Math.max(1, firstHalf.length);
  const flowSecond =
    secondHalf.reduce(
      (s, w) => s + (w.pulseDistribution.flowing ?? 0) + (w.pulseDistribution.sharp ?? 0),
      0
    ) / Math.max(1, secondHalf.length);
  const restFirst =
    firstHalf.reduce(
      (s, w) => s + (w.pulseDistribution.restorative ?? 0) + (w.pulseDistribution.low_energy ?? 0),
      0
    ) / Math.max(1, firstHalf.length);
  const restSecond =
    secondHalf.reduce(
      (s, w) => s + (w.pulseDistribution.restorative ?? 0) + (w.pulseDistribution.low_energy ?? 0),
      0
    ) / Math.max(1, secondHalf.length);

  const driftX = Math.max(-1, Math.min(1, (flowSecond - flowFirst) * 3));
  const driftY = Math.max(-1, Math.min(1, (restSecond - restFirst) * 2));

  return {
    stability: Math.max(0, Math.min(1, stability)),
    turbulence: Math.max(0, Math.min(1, turbulence)),
    balance: Math.max(0, Math.min(1, balance)),
    driftX,
    driftY,
  };
}

/** Get or create weekly snapshot for current week; optionally append from current pulse. */
function ensureCurrentWeekSnapshot(
  snapshots: WeeklySnapshot[],
  currentPulse: PulseState
): WeeklySnapshot[] {
  const now = new Date();
  const thisWeek = getWeekStart(now);
  const exists = snapshots.some((s) => s.weekStartIso === thisWeek);
  if (exists) return snapshots;

  const last = snapshots[snapshots.length - 1];
  const base: WeeklySnapshot = last
    ? { ...last, weekStartIso: thisWeek }
    : {
        weekStartIso: thisWeek,
        pulseDistribution: { [currentPulse]: 1 },
        forecastAlignment: 0.6,
        recoveryVsStrain: 0.5,
        rhythmConsistency: 0.5,
      };
  const updated = [...snapshots, base].slice(-12);
  return updated.sort((a, b) => a.weekStartIso.localeCompare(b.weekStartIso));
}

/** Run weekly aggregation (append current week if needed). Call from app when Pro. */
export function aggregateWeekly(
  currentPulse: PulseState
): WeeklySnapshot[] {
  let persisted = loadPersisted();
  if (!persisted) {
    persisted = {
      version: VERSION,
      weeklySnapshots: seedWeeklySnapshots(),
      lastIdentityUpdateIso: "",
      currentIdentity: null,
      previousIdentity: null,
    };
  }
  const snapshots = ensureCurrentWeekSnapshot(
    persisted.weeklySnapshots,
    currentPulse
  );
  persisted.weeklySnapshots = snapshots;
  savePersisted(persisted);
  return snapshots;
}

/** Update identity state at month boundary; returns current and previous. */
export function updateIdentityIfNeeded(
  currentPulse: PulseState
): {
  current: EnergyIdentityState | null;
  previous: EnergyIdentityState | null;
} {
  const now = new Date();
  const thisMonth = getMonthStart(now);
  let persisted = loadPersisted();
  if (!persisted) {
    persisted = {
      version: VERSION,
      weeklySnapshots: seedWeeklySnapshots(),
      lastIdentityUpdateIso: "",
      currentIdentity: null,
      previousIdentity: null,
    };
  }
  const snapshots = ensureCurrentWeekSnapshot(
    persisted.weeklySnapshots,
    currentPulse
  );
  persisted.weeklySnapshots = snapshots;

  const lastUpdate = persisted.lastIdentityUpdateIso;
  const shouldUpdate = lastUpdate !== thisMonth && snapshots.length >= 2;

  if (shouldUpdate) {
    const params = computeIdentityParams(snapshots);
    const insights = generateIdentityInsights(params, 3);
    const nextIdentity: EnergyIdentityState = {
      monthStartIso: thisMonth,
      params,
      insights,
      weeklySnapshots: [...snapshots],
    };
    persisted.previousIdentity = persisted.currentIdentity;
    persisted.currentIdentity = nextIdentity;
    persisted.lastIdentityUpdateIso = thisMonth;
    savePersisted(persisted);
  }

  return {
    current: persisted.currentIdentity,
    previous: persisted.previousIdentity,
  };
}

/** Read-only: get current identity state (does not run monthly update). */
export function getIdentityState(): {
  current: EnergyIdentityState | null;
  previous: EnergyIdentityState | null;
} {
  const persisted = loadPersisted();
  if (!persisted)
    return { current: null, previous: null };
  return {
    current: persisted.currentIdentity,
    previous: persisted.previousIdentity,
  };
}
