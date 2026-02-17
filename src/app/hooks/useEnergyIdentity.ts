import { useMemo, useEffect } from "react";
import { usePro } from "../context/ProContext";
import { usePulseEngine } from "./usePulseEngine";
import {
  aggregateWeekly,
  updateIdentityIfNeeded,
  getIdentityState,
} from "../energy-identity/energyIdentityEngine";
import type { EnergyIdentityState, IdentityParams } from "../energy-identity/types";

const IDENTITY_COLOR = "#A78BFA"; // Soft violet for Pro; can be overridden by theme

export function useEnergyIdentity() {
  const { isPro } = usePro();
  const { pulseState, theme } = usePulseEngine();

  const { current, previous } = useMemo(() => {
    if (!isPro) return { current: null, previous: null };
    aggregateWeekly(pulseState);
    return updateIdentityIfNeeded(pulseState);
  }, [isPro, pulseState]);

  const params: IdentityParams | null = current?.params ?? null;
  const insights: string[] = current?.insights ?? [];
  const previousParams: IdentityParams | null = previous?.params ?? null;
  const showContrast = isPro && current != null && previous != null;

  return {
    isPro,
    params,
    insights,
    previousParams,
    showContrast,
    currentIdentity: current,
    previousIdentity: previous,
    /** Pro accent for identity screen (calmer tone) */
    identityColor: theme?.primary ?? IDENTITY_COLOR,
  };
}
