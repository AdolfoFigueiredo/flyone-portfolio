import "server-only";

import { createClient } from "@supabase/supabase-js";

/** Cliente com a chave secreta. Usar apenas em Server Actions / Server Components depois de validar permissões. */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );
}
