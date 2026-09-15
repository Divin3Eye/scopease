import type { SupabaseClient } from "@supabase/supabase-js";
import { PROJECT_SELECT, type Project } from "@/lib/types";

type ProjectDb = SupabaseClient;

export async function findOwnedProject<T = Project>(db: ProjectDb, projectId: string, ownerId: string, select = PROJECT_SELECT) {
  const result = await db.from("projects").select(select).eq("id", projectId).eq("owner_id", ownerId).maybeSingle();
  return result as typeof result & { data: T | null };
}

export async function findApprovedClientProject<T = Project>(db: ProjectDb, projectId: string, clientEmail: string, select = PROJECT_SELECT) {
  const result = await db
    .from("projects")
    .select(select)
    .eq("id", projectId)
    .eq("client_email", clientEmail)
    .not("scope_approved_at", "is", null)
    .maybeSingle();
  return result as typeof result & { data: T | null };
}
