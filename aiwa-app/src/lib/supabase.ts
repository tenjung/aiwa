import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const supabaseDbSchema = process.env.EXPO_PUBLIC_SUPABASE_DB_SCHEMA ?? "aiwa";

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("Missing Supabase env vars: EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY");
}

export const supabase = createClient(supabaseUrl ?? "", supabaseAnonKey ?? "", {
  db: {
    schema: supabaseDbSchema,
  },
});
