import { useMemo } from 'react';
import { PulseState } from './usePulseEngine';
import type { DailyActivity } from '../types/daily';

export type MomentType = 'focus' | 'rest' | 'movement' | 'hydration' | 'sleep_prep';

export interface DayMoment {
  id: string;
  type: MomentType;
  label: string;
  insight: string;
  timeProgress: number; // 0 to 1 (Start of day to end)
  energyLevel: number; // 0 to 1
  relatedMomentId?: string; // For causal links
}

export interface DayRibbonPoint {
  progress: number; // 0 to 1
  energy: number; // 0 to 1 (thickness)
  state: PulseState;
}

export interface DayReplayData {
  ribbonPoints: DayRibbonPoint[];
  moments: DayMoment[];
  reflection: {
    dominantState: PulseState;
    summary: string;
    suggestion: string;
  };
}

const INSIGHTS = {
  focus: ["Deep work flow unlocked.", "Clarity peaked here.", "Structured thinking session."],
  rest: ["System cooled down.", "Essential pause taken.", "Recharging vital reserves."],
  movement: ["Energy activated.", "Circulation boost.", "Physical reset."],
  hydration: ["Replenished.", "Clarity restocked.", "Water break."],
  sleep_prep: ["Winding down.", "Screens off.", "Drifting."],
};

function getInsightForType(type: MomentType, index: number): string {
  const arr = INSIGHTS[type];
  return arr[index % arr.length];
}

const DEFAULT_MOMENTS: DayMoment[] = [
  { id: 'm1', type: 'movement', label: 'Morning Run', insight: INSIGHTS.movement[0], timeProgress: 0.15, energyLevel: 0.6 },
  { id: 'm2', type: 'hydration', label: 'Water Break', insight: INSIGHTS.hydration[0], timeProgress: 0.35, energyLevel: 0.5, relatedMomentId: 'm3' },
  { id: 'm3', type: 'focus', label: 'Deep Work', insight: INSIGHTS.focus[0], timeProgress: 0.45, energyLevel: 0.9 },
  { id: 'm4', type: 'rest', label: 'Afternoon Dip', insight: INSIGHTS.rest[0], timeProgress: 0.7, energyLevel: 0.3 },
  { id: 'm5', type: 'sleep_prep', label: 'Wind Down', insight: INSIGHTS.sleep_prep[0], timeProgress: 0.9, energyLevel: 0.2 },
];

export function useDayReplay(
  currentPulse: PulseState,
  activities?: DailyActivity[]
): DayReplayData {
  return useMemo(() => {
    const steps = 20;
    let points: DayRibbonPoint[];
    let moments: DayMoment[];

    if (activities && activities.length > 0) {
      moments = activities
        .slice()
        .sort((a, b) => a.timeProgress - b.timeProgress)
        .map((a, i) => ({
          id: a.id,
          type: a.type,
          label: a.label,
          insight: getInsightForType(a.type, i),
          timeProgress: a.timeProgress,
          energyLevel: a.energyLevel,
        }));
      points = [];
      for (let i = 0; i <= steps; i++) {
        const progress = i / steps;
        const prev = moments.filter((m) => m.timeProgress <= progress).pop();
        const next = moments.find((m) => m.timeProgress >= progress);
        let energy: number;
        if (!prev && next) energy = next.energyLevel;
        else if (prev && !next) energy = prev.energyLevel;
        else if (prev && next) {
          const t = (progress - prev.timeProgress) / (next.timeProgress - prev.timeProgress);
          energy = prev.energyLevel + (next.energyLevel - prev.energyLevel) * (Number.isFinite(t) ? t : 0);
        } else energy = 0.4;
        let state: PulseState = 'flowing';
        if (energy > 0.8) state = 'sharp';
        else if (energy < 0.4) state = 'restorative';
        else if (progress > 0.8) state = 'low_energy';
        points.push({ progress, energy, state });
      }
    } else {
      points = [];
      for (let i = 0; i <= steps; i++) {
        const progress = i / steps;
        let energy = 0.3 + 0.6 * Math.sin(progress * Math.PI);
        if (currentPulse === 'sharp') energy = Math.min(1, energy * 1.2);
        if (currentPulse === 'low_energy') energy *= 0.7;
        let state: PulseState = 'flowing';
        if (energy > 0.8) state = 'sharp';
        else if (energy < 0.4) state = 'restorative';
        else if (progress > 0.8) state = 'low_energy';
        points.push({ progress, energy, state });
      }
      moments = DEFAULT_MOMENTS;
    }

    const reflection = {
      dominantState: currentPulse,
      summary: currentPulse === 'sharp' ? "A day of precision and high output." :
               currentPulse === 'flowing' ? "Perfectly balanced rhythm today." :
               currentPulse === 'low_energy' ? "You navigated a low-tide day with grace." :
               "A restorative day for healing.",
      suggestion: currentPulse === 'sharp' ? "Tomorrow, try a slow start to balance the intensity." :
                  "Keep this rhythm; it suits you well.",
    };

    return { ribbonPoints: points, moments, reflection };
  }, [currentPulse, activities]);
}
