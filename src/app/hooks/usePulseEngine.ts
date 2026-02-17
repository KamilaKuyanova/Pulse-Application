import { useState, useEffect, useMemo } from "react";

export type PulseState = "flowing" | "sharp" | "overloaded" | "restorative" | "low_energy";

export interface PulseMetrics {
  sleep: number; // 0-100
  focus: number; // 0-100
  movement: number; // 0-100
  hydration: number; // 0-100
  nutrition: number; // 0-100
}

export interface UsePulseEngineOptions {
  metrics: PulseMetrics;
  setMetrics: (next: PulseMetrics | ((prev: PulseMetrics) => PulseMetrics)) => void;
}

interface PulseTheme {
  primary: string;
  secondary: string;
  accent: string;
  bgGradient: string;
  intensity: number; // Animation speed multiplier
}

const THEMES: Record<PulseState, PulseTheme> = {
  flowing: {
    primary: "#A78BFA", // Violet
    secondary: "#F472B6", // Pink
    accent: "#FB923C", // Orange
    bgGradient: "radial-gradient(circle, #A78BFA 0%, #D4A5FF 50%, #FB923C 100%)",
    intensity: 1,
  },
  sharp: {
    primary: "#60A5FA", // Blue
    secondary: "#34D399", // Emerald
    accent: "#A78BFA", // Violet
    bgGradient: "radial-gradient(circle, #60A5FA 0%, #34D399 50%, #A78BFA 100%)",
    intensity: 1.5,
  },
  overloaded: {
    primary: "#F87171", // Red
    secondary: "#FB923C", // Orange
    accent: "#60A5FA", // Blue
    bgGradient: "radial-gradient(circle, #F87171 0%, #FB923C 50%, #60A5FA 100%)",
    intensity: 2.5, // Chaotic
  },
  restorative: {
    primary: "#34D399", // Emerald
    secondary: "#60A5FA", // Blue
    accent: "#F472B6", // Pink
    bgGradient: "radial-gradient(circle, #34D399 0%, #60A5FA 50%, #F472B6 100%)",
    intensity: 0.5, // Slow
  },
  low_energy: {
    primary: "#94A3B8", // Slate
    secondary: "#A78BFA", // Violet
    accent: "#60A5FA", // Blue
    bgGradient: "radial-gradient(circle, #94A3B8 0%, #A78BFA 50%, #60A5FA 100%)",
    intensity: 0.3, // Very slow
  },
};

const INSIGHTS: Record<PulseState, string[]> = {
  flowing: ["Your rhythm is perfectly synced.", "Riding the wave of productivity.", "Balanced body, balanced mind."],
  sharp: ["Laser focus detected.", "Clarity is your superpower right now.", "Deep work mode active."],
  overloaded: ["Take a breath, you're running hot.", "System capacity reaching limits.", "Time for a micro-break."],
  restorative: ["Healing in progress.", "Recharging your vital energy.", "Slow down to speed up."],
  low_energy: ["Battery low - seeking light.", "Gentle movements recommended.", "Hydrate and rest."],
};

const DEFAULT_METRICS: PulseMetrics = {
  sleep: 75,
  focus: 60,
  movement: 40,
  hydration: 50,
  nutrition: 60,
};

export function usePulseEngine(options?: UsePulseEngineOptions) {
  const [localMetrics, setLocalMetrics] = useState<PulseMetrics>(DEFAULT_METRICS);
  const useExternal = Boolean(options?.metrics != null && options?.setMetrics);
  const metrics = useExternal ? options!.metrics : localMetrics;
  const setMetrics = useExternal ? options!.setMetrics : setLocalMetrics;

  // Derived state (energy score from metrics)
  const pulseState = useMemo((): PulseState => {
    const { sleep, focus, movement } = metrics;
    
    if (sleep < 40) return "low_energy";
    if (focus > 80 && movement < 30) return "overloaded";
    if (focus > 70 && sleep > 60) return "sharp";
    if (metrics.hydration > 70 && metrics.nutrition > 70) return "flowing";
    if (movement > 70) return "restorative"; // Post-workout glow
    
    return "flowing"; // Default
  }, [metrics]);

  const theme = useMemo(() => THEMES[pulseState], [pulseState]);
  
  const insight = useMemo(() => {
    const texts = INSIGHTS[pulseState];
    return texts[Math.floor(Math.random() * texts.length)];
  }, [pulseState]);

  // Only drift when using local (unauthenticated) state
  useEffect(() => {
    if (useExternal) return;
    const interval = setInterval(() => {
      setLocalMetrics((prev) => ({
        sleep: Math.max(0, Math.min(100, prev.sleep + (Math.random() * 2 - 1))),
        focus: Math.max(0, Math.min(100, prev.focus + (Math.random() * 4 - 2))),
        movement: Math.max(0, Math.min(100, prev.movement + (Math.random() * 2 - 1))),
        hydration: Math.max(0, Math.min(100, prev.hydration + (Math.random() * 2 - 1))),
        nutrition: prev.nutrition,
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, [useExternal]);

  return {
    pulseState,
    metrics,
    theme,
    insight,
    setMetrics, // Allow manual override for demo
  };
}
