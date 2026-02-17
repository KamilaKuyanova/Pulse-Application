/**
 * A single narrative moment in the Day Replay.
 * Approximate timestamp is local time string "HH:mm".
 */
export interface DayReplayMoment {
  title: string;
  narrative: string;
  /** Positive or negative energy impact for this moment. */
  impact: number;
  /** Approximate time of day, e.g. "07:30". */
  timestamp: string;
}

/**
 * Full Day Replay: 4–6 ordered moments for one day.
 * Stored in daily_data.day_replay (jsonb).
 */
export interface DayReplay {
  date: string;
  generated_at: string;
  moments: DayReplayMoment[];
}
