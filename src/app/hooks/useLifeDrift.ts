import { useMemo } from "react";
import { usePro } from "../context/ProContext";
import { usePulseEngine } from "./usePulseEngine";
import { updateIdentityIfNeeded } from "../energy-identity/energyIdentityEngine";
import {
  updateDriftIfNeeded,
  getDriftState,
  getWeeklySuggestionIfAvailable,
  dismissWeeklySuggestion,
} from "../life-drift/lifeDriftEngine";
import type { LifeDriftState } from "../life-drift/types";

export function useLifeDrift() {
  const { isPro } = usePro();
  const { pulseState, theme } = usePulseEngine();

  const driftState = useMemo(() => {
    if (!isPro) return null;
    updateIdentityIfNeeded(pulseState);
    updateDriftIfNeeded();
    return getDriftState();
  }, [isPro, pulseState]);

  const weeklySuggestion = useMemo(() => {
    if (!isPro) return null;
    return getWeeklySuggestionIfAvailable();
  }, [isPro]);

  return {
    isPro,
    driftState: isPro ? driftState : null,
    weeklySuggestion: isPro ? weeklySuggestion : null,
    dismissWeeklySuggestion: isPro ? dismissWeeklySuggestion : () => {},
    driftColor: theme?.primary ?? "#A78BFA",
  };
}
