// =========================================================
// ROTA LIVRE SUPABASE SERVICE FACADE ENTRYPOINT
// =========================================================
// This file aggregates and re-exports all modular sub-services.
// Maintaining 100% backward compatibility for imports throughout the project.

export {
  supabase,
  supabaseUrl,
  supabaseAnonKey,
  hasRealSupabaseConfigured,
  SEED_PROFILES,
  LOCAL_PROFILES_KEY,
  LOCAL_CURRENT_SESSION_KEY,
  LOCAL_PASSWORDS_KEY,
  getLocalProfiles,
  saveLocalProfiles,
  getLocalPasswords,
  saveLocalPassword
} from "./supabase/config";

export type { SupabaseProfile } from "./supabase/config";

export { supabaseAuthService } from "./supabase/authService";
export { supabaseProfileService } from "./supabase/profileService";
export { supabaseFleetService } from "./supabase/fleetService";
export { supabasePremiumService } from "./supabase/premiumService";
export { supabaseIncidentService, supabaseRealtimeService } from "./supabase/realtimeService";

export { SUPABASE_SQL_MIGRATION } from "./supabaseMigration";
