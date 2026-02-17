import type { ActionType } from "./types";
import type { PulseState } from "../hooks/usePulseEngine";

/**
 * Calm, interpretive phrase templates for action → state patterns.
 * One sentence per insight; non-judgmental and optional in tone.
 */
const PHRASES: Record<ActionType, Partial<Record<PulseState, string[]>>> = {
  movement: {
    flowing: ["Movement often precedes a more flowing state.", "Your body tends to find its rhythm after activity."],
    restorative: ["Activity is sometimes followed by a restorative phase.", "Movement can gently lead into recovery."],
    sharp: ["Some days, movement sets the stage for clarity."],
    low_energy: [],
    overloaded: [],
  },
  hydration: {
    sharp: ["Hydration tends to support clarity later in the day.", "Water and clarity often go together for you."],
    flowing: ["Staying hydrated often aligns with a smoother rhythm.", "Your system tends to respond well to consistent hydration."],
    restorative: [],
    low_energy: [],
    overloaded: [],
  },
  focus: {
    sharp: ["Deep focus often coincides with your sharpest hours.", "When you focus, clarity tends to follow."],
    overloaded: ["Long focus blocks can sometimes lead to overload.", "Intensity now may show up as fatigue later."],
    flowing: ["Focused work can feed into a flowing state."],
    restorative: [],
    low_energy: [],
  },
  rest: {
    restorative: ["Rest often leads into a more restorative state.", "Pausing tends to support recovery."],
    flowing: ["Short breaks can help restore a flowing rhythm.", "Rest sometimes clears the way for balance."],
    low_energy: ["Rest and low energy often appear together in your pattern."],
    sharp: [],
    overloaded: [],
  },
  sleep_prep: {
    restorative: ["Wind-down tends to support restorative sleep.", "Evening routines often align with better recovery."],
    flowing: ["Good sleep prep often shows up as flow the next day.", "How you wind down can echo into tomorrow."],
    low_energy: ["Late nights sometimes show up as low energy later."],
    sharp: [],
    overloaded: [],
  },
};

export function getInsightPhrases(action: ActionType, outcomeState: PulseState): string[] {
  const byState = PHRASES[action];
  const list = byState?.[outcomeState];
  if (list && list.length > 0) return list;
  // Fallback: generic
  const generic: Record<ActionType, string> = {
    movement: "Movement and energy often connect in your pattern.",
    hydration: "Hydration appears in your energy pattern.",
    focus: "Focus and energy tend to relate over time.",
    rest: "Rest shows up in your energy rhythm.",
    sleep_prep: "Sleep preparation is part of your energy picture.",
  };
  return [generic[action]];
}

export function pickInsightSentence(action: ActionType, outcomeState: PulseState, seed: number): string {
  const options = getInsightPhrases(action, outcomeState);
  const idx = Math.floor(Math.abs(seed) % options.length);
  return options[idx];
}
