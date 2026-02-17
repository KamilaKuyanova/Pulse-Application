/** 0–100 scale for daily metrics */
export interface DailyMetrics {
  sleep: number;
  focus: number;
  movement: number;
  hydration: number;
  nutrition: number;
}

export interface DailyTask {
  id: string;
  title: string;
  completed: boolean;
}

export type ActivityType = "focus" | "rest" | "movement" | "hydration" | "sleep_prep";

export interface DailyActivity {
  id: string;
  type: ActivityType;
  label: string;
  timeProgress: number;
  energyLevel: number;
}

export interface DailyData {
  id: string;
  date: string;
  metrics: DailyMetrics;
  mood: number | null;
  note: string | null;
  tasks: DailyTask[];
  activities: DailyActivity[];
  updatedAt: string;
}

export const DEFAULT_METRICS: DailyMetrics = {
  sleep: 50,
  focus: 50,
  movement: 50,
  hydration: 50,
  nutrition: 50,
};
