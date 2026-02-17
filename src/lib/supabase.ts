import { createClient } from "@supabase/supabase-js";
import type { Database } from "../app/types/database";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.warn("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Auth and persistence will no-op.");
}

export const supabase = url && anonKey
  ? createClient<Database>(url, anonKey)
  : (null as unknown as ReturnType<typeof createClient<Database>>);
