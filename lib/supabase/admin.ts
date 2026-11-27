import { createClient } from "@supabase/supabase-js";

// Service Role client: bypasses RLS. SERVER ONLY - used for admin tasks
// such as looking up students by login_code and creating auth users during
// guardian signup. Never import this from client components.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
