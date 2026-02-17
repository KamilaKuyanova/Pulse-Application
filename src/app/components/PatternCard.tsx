import { motion, AnimatePresence } from "motion/react";
import { GlassCard } from "./GlassComponents";
import { X } from "lucide-react";
import type { EnergyPattern } from "../energy-intelligence/types";

export const PATTERN_DISMISSED_KEY = "pulse_pattern_dismissed";

export function getDismissedPatternIds(): string[] {
  try {
    const raw = localStorage.getItem(PATTERN_DISMISSED_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function dismissPatternId(id: string): void {
  try {
    const ids = getDismissedPatternIds();
    if (ids.includes(id)) return;
    localStorage.setItem(PATTERN_DISMISSED_KEY, JSON.stringify([...ids, id]));
  } catch {
    // ignore
  }
}

interface PatternCardProps {
  pattern: EnergyPattern;
  color: string;
  isDismissed: boolean;
  onDismiss: (id: string) => void;
}

export function PatternCard({ pattern, color, isDismissed, onDismiss }: PatternCardProps) {
  if (isDismissed) return null;

  const handleDismiss = () => {
    dismissPatternId(pattern.id);
    onDismiss(pattern.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: "hidden" }}
      transition={{ type: "spring", stiffness: 300, damping: 28 }}
      className="mb-3"
    >
      <GlassCard intensity="light" className="p-4 pr-12 relative overflow-hidden">
        <button
          type="button"
          onClick={handleDismiss}
          className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-white/30 transition-colors"
          aria-label="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="absolute left-0 top-0 bottom-0 w-0.5 rounded-full" style={{ background: color }} />
        <p className="text-sm font-light text-gray-700 leading-relaxed pl-2">
          {pattern.insightSentence}
        </p>
      </GlassCard>
    </motion.div>
  );
}

interface PatternCardsProps {
  patterns: EnergyPattern[];
  color: string;
  maxCards?: number;
  dismissedIds: string[];
  onDismiss: (id: string) => void;
}

export function PatternCards({ patterns, color, maxCards = 3, dismissedIds, onDismiss }: PatternCardsProps) {
  const visible = patterns.filter((p) => !dismissedIds.includes(p.id)).slice(0, maxCards);
  if (visible.length === 0) return null;

  return (
    <AnimatePresence mode="popLayout">
      {visible.map((pattern) => (
        <PatternCard
          key={pattern.id}
          pattern={pattern}
          color={color}
          isDismissed={dismissedIds.includes(pattern.id)}
          onDismiss={onDismiss}
        />
      ))}
    </AnimatePresence>
  );
}
