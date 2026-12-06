import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const envUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || "";
const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || "";

export const isSupabaseConfigured = Boolean(
  envUrl &&
    envKey &&
    envUrl.startsWith("https://") &&
    !envUrl.includes("YOUR_PROJECT_ID"),
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(envUrl, envKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export const SUPABASE_TABLE = "site_content";
export const SUPABASE_ROW_ID = "main";
export const SUPABASE_BUCKET = "vinetka-media";
