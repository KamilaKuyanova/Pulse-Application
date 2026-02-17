"use client";

import { create } from "zustand";
import type { DailyDataRow, DailyDataUpdate } from "@/lib/types/daily";
import type { DayReplay } from "@/types/dayReplay";
import type { DriftState } from "@/lib/drift/types";
import type { EnergyTimelinePoint } from "@/lib/drift/types";
import type { MicroIntervention } from "@/lib/drift/types";
import type { DriftStateKind } from "@/lib/drift/driftEngine";
import { getTodayData, updateDailyData } from "@/app/actions/daily";
import { calculateEnergyScore } from "@/lib/energy";
import { generateDayReplay } from "@/lib/dayReplay/generateDayReplay";
import {
  computeDriftState,
  buildEnergyTimeline,
} from "@/lib/drift/driftEngine";
import { selectIntervention } from "@/lib/interventions/selectIntervention";
import { useLifeDriftStore } from "@/stores/lifeDriftStore";
import { detectDriftMoment } from "@/lib/drift/detectDriftMoment";

function deriveDriftFromRow(
  row: DailyDataRow | null,
  previousEnergy: number | null,
  previousDrift: DriftStateKind | null
): {
  driftState: DriftState | null;
  energyTimeline: EnergyTimelinePoint[];
  microIntervention: MicroIntervention | null;
} {
  const driftState = computeDriftState(row, {
    previousEnergyScore: previousEnergy ?? undefined,
    previousDriftKind: previousDrift ?? undefined,
  });
  const lifeDrift = useLifeDriftStore.getState();
  const microIntervention = selectIntervention(row, driftState, previousDrift, {
    lastInterventionAt: lifeDrift.lastInterventionAt,
    inFocusSession: lifeDrift.inFocusSession,
  });
  return {
    driftState,
    energyTimeline: buildEnergyTimeline(row),
    microIntervention,
  };
}

interface DailyState {
  row: DailyDataRow | null;
  loading: boolean;
  syncing: boolean;
  error: string | null;
  /** Day Replay (from row.day_replay or regenerated optimistically). */
  dayReplay: DayReplay | null;
  /** Drift state from current row. */
  driftState: DriftState | null;
  /** Energy timeline for Life Drift. */
  energyTimeline: EnergyTimelinePoint[];
  /** At most one suggestion when drift worsens. */
  microIntervention: MicroIntervention | null;
  /** For delta and interventions; updated when row changes. */
  previousEnergyScore: number | null;
  previousDriftKind: DriftStateKind | null;
  load: () => Promise<void>;
  update: (update: DailyDataUpdate) => Promise<void>;
  setError: (error: string | null) => void;
  dismissMicroIntervention: () => void;
}

export const useDailyStore = create<DailyState>((set, get) => ({
  row: null,
  loading: false,
  syncing: false,
  error: null,
  dayReplay: null,
  driftState: null,
  energyTimeline: [],
  microIntervention: null,
  previousEnergyScore: null,
  previousDriftKind: null,

  async load() {
    set({ loading: true, error: null });
    const result = await getTodayData();
    set({ loading: false });
    if ("error" in result) {
      set({ error: result.error });
      return;
    }
    const row = result.data;
    const { previousEnergyScore, previousDriftKind } = get();
    const nextEnergy = row?.energy_score ?? null;
    const nextDrift = row
      ? computeDriftState(row, {
          previousEnergyScore: previousEnergyScore ?? undefined,
          previousDriftKind: previousDriftKind ?? undefined,
        })?.kind ?? null
      : null;
    const derived = deriveDriftFromRow(row, previousEnergyScore, previousDriftKind);
    const dayReplay =
      row?.day_replay ?? (row ? generateDayReplay(row) : null);
    if (derived.microIntervention) {
      useLifeDriftStore.getState().setLastInterventionAt(Date.now());
    }
    const lifeDrift = useLifeDriftStore.getState();
    const driftMoment = detectDriftMoment(row, {
      previousEnergyScore,
      previousFocusDensity: lifeDrift.previousFocusDensity,
      previousActivityMin: lifeDrift.previousActivityMin,
    });
    useLifeDriftStore.getState().setDriftMoment(driftMoment);
    const focusDensity = row
      ? Math.min(1, row.focus_minutes / 120)
      : null;
    useLifeDriftStore.getState().setPreviousFocusDensity(focusDensity);
    useLifeDriftStore.getState().setPreviousActivityMin(row?.activity_minutes ?? null);
    set({
      row,
      error: null,
      dayReplay,
      driftState: derived.driftState,
      energyTimeline: derived.energyTimeline,
      microIntervention: derived.microIntervention,
      previousEnergyScore: nextEnergy,
      previousDriftKind: nextDrift,
    });
    useLifeDriftStore.getState().recordAppOpen();
  },

  async update(update: DailyDataUpdate) {
    const { row, previousEnergyScore, previousDriftKind } = get();
    if (!row) return;

    const merged = {
      sleep_hours: update.sleep_hours ?? row.sleep_hours,
      sleep_quality: update.sleep_quality ?? row.sleep_quality,
      tasks_completed: update.tasks_completed ?? row.tasks_completed,
      activity_minutes: update.activity_minutes ?? row.activity_minutes,
      calories_logged: update.calories_logged ?? row.calories_logged,
      hydration_ml: update.hydration_ml ?? row.hydration_ml,
      focus_minutes: update.focus_minutes ?? row.focus_minutes,
    };
    const energy_score = calculateEnergyScore({
      sleepHours: merged.sleep_hours,
      sleepQuality: merged.sleep_quality,
      activityMinutes: merged.activity_minutes,
      caloriesLogged: merged.calories_logged,
      hydrationMl: merged.hydration_ml,
      focusMinutes: merged.focus_minutes,
    });

    const optimistic: DailyDataRow = {
      ...row,
      ...update,
      energy_score,
      updated_at: new Date().toISOString(),
    };
    const optimisticReplay = generateDayReplay(optimistic);
    const derived = deriveDriftFromRow(
      optimistic,
      previousEnergyScore,
      previousDriftKind
    );
    const nextDrift = derived.driftState?.kind ?? null;
    if (derived.microIntervention) {
      useLifeDriftStore.getState().setLastInterventionAt(Date.now());
    }
    const lifeDriftOpt = useLifeDriftStore.getState();
    const driftMomentOpt = detectDriftMoment(optimistic, {
      previousEnergyScore,
      previousFocusDensity: lifeDriftOpt.previousFocusDensity,
      previousActivityMin: lifeDriftOpt.previousActivityMin,
    });
    useLifeDriftStore.getState().setDriftMoment(driftMomentOpt);
    const focusDensity = Math.min(1, merged.focus_minutes / 120);
    useLifeDriftStore.getState().setPreviousFocusDensity(focusDensity);
    useLifeDriftStore.getState().setPreviousActivityMin(merged.activity_minutes);
    set({
      row: optimistic,
      dayReplay: optimisticReplay,
      driftState: derived.driftState,
      energyTimeline: derived.energyTimeline,
      microIntervention: derived.microIntervention,
      previousEnergyScore: energy_score,
      previousDriftKind: nextDrift,
      syncing: true,
      error: null,
    });

    const result = await updateDailyData(update);
    set({ syncing: false });
    if ("error" in result) {
      set({ error: result.error, row });
      return;
    }
    const data = result.data;
    const afterDerived = deriveDriftFromRow(
      data,
      previousEnergyScore,
      previousDriftKind
    );
    const lifeDriftAfter = useLifeDriftStore.getState();
    const driftMomentAfter = detectDriftMoment(data, {
      previousEnergyScore,
      previousFocusDensity: lifeDriftAfter.previousFocusDensity,
      previousActivityMin: lifeDriftAfter.previousActivityMin,
    });
    useLifeDriftStore.getState().setDriftMoment(driftMomentAfter);
    const focusDensityAfter = data
      ? Math.min(1, data.focus_minutes / 120)
      : null;
    useLifeDriftStore.getState().setPreviousFocusDensity(focusDensityAfter);
    useLifeDriftStore.getState().setPreviousActivityMin(data?.activity_minutes ?? null);
    set({
      row: data,
      dayReplay: data.day_replay ?? optimisticReplay,
      driftState: afterDerived.driftState,
      energyTimeline: afterDerived.energyTimeline,
      microIntervention: afterDerived.microIntervention,
      previousEnergyScore: data.energy_score,
      previousDriftKind: afterDerived.driftState?.kind ?? null,
      error: null,
    });
  },

  setError(error: string | null) {
    set({ error });
  },

  dismissMicroIntervention() {
    set({ microIntervention: null });
  },
}));
