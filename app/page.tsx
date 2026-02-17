"use client";

import { useEffect, memo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDailyStore } from "@/stores/useDailyStore";
import { signOut } from "@/app/actions/auth";
import { HydrationWidget } from "@/components/HydrationWidget";

/**
 * Main app page. Loads today's daily data on mount (fetch or create), shows energy and metrics.
 */
export default function HomePage() {
  const router = useRouter();
  const { row, loading, syncing, error, dayReplay, load, update, setError } = useDailyStore();

  useEffect(() => {
    load();
  }, [load]);

  async function handleSignOut() {
    const { error: err } = await signOut();
    if (err) setError(err);
    else router.refresh();
    router.push("/login");
  }

  if (loading && !row) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <p className="text-gray-600">Loading today&apos;s data…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 max-w-2xl mx-auto">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-semibold">Pulse</h1>
        <div className="flex items-center gap-4">
          <Link href="/forecast" className="text-sm text-indigo-600 hover:underline">
            Forecast
          </Link>
          <Link href="/drift" className="text-sm text-indigo-600 hover:underline">
            Life Drift
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="text-sm text-indigo-600 hover:underline"
          >
            Sign out
          </button>
        </div>
      </header>

      {error && (
        <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-4" role="alert">
          {error.includes("Missing NEXT_PUBLIC_SUPABASE") ? (
            <>
              <p className="text-sm font-medium text-amber-800">Supabase not configured</p>
              <p className="text-sm text-amber-700 mt-1">
                Add your project URL and anon key to <code className="bg-amber-100 px-1 rounded">.env.local</code>:
              </p>
              <pre className="text-xs text-amber-800 mt-2 bg-amber-100/80 p-2 rounded overflow-x-auto">
{`NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key`}
              </pre>
              <p className="text-xs text-amber-700 mt-2">
                Get them from{" "}
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  supabase.com/dashboard
                </a>{" "}
                → your project → Settings → API. Then restart the dev server.
              </p>
            </>
          ) : (
            <p className="text-sm text-red-600">{error}</p>
          )}
        </div>
      )}

      {row && (
        <div className="space-y-6">
          <section className="p-4 rounded-lg border border-gray-200 bg-gray-50">
            <h2 className="text-sm font-medium text-gray-500 mb-1">Energy score</h2>
            <p className="text-3xl font-semibold">{row.energy_score}</p>
            {syncing && <p className="text-xs text-gray-400 mt-1">Syncing…</p>}
          </section>

          <HydrationWidget
            hydrationIntake={row.hydration_ml}
            hydrationGoal={2500}
            onLogDrink={() => update({ hydration_ml: row.hydration_ml + 250 })}
            disabled={syncing}
          />

          <section className="grid grid-cols-2 gap-4">
            <MetricCard
              label="Sleep (h)"
              value={row.sleep_hours}
              onUpdate={(v) => update({ sleep_hours: v })}
              syncing={syncing}
            />
            <MetricCard
              label="Sleep quality (1–5)"
              value={row.sleep_quality ?? 3}
              onUpdate={(v) => update({ sleep_quality: Math.min(5, Math.max(1, v)) })}
              syncing={syncing}
              min={1}
              max={5}
            />
            <MetricCard
              label="Activity (min)"
              value={row.activity_minutes}
              onUpdate={(v) => update({ activity_minutes: v })}
              syncing={syncing}
            />
            <MetricCard
              label="Focus (min)"
              value={row.focus_minutes}
              onUpdate={(v) => update({ focus_minutes: v })}
              syncing={syncing}
            />
            <MetricCard
              label="Calories"
              value={row.calories_logged}
              onUpdate={(v) => update({ calories_logged: v })}
              syncing={syncing}
            />
            <MetricCard
              label="Hydration (ml)"
              value={row.hydration_ml}
              onUpdate={(v) => update({ hydration_ml: v })}
              syncing={syncing}
            />
            <MetricCard
              label="Tasks done"
              value={row.tasks_completed}
              onUpdate={(v) => update({ tasks_completed: v })}
              syncing={syncing}
            />
          </section>

          {dayReplay && dayReplay.moments.length > 0 && (
            <>
              <DayReplaySection moments={dayReplay.moments} />
              <p className="text-sm">
                <Link href="/forecast" className="text-indigo-600 hover:underline">
                  View tomorrow&apos;s Energy Forecast →
                </Link>
              </p>
            </>
          )}
        </div>
      )}

      {!row && !loading && !error?.includes("Missing NEXT_PUBLIC_SUPABASE") && (
        <p className="text-gray-600">Unable to load today&apos;s data. Try signing out and back in.</p>
      )}
    </div>
  );
}

function MetricCard({
  label,
  value,
  onUpdate,
  syncing,
  min = 0,
  max,
}: {
  label: string;
  value: number;
  onUpdate: (v: number) => void;
  syncing: boolean;
  min?: number;
  max?: number;
}) {
  return (
    <div className="p-4 rounded-lg border border-gray-200">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type="number"
        min={min}
        max={max}
        step={label.includes("(h)") ? 0.5 : 1}
        value={value}
        onChange={(e) => onUpdate(Number(e.target.value) ?? min)}
        disabled={syncing}
        className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500"
      />
    </div>
  );
}

const DayReplaySection = memo(function DayReplaySection({
  moments,
}: {
  moments: { title: string; narrative: string; impact: number; timestamp: string }[];
}) {
  return (
    <section className="rounded-lg border border-gray-200 bg-gray-50/80 p-4">
      <h2 className="text-sm font-medium text-gray-500 mb-3">Day Replay</h2>
      <ul className="space-y-3">
        {moments.map((m, i) => (
          <li key={`${m.timestamp}-${i}`} className="border-l-2 border-indigo-200 pl-3">
            <span className="text-xs text-gray-400">{m.timestamp}</span>
            <h3 className="font-medium text-gray-800">{m.title}</h3>
            <p className="text-sm text-gray-600">{m.narrative}</p>
            {m.impact !== 0 && (
              <span
                className={
                  m.impact > 0 ? "text-emerald-600 text-xs" : "text-amber-600 text-xs"
                }
              >
                {m.impact > 0 ? "+" : ""}{m.impact} energy
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
});
