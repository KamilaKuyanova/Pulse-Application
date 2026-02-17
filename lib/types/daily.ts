import type { DayReplay } from "@/types/dayReplay";

/**
 * Daily data row used by the Next.js flow (spec columns).
 * Synced with Supabase daily_data table.
 */
export interface DailyDataRow {
  id: string;
  user_id: string;
  date: string;
  sleep_hours: number;
  sleep_quality: number | null;
  tasks_completed: number;
  activity_minutes: number;
  calories_logged: number;
  hydration_ml: number;
  focus_minutes: number;
  energy_score: number;
  day_replay?: DayReplay | null;
  created_at: string;
  updated_at: string;
}

/**
 * Partial update payload for daily_data (only provided fields are updated).
 */
export type DailyDataUpdate = Partial<
  Omit<DailyDataRow, "id" | "user_id" | "date" | "created_at" | "updated_at">
>;
