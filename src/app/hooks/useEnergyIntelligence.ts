import { useMemo } from "react";
import { usePro } from "../context/ProContext";
import { usePulseEngine } from "./usePulseEngine";
import {
  getOrUpdatePEM,
  getPatternInsightForMoment,
  isMomentSignificant,
} from "../energy-intelligence/personalEnergyModel";
import type { EnergyPattern } from "../energy-intelligence/types";
import type { MomentType } from "./useDayReplay";

/** Pro-only Energy Intelligence: PEM patterns and Replay significance. */
export function useEnergyIntelligence() {
  const { isPro } = usePro();
  const { pulseState } = usePulseEngine();

  const { patterns, lastModelUpdateIso } = useMemo(() => {
    if (!isPro) return { patterns: [], lastModelUpdateIso: "" };
    return getOrUpdatePEM(pulseState);
  }, [isPro, pulseState]);

  /** Pro: pattern insight for a Replay moment type. Free: null. */
  const getReplayInsightForMoment = useMemo(() => {
    if (!isPro) return () => null;
    return (momentType: MomentType): string | null =>
      getPatternInsightForMoment(momentType, patterns);
  }, [isPro, patterns]);

  /** Pro: whether this moment type has learned significance. Free: false. */
  const isReplayMomentSignificant = useMemo(() => {
    if (!isPro) return () => false;
    return (momentType: MomentType): boolean =>
      isMomentSignificant(momentType, patterns);
  }, [isPro, patterns]);

  return {
    isPro,
    patterns: isPro ? patterns : ([] as EnergyPattern[]),
    lastModelUpdateIso: isPro ? lastModelUpdateIso : "",
    getReplayInsightForMoment,
    isReplayMomentSignificant,
  };
}
