import { useMemo } from 'react';
import { PulseState } from './usePulseEngine';

export type EnergyMomentType = 'focused_window' | 'dip_likely' | 'recovery_friendly' | 'creative_window';

export interface EnergyMoment {
  id: string;
  type: EnergyMomentType;
  startHour: number; // 0-24
  endHour: number;
  insight: string;
}

export interface EnergyPoint {
  hour: number;
  level: number; // 0-1
  confidence: number; // 0-1
}

export interface EnergyForecast {
  curve: EnergyPoint[];
  moments: EnergyMoment[];
  confidence: number; // Global confidence
}

const MOMENT_INSIGHTS: Record<EnergyMomentType, string[]> = {
  focused_window: [
    'Peak mental clarity expected.',
    'Perfect time for deep work.',
    'Your cognitive rhythm is peaking.'
  ],
  dip_likely: [
    'Energy trough approaching.',
    'Good time for administrative tasks.',
    'System cooling down expected.'
  ],
  recovery_friendly: [
    'Ideal window for restoration.',
    'Body priming for recharge.',
    'Gentle movement suggested here.'
  ],
  creative_window: [
    'Abstract thinking heightened.',
    'Connect the dots now.',
    'Imagination centers active.'
  ]
};

export function useEnergyForecast(pulseState: PulseState) {
  return useMemo(() => {
    // 1. Generate Base Curve (Circadian-ish)
    const points: EnergyPoint[] = [];
    const now = new Date();
    const startHour = now.getHours();

    // Modifiers based on PulseState
    let amplitude = 1.0;
    let baseline = 0.5;
    let noise = 0.1;

    switch (pulseState) {
      case 'sharp':
        amplitude = 1.2;
        baseline = 0.6;
        noise = 0.05;
        break;
      case 'flowing':
        amplitude = 1.0;
        baseline = 0.55;
        noise = 0.02;
        break;
      case 'overloaded':
        amplitude = 0.8;
        baseline = 0.4;
        noise = 0.3; // Erratic
        break;
      case 'restorative':
        amplitude = 0.6;
        baseline = 0.45;
        noise = 0.05;
        break;
      case 'low_energy':
        amplitude = 0.4;
        baseline = 0.3;
        noise = 0.05;
        break;
    }

    for (let i = 0; i < 24; i++) {
      const hour = (startHour + i) % 24;
      
      // Circadian Rhythm Simulation (Twin peaks: 10am and 6pm)
      // Dip around 3pm (15:00) and 3am (03:00)
      
      const morningPeak = Math.exp(-Math.pow(hour - 10, 2) / 8);
      const eveningPeak = Math.exp(-Math.pow(hour - 18, 2) / 8);
      const circadianBase = (morningPeak + eveningPeak * 0.8) * 0.5; // Normalize roughly
      
      // Apply PulseState modifiers
      let level = baseline + (circadianBase * amplitude) + (Math.random() * noise - noise/2);
      
      // Clamp
      level = Math.max(0.1, Math.min(0.95, level));

      // Confidence drops further out in time
      const confidence = Math.max(0.3, 1 - (i * 0.02)); 

      points.push({ hour, level, confidence });
    }

    // 2. Identify Moments
    const moments: EnergyMoment[] = [];
    
    // Simple heuristic for moments based on the generated curve
    // Find peaks and troughs in the NEXT 12 hours (most relevant)
    
    // Find Focus Window (High level)
    const highPoint = points.reduce((max, p) => p.level > max.level ? p : max, points[0]);
    if (highPoint.level > 0.7) {
      moments.push({
        id: 'focus-1',
        type: pulseState === 'flowing' ? 'creative_window' : 'focused_window',
        startHour: highPoint.hour,
        endHour: (highPoint.hour + 2) % 24,
        insight: getRandomInsight(pulseState === 'flowing' ? 'creative_window' : 'focused_window')
      });
    }

    // Find Dip (Low point in afternoon if applicable)
    const afternoonPoints = points.filter(p => p.hour >= 13 && p.hour <= 16);
    if (afternoonPoints.length > 0) {
      const lowPoint = afternoonPoints.reduce((min, p) => p.level < min.level ? p : min, afternoonPoints[0]);
      if (lowPoint.level < 0.5) {
         moments.push({
          id: 'dip-1',
          type: pulseState === 'restorative' || pulseState === 'low_energy' ? 'recovery_friendly' : 'dip_likely',
          startHour: lowPoint.hour,
          endHour: (lowPoint.hour + 2) % 24,
          insight: getRandomInsight(pulseState === 'restorative' || pulseState === 'low_energy' ? 'recovery_friendly' : 'dip_likely')
        });
      }
    }

    return {
      curve: points,
      moments,
      confidence: points[0].confidence
    };

  }, [pulseState]);
}

function getRandomInsight(type: EnergyMomentType): string {
  const opts = MOMENT_INSIGHTS[type];
  return opts[Math.floor(Math.random() * opts.length)];
}
