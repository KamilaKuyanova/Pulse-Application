import type { DailyDataRow } from "@/lib/types/daily";
import type { DriftState } from "@/lib/drift/types";
import type { DriftStateKind } from "@/lib/drift/driftEngine";
import type { MicroIntervention } from "@/lib/drift/types";

const COOLDOWN_MS = 90 * 60 * 1000;

/**
 * Selects at most one micro-intervention when drift worsens.
 * Rules: only when drift worsens, never during focus, never repeat within 90 minutes.
 * New types: sensory reset (visual calm), physical reset (micro-movement), cognitive unload (pause).
 */
export function selectIntervention(
  row: DailyDataRow | null,
  currentDrift: DriftState | null,
  previousDriftKind: DriftStateKind | null,
  options: {
    lastInterventionAt: number | null;
    inFocusSession: boolean;
  }
): MicroIntervention | null {
  if (!row || !currentDrift) return null;
  if (currentDrift.kind === "flow" || currentDrift.kind === "stable") return null;
  if (options.inFocusSession) return null;

  const now = Date.now();
  if (
    options.lastInterventionAt != null &&
    now - options.lastInterventionAt < COOLDOWN_MS
  ) {
    return null;
  }

  const worsened =
    previousDriftKind !== "fatigued" &&
    previousDriftKind !== "overloaded" &&
    (currentDrift.kind === "fatigued" || currentDrift.kind === "overloaded");
  if (!worsened) return null;

  const { energy_score, hydration_ml, activity_minutes, focus_minutes } = row;

  if (hydration_ml < 1200) {
    return { id: "hydrate", text: "Hydrate now", type: "hydrate" };
  }

  if (activity_minutes < 15) {
    return {
      id: "physical_reset",
      text: "Light movement",
      type: "physical_reset",
    };
  }

  if (
    focus_minutes >= 60 &&
    energy_score < 50
  ) {
    return {
      id: "cognitive_unload",
      text: "Pause for a moment",
      type: "cognitive_unload",
    };
  }

  if (currentDrift.kind === "overloaded") {
    return {
      id: "sensory_reset",
      text: "Visual calm",
      type: "sensory_reset",
    };
  }

  return {
    id: "reset",
    text: "5 min reset",
    type: "reset",
  };
}
