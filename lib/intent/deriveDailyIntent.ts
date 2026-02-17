/**
 * Lightweight intent signal: inferred, not goal-setting.
 * Shown once per day as ambient text in Life Drift.
 */
export type DailyIntentKind = "exploratory" | "execution-focused" | "restorative";

export interface DailyIntent {
  kind: DailyIntentKind;
  sentence: string;
}

/**
 * Derives daily intent from focus timing (total), app open count, and time of day.
 * No tasks or reminders; inference only.
 */
export function deriveDailyIntent(
  input: {
    focusMinutes: number;
    activityMinutes: number;
    appOpenCount: number;
    hour: number;
  }
): DailyIntent {
  const { focusMinutes, activityMinutes, appOpenCount, hour } = input;

  const isMorning = hour < 12;
  const isAfternoon = hour >= 12 && hour < 17;
  const isEvening = hour >= 17;

  const highFocus = focusMinutes >= 45;
  const lowFocus = focusMinutes < 20;
  const lowActivity = activityMinutes < 20;
  const fewOpens = appOpenCount <= 2;

  if (isEvening && lowActivity && lowFocus) {
    return {
      kind: "restorative",
      sentence: "Today feels restorative",
    };
  }

  if (isAfternoon && highFocus) {
    return {
      kind: "execution-focused",
      sentence: "Today feels execution-focused",
    };
  }

  if (isMorning && lowFocus && fewOpens) {
    return {
      kind: "exploratory",
      sentence: "Today feels exploratory",
    };
  }

  if (highFocus) {
    return {
      kind: "execution-focused",
      sentence: "Today feels execution-focused",
    };
  }

  if (isEvening) {
    return {
      kind: "restorative",
      sentence: "Today feels restorative",
    };
  }

  return {
    kind: "exploratory",
    sentence: "Today feels exploratory",
  };
}
