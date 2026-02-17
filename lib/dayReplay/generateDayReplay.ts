import type { DayReplay, DayReplayMoment } from "@/types/dayReplay";
import type { DailyDataRow } from "@/lib/types/daily";

/** Thresholds and scoring used for deterministic narrative. */
const SLEEP_GOOD_H = 7;
const SLEEP_IDEAL_H = 8;
const SLEEP_OVER_H = 9.5;
const HYDRATION_GOOD_ML = 2000;
const HYDRATION_IDEAL_ML = 2500;
const ACTIVITY_GOOD_MIN = 30;
const ACTIVITY_IDEAL_MIN = 45;
const FOCUS_GOOD_MIN = 45;
const FOCUS_PEAK_MIN = 90;
const CALORIES_GOOD = 1500;
const CALORIES_IDEAL = 2000;

/**
 * Generates a Day Replay from daily_data: 4–6 ordered moments (Sleep, Energy, Focus, Hydration/Activity, Closing).
 * No AI; deterministic logic and thresholds.
 */
export function generateDayReplay(row: DailyDataRow): DayReplay {
  const date = row.date;
  const now = new Date().toISOString();
  const moments: DayReplayMoment[] = [];

  const {
    sleep_hours,
    sleep_quality,
    energy_score,
    activity_minutes,
    hydration_ml,
    focus_minutes,
    calories_logged,
    tasks_completed,
  } = row;

  // —— 1. Sleep Insight (morning ~07:00) ——
  const sleepImpact = sleepToImpact(sleep_hours, sleep_quality ?? 3);
  moments.push({
    title: "Sleep Insight",
    narrative: sleepNarrative(sleep_hours, sleep_quality),
    impact: sleepImpact,
    timestamp: "07:00",
  });

  // —— 2. Energy Shift (late morning ~10:30) ——
  const energyImpact = energyShiftImpact(energy_score, sleep_hours);
  moments.push({
    title: "Energy Shift",
    narrative: energyShiftNarrative(energy_score, sleep_hours),
    impact: energyImpact,
    timestamp: "10:30",
  });

  // —— 3. Focus Peak or Drop (~14:00) ——
  const focusImpact = focusToImpact(focus_minutes);
  moments.push({
    title: focus_minutes >= FOCUS_GOOD_MIN ? "Focus Peak" : "Focus Drop",
    narrative: focusNarrative(focus_minutes),
    impact: focusImpact,
    timestamp: "14:00",
  });

  // —— 4. Hydration or Activity Recovery (~12:00 / 16:00) ——
  const hydrationMoment = hydrationMomentIfMeaningful(hydration_ml, "12:00");
  if (hydrationMoment) moments.push(hydrationMoment);
  const activityMoment = activityMomentIfMeaningful(activity_minutes, "16:00");
  if (activityMoment) moments.push(activityMoment);
  if (!hydrationMoment && !activityMoment) {
    moments.push({
      title: "Recovery Check",
      narrative: recoveryNarrative(hydration_ml, activity_minutes),
      impact: recoveryImpact(hydration_ml, activity_minutes),
      timestamp: "13:00",
    });
  }

  // —— 5. Closing Reflection (~20:00) ——
  moments.push({
    title: "Closing Reflection",
    narrative: closingNarrative(energy_score, tasks_completed, calories_logged),
    impact: closingImpact(energy_score, tasks_completed),
    timestamp: "20:00",
  });

  return { date, generated_at: now, moments };
}

function sleepToImpact(hours: number, quality: number): number {
  if (hours >= SLEEP_IDEAL_H && hours <= SLEEP_OVER_H && quality >= 4) return 12;
  if (hours >= SLEEP_GOOD_H && quality >= 3) return 6;
  if (hours < 5 || quality <= 2) return -10;
  return -3;
}

function sleepNarrative(hours: number, quality: number | null): string {
  if (hours >= SLEEP_IDEAL_H && hours <= SLEEP_OVER_H) {
    const q = quality != null ? quality : 3;
    if (q >= 4) return `You slept ${hours.toFixed(1)} hours with strong quality. A solid foundation for the day.`;
    return `You slept ${hours.toFixed(1)} hours. Quality could have been higher.`;
  }
  if (hours >= SLEEP_GOOD_H)
    return `About ${hours.toFixed(1)} hours of sleep. Slightly short of ideal but workable.`;
  if (hours < 5)
    return `Only ${hours.toFixed(1)} hours of sleep. Today may feel harder; small wins matter.`;
  return `${hours.toFixed(1)} hours of sleep. A bit short; pacing will help.`;
}

function energyShiftImpact(score: number, sleepHours: number): number {
  if (score >= 70) return 8;
  if (score >= 50) return 2;
  if (score < 35 || sleepHours < 5) return -8;
  return -4;
}

function energyShiftNarrative(score: number, sleepHours: number): string {
  if (score >= 70) return "Energy is holding well. A good window for demanding tasks.";
  if (score >= 50) return "Energy is moderate. Steady pacing will keep you on track.";
  if (sleepHours < 5)
    return "Low sleep is weighing on energy. Light movement or a short break may help.";
  return "Energy is a bit low. Hydration and a small win can shift the trend.";
}

function focusToImpact(focusMin: number): number {
  if (focusMin >= FOCUS_PEAK_MIN) return 10;
  if (focusMin >= FOCUS_GOOD_MIN) return 5;
  if (focusMin < 15) return -6;
  return -2;
}

function focusNarrative(focusMin: number): string {
  if (focusMin >= FOCUS_PEAK_MIN)
    return `You logged ${focusMin} focused minutes. A clear peak of concentration.`;
  if (focusMin >= FOCUS_GOOD_MIN)
    return `${focusMin} minutes of focus. A steady block of deep work.`;
  if (focusMin < 15)
    return "Focus time was limited today. Tomorrow, one protected block can change that.";
  return "Some focus time in the books. Building the habit matters.";
}

function hydrationMomentIfMeaningful(
  ml: number,
  time: string
): DayReplayMoment | null {
  if (ml >= HYDRATION_IDEAL_ML)
    return {
      title: "Hydration",
      narrative: `You hit ${ml} ml. Hydration is supporting your energy.`,
      impact: 5,
      timestamp: time,
    };
  if (ml >= HYDRATION_GOOD_ML)
    return {
      title: "Hydration",
      narrative: `About ${ml} ml so far. On track; a bit more will help.`,
      impact: 2,
      timestamp: time,
    };
  if (ml < 800)
    return {
      title: "Hydration",
      narrative: `Only ${ml} ml logged. A glass of water could give a small boost.`,
      impact: -4,
      timestamp: time,
    };
  return null;
}

function activityMomentIfMeaningful(
  min: number,
  time: string
): DayReplayMoment | null {
  if (min >= ACTIVITY_IDEAL_MIN)
    return {
      title: "Activity Recovery",
      narrative: `${min} minutes of movement. Your body and energy are responding.`,
      impact: 8,
      timestamp: time,
    };
  if (min >= ACTIVITY_GOOD_MIN)
    return {
      title: "Activity",
      narrative: `${min} minutes of activity. A solid dose of movement.`,
      impact: 4,
      timestamp: time,
    };
  if (min < 10)
    return {
      title: "Activity",
      narrative: "Little movement so far. A short walk can shift the mood.",
      impact: -3,
      timestamp: time,
    };
  return null;
}

function recoveryNarrative(hydrationMl: number, activityMin: number): string {
  if (hydrationMl < 1000 && activityMin < 15)
    return "Hydration and movement are both low. One small step in either will help.";
  if (hydrationMl < 1000) return "Topping up hydration could give a quick lift.";
  if (activityMin < 15) return "A few minutes of movement could ease the slump.";
  return "Recovery factors are in a reasonable range. Keep a steady pace.";
}

function recoveryImpact(hydrationMl: number, activityMin: number): number {
  if (hydrationMl >= HYDRATION_GOOD_ML && activityMin >= ACTIVITY_GOOD_MIN)
    return 3;
  if (hydrationMl < 800 || activityMin < 10) return -5;
  return 0;
}

function closingImpact(energy: number, tasks: number): number {
  if (energy >= 60 && tasks >= 3) return 6;
  if (energy >= 40 && tasks >= 1) return 2;
  if (energy < 30) return -4;
  return 0;
}

function closingNarrative(
  energy: number,
  tasks: number,
  calories: number
): string {
  const parts: string[] = [];
  if (energy >= 60) parts.push("You closed the day with solid energy.");
  else if (energy >= 40) parts.push("Energy held through the day.");
  else parts.push("It was a tougher day; rest will reset.");

  if (tasks >= 3) parts.push(`You completed ${tasks} tasks.`);
  else if (tasks >= 1) parts.push(`You completed ${tasks} task${tasks === 1 ? "" : "s"}.`);

  if (calories >= CALORIES_IDEAL) parts.push("Nutrition was well covered.");
  else if (calories >= CALORIES_GOOD) parts.push("Nutrition was adequate.");

  return parts.length > 0 ? parts.join(" ") : "Tomorrow is a new day to tune the balance.";
}
