"use server";

import { createClient } from "@/lib/supabase/server";
import type { DailyDataRow, DailyDataUpdate } from "@/lib/types/daily";
import { calculateEnergyScore } from "@/lib/energy";
import { generateDayReplay } from "@/lib/dayReplay/generateDayReplay";

const TABLE = "daily_data";

type ActionResult<T> = { data: T; demoMode?: boolean } | { error: string };

function todayISO(): string {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function isSupabaseConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

/** In-memory demo row so updates persist during the session when Supabase is not configured. */
let demoRow: DailyDataRow | null = null;

function getMockTodayRow(): DailyDataRow {
  const date = todayISO();
  const now = new Date().toISOString();
  return {
    id: "demo-id",
    user_id: "demo-user",
    date,
    sleep_hours: 0,
    sleep_quality: null,
    tasks_completed: 0,
    activity_minutes: 0,
    calories_logged: 0,
    hydration_ml: 0,
    focus_minutes: 0,
    energy_score: 0,
    created_at: now,
    updated_at: now,
  };
}

/**
 * Fetches today's daily_data row for the current user. Creates one if missing.
 * When Supabase is not configured, returns mock data (demo mode).
 */
export async function getTodayData(): Promise<ActionResult<DailyDataRow | null>> {
  try {
    if (!isSupabaseConfigured()) {
      if (!demoRow) demoRow = getMockTodayRow();
      const withReplay = { ...demoRow, day_replay: generateDayReplay(demoRow) };
      return { data: withReplay, demoMode: true };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError || !user) {
      return { error: "Not authenticated" };
    }

    const date = todayISO();
    const { data: row, error } = await supabase
      .from(TABLE)
      .select("*")
      .eq("user_id", user.id)
      .eq("date", date)
      .maybeSingle();

    if (error) {
      return { error: error.message };
    }

    if (row) {
      return { data: row as DailyDataRow };
    }

    const { data: inserted, error: insertError } = await supabase
      .from(TABLE)
      .insert({
        user_id: user.id,
        date,
        sleep_hours: 0,
        sleep_quality: null,
        tasks_completed: 0,
        activity_minutes: 0,
        calories_logged: 0,
        hydration_ml: 0,
        focus_minutes: 0,
        energy_score: 0,
      })
      .select()
      .single();

    if (insertError) {
      return { error: insertError.message };
    }
    return { data: inserted as DailyDataRow };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Unknown error" };
  }
}

/**
 * Updates the current user's today row with the given fields, then recalculates energy_score.
 * In demo mode, updates in-memory row and returns it.
 */
export async function updateDailyData(
  update: DailyDataUpdate
): Promise<ActionResult<DailyDataRow>> {
  try {
    if (!isSupabaseConfigured()) {
      if (!demoRow) demoRow = getMockTodayRow();
      const merged = {
        sleep_hours: update.sleep_hours ?? demoRow.sleep_hours,
        sleep_quality: update.sleep_quality ?? demoRow.sleep_quality,
        tasks_completed: update.tasks_completed ?? demoRow.tasks_completed,
        activity_minutes: update.activity_minutes ?? demoRow.activity_minutes,
        calories_logged: update.calories_logged ?? demoRow.calories_logged,
        hydration_ml: update.hydration_ml ?? demoRow.hydration_ml,
        focus_minutes: update.focus_minutes ?? demoRow.focus_minutes,
      };
      const energy_score = calculateEnergyScore({
        sleepHours: merged.sleep_hours,
        sleepQuality: merged.sleep_quality,
        activityMinutes: merged.activity_minutes,
        caloriesLogged: merged.calories_logged,
        hydrationMl: merged.hydration_ml,
        focusMinutes: merged.focus_minutes,
      });
      demoRow = {
        ...demoRow,
        ...merged,
        energy_score,
        updated_at: new Date().toISOString(),
        day_replay: generateDayReplay({ ...demoRow, ...merged, energy_score }),
      };
      return { data: demoRow, demoMode: true };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError || !user) {
      return { error: "Not authenticated" };
    }

    const date = todayISO();
    const { data: existing, error: fetchError } = await supabase
      .from(TABLE)
      .select("*")
      .eq("user_id", user.id)
      .eq("date", date)
      .maybeSingle();

    if (fetchError) {
      return { error: fetchError.message };
    }

    const row = (existing ?? {}) as DailyDataRow;
    const merged = {
      sleep_hours: update.sleep_hours ?? row.sleep_hours ?? 0,
      sleep_quality: update.sleep_quality ?? row.sleep_quality ?? null,
      tasks_completed: update.tasks_completed ?? row.tasks_completed ?? 0,
      activity_minutes: update.activity_minutes ?? row.activity_minutes ?? 0,
      calories_logged: update.calories_logged ?? row.calories_logged ?? 0,
      hydration_ml: update.hydration_ml ?? row.hydration_ml ?? 0,
      focus_minutes: update.focus_minutes ?? row.focus_minutes ?? 0,
    };

    const energy_score = calculateEnergyScore({
      sleepHours: merged.sleep_hours,
      sleepQuality: merged.sleep_quality,
      activityMinutes: merged.activity_minutes,
      caloriesLogged: merged.calories_logged,
      hydrationMl: merged.hydration_ml,
      focusMinutes: merged.focus_minutes,
    });
    const payload = { ...update, energy_score };

    if (existing) {
      const updatedRow = { ...existing, ...payload } as DailyDataRow;
      const day_replay = generateDayReplay(updatedRow);
      const { data: updated, error } = await supabase
        .from(TABLE)
        .update({ ...payload, day_replay })
        .eq("user_id", user.id)
        .eq("date", date)
        .select()
        .single();
      if (error) return { error: error.message };
      return { data: updated as DailyDataRow };
    }

    const insertedRow: DailyDataRow = {
      id: "",
      user_id: user.id,
      date,
      sleep_hours: merged.sleep_hours,
      sleep_quality: merged.sleep_quality,
      tasks_completed: merged.tasks_completed,
      activity_minutes: merged.activity_minutes,
      calories_logged: merged.calories_logged,
      hydration_ml: merged.hydration_ml,
      focus_minutes: merged.focus_minutes,
      energy_score,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const day_replay = generateDayReplay(insertedRow);
    const { data: inserted, error } = await supabase
      .from(TABLE)
      .insert({
        user_id: user.id,
        date,
        sleep_hours: 0,
        sleep_quality: null,
        tasks_completed: 0,
        activity_minutes: 0,
        calories_logged: 0,
        hydration_ml: 0,
        focus_minutes: 0,
        ...payload,
        day_replay,
      })
      .select()
      .single();
    if (error) return { error: error.message };
    return { data: inserted as DailyDataRow };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Unknown error" };
  }
}

/**
 * Fetches the last N days of daily_data for the current user (including today).
 * Ordered by date desc: first element is today. Used for Energy Forecast.
 */
export async function getRecentDailyData(
  days: number = 7
): Promise<ActionResult<DailyDataRow[]>> {
  try {
    if (!isSupabaseConfigured()) {
      if (!demoRow) demoRow = getMockTodayRow();
      const withReplay = { ...demoRow, day_replay: generateDayReplay(demoRow) };
      return { data: [withReplay], demoMode: true };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError || !user) {
      return { error: "Not authenticated" };
    }

    const today = todayISO();
    const { data: rows, error } = await supabase
      .from(TABLE)
      .select("*")
      .eq("user_id", user.id)
      .lte("date", today)
      .order("date", { ascending: false })
      .limit(days);

    if (error) return { error: error.message };
    const list = (rows ?? []) as DailyDataRow[];
    if (list.length === 0) {
      const todayResult = await getTodayData();
      if ("error" in todayResult) return todayResult;
      return { data: todayResult.data ? [todayResult.data] : [] };
    }
    return { data: list };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Unknown error" };
  }
}

/**
 * Recalculates energy_score for today's row from current metrics and saves it.
 */
export async function recalculateEnergy(): Promise<ActionResult<DailyDataRow>> {
  const result = await getTodayData();
  if ("error" in result) return result;
  const row = result.data;
  if (!row) return { error: "No daily row" };
  const energy_score = calculateEnergyScore({
    sleepHours: row.sleep_hours,
    sleepQuality: row.sleep_quality,
    activityMinutes: row.activity_minutes,
    caloriesLogged: row.calories_logged,
    hydrationMl: row.hydration_ml,
    focusMinutes: row.focus_minutes,
  });
  return updateDailyData({ energy_score });
}
