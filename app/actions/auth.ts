"use server";

import { createClient } from "@/lib/supabase/server";

export async function signOut(): Promise<{ error?: string }> {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
    return {};
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Unknown error" };
  }
}
