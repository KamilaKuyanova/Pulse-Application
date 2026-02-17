import { useState, useEffect, useCallback } from "react";
import { supabase } from "../../lib/supabase";
import type {
  DailyData,
  DailyMetrics,
  DailyTask,
  DailyActivity,
} from "../types/daily";
import { DEFAULT_METRICS } from "../types/daily";

function toDateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function parseDailyRow(row: {
  id: string;
  date: string;
  sleep: number;
  focus: number;
  movement: number;
  hydration: number;
  nutrition: number;
  mood: number | null;
  note: string | null;
  tasks: unknown;
  activities: unknown;
  updated_at: string;
}): DailyData {
  const tasks = Array.isArray(row.tasks)
    ? (row.tasks as DailyTask[])
    : [];
  const activities = Array.isArray(row.activities)
    ? (row.activities as DailyActivity[])
    : [];
  return {
    id: row.id,
    date: row.date,
    metrics: {
      sleep: row.sleep,
      focus: row.focus,
      movement: row.movement,
      hydration: row.hydration,
      nutrition: row.nutrition,
    },
    mood: row.mood,
    note: row.note,
    tasks,
    activities,
    updatedAt: row.updated_at,
  };
}

export function useDailyData(userId: string | undefined, date: Date) {
  const dateKey = toDateKey(date);
  const [daily, setDaily] = useState<DailyData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDaily = useCallback(async () => {
    if (!supabase || !userId) {
      setDaily(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("daily_data")
      .select("*")
      .eq("user_id", userId)
      .eq("date", dateKey)
      .maybeSingle();
    if (error) {
      console.error("fetchDaily", error);
      setDaily(null);
    } else if (data) {
      setDaily(parseDailyRow(data));
    } else {
      setDaily(null);
    }
    setLoading(false);
  }, [userId, dateKey]);

  useEffect(() => {
    fetchDaily();
  }, [fetchDaily]);

  const upsertMetrics = useCallback(
    async (metrics: Partial<DailyMetrics>) => {
      if (!supabase || !userId) return;
      const payload = {
        user_id: userId,
        date: dateKey,
        ...(daily?.metrics ?? DEFAULT_METRICS),
        ...metrics,
      };
      const { data, error } = await supabase
        .from("daily_data")
        .upsert(payload, { onConflict: "user_id,date" })
        .select()
        .single();
      if (error) {
        console.error("upsertMetrics", error);
        return;
      }
      setDaily(parseDailyRow(data));
    },
    [userId, dateKey, daily?.metrics]
  );

  const setMetrics = useCallback(
    (next: DailyMetrics | ((prev: DailyMetrics) => DailyMetrics)) => {
      setDaily((prev) => {
        const metrics =
          typeof next === "function"
            ? next(prev?.metrics ?? DEFAULT_METRICS)
            : next;
        const nextDaily: DailyData = prev
          ? { ...prev, metrics }
          : {
              id: "",
              date: dateKey,
              metrics,
              mood: null,
              note: null,
              tasks: [],
              activities: [],
              updatedAt: new Date().toISOString(),
            };
        if (supabase && userId) {
          supabase
            .from("daily_data")
            .upsert(
              {
                user_id: userId,
                date: dateKey,
                sleep: metrics.sleep,
                focus: metrics.focus,
                movement: metrics.movement,
                hydration: metrics.hydration,
                nutrition: metrics.nutrition,
                mood: prev?.mood ?? null,
                note: prev?.note ?? null,
                tasks: prev?.tasks ?? [],
                activities: prev?.activities ?? [],
              },
              { onConflict: "user_id,date" }
            )
            .select()
            .single()
            .then(({ data, error }) => {
              if (!error && data) setDaily(parseDailyRow(data));
            });
        }
        return nextDaily;
      });
    },
    [userId, dateKey]
  );

  const setNote = useCallback(
    async (note: string | null) => {
      if (!supabase || !userId) return;
      const payload = {
        user_id: userId,
        date: dateKey,
        note,
        sleep: daily?.metrics.sleep ?? DEFAULT_METRICS.sleep,
        focus: daily?.metrics.focus ?? DEFAULT_METRICS.focus,
        movement: daily?.metrics.movement ?? DEFAULT_METRICS.movement,
        hydration: daily?.metrics.hydration ?? DEFAULT_METRICS.hydration,
        nutrition: daily?.metrics.nutrition ?? DEFAULT_METRICS.nutrition,
        mood: daily?.mood ?? null,
        tasks: daily?.tasks ?? [],
        activities: daily?.activities ?? [],
      };
      const { data, error } = await supabase
        .from("daily_data")
        .upsert(payload, { onConflict: "user_id,date" })
        .select()
        .single();
      if (!error && data) setDaily(parseDailyRow(data));
    },
    [userId, dateKey, daily]
  );

  const setMood = useCallback(
    async (mood: number | null) => {
      if (!supabase || !userId) return;
      const payload = {
        user_id: userId,
        date: dateKey,
        mood,
        sleep: daily?.metrics.sleep ?? DEFAULT_METRICS.sleep,
        focus: daily?.metrics.focus ?? DEFAULT_METRICS.focus,
        movement: daily?.metrics.movement ?? DEFAULT_METRICS.movement,
        hydration: daily?.metrics.hydration ?? DEFAULT_METRICS.hydration,
        nutrition: daily?.metrics.nutrition ?? DEFAULT_METRICS.nutrition,
        note: daily?.note ?? null,
        tasks: daily?.tasks ?? [],
        activities: daily?.activities ?? [],
      };
      const { data, error } = await supabase
        .from("daily_data")
        .upsert(payload, { onConflict: "user_id,date" })
        .select()
        .single();
      if (!error && data) setDaily(parseDailyRow(data));
    },
    [userId, dateKey, daily]
  );

  const saveCheckIn = useCallback(
    async (energy: number, focus: number, mood: number, note: string) => {
      if (!supabase || !userId) return;
      const payload = {
        user_id: userId,
        date: dateKey,
        movement: Math.round(energy * 100),
        focus: Math.round(focus * 100),
        mood: Math.round(mood * 100),
        note: note || null,
        sleep: daily?.metrics.sleep ?? DEFAULT_METRICS.sleep,
        hydration: daily?.metrics.hydration ?? DEFAULT_METRICS.hydration,
        nutrition: daily?.metrics.nutrition ?? DEFAULT_METRICS.nutrition,
        tasks: daily?.tasks ?? [],
        activities: daily?.activities ?? [],
      };
      const { data, error } = await supabase
        .from("daily_data")
        .upsert(payload, { onConflict: "user_id,date" })
        .select()
        .single();
      if (!error && data) setDaily(parseDailyRow(data));
    },
    [userId, dateKey, daily]
  );

  const addActivity = useCallback(
    async (activity: Omit<DailyActivity, "id">) => {
      if (!supabase || !userId) return;
      const id = crypto.randomUUID();
      const activities = [...(daily?.activities ?? []), { ...activity, id }];
      const payload = {
        user_id: userId,
        date: dateKey,
        activities,
        sleep: daily?.metrics.sleep ?? DEFAULT_METRICS.sleep,
        focus: daily?.metrics.focus ?? DEFAULT_METRICS.focus,
        movement: daily?.metrics.movement ?? DEFAULT_METRICS.movement,
        hydration: daily?.metrics.hydration ?? DEFAULT_METRICS.hydration,
        nutrition: daily?.metrics.nutrition ?? DEFAULT_METRICS.nutrition,
        mood: daily?.mood ?? null,
        note: daily?.note ?? null,
        tasks: daily?.tasks ?? [],
      };
      const { data, error } = await supabase
        .from("daily_data")
        .upsert(payload, { onConflict: "user_id,date" })
        .select()
        .single();
      if (!error && data) setDaily(parseDailyRow(data));
    },
    [userId, dateKey, daily]
  );

  const metrics = daily?.metrics ?? DEFAULT_METRICS;
  const tasks = daily?.tasks ?? [];
  const activities = daily?.activities ?? [];

  return {
    daily,
    loading,
    metrics,
    setMetrics,
    tasks,
    activities,
    note: daily?.note ?? null,
    mood: daily?.mood ?? null,
    setNote,
    setMood,
    saveCheckIn,
    addActivity,
    refetch: fetchDaily,
  };
}
