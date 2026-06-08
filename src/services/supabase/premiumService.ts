import {
  supabase,
  hasRealSupabaseConfigured,
  SupabaseProfile
} from "./config";
import { supabaseAuthService } from "./authService";

export const supabasePremiumService = {
  /**
   * Verify if current profile has premium capabilities active
   */
  async isUserPremium(profileId?: string): Promise<boolean> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        let targetId = profileId;
        if (!targetId) {
          const u = await supabaseAuthService.getCurrentSessionUser();
          targetId = u?.id;
        }
        if (!targetId) return false;

        const { data, error } = await supabase
          .from("profiles")
          .select("tipo_usuario")
          .eq("id", targetId)
          .single();

        if (error) throw error;
        return data?.tipo_usuario === "premium" || data?.tipo_usuario === "administrador de frota";
      } catch (err) {
        console.warn("[SUPABASE PREMIUM SERVICE] Error checking status:", err);
      }
    }

    // Local mode check
    const u = await supabaseAuthService.getCurrentSessionUser();
    if (!u) return false;
    return u.tipo_usuario === "premium" || u.tipo_usuario === "administrador de frota";
  },

  /**
   * Upgrade user to Pro premium subscription on payment validation
   */
  async upgradeToPremium(profileId: string): Promise<boolean> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from("profiles")
          .update({ tipo_usuario: "premium" })
          .eq("id", profileId);

        if (error) throw error;
        return true;
      } catch (err: any) {
        console.error("[SUPABASE PREMIUM SERVICE] Error upgrading profile:", err.message);
        return false;
      }
    }

    // Update locally
    const savedSession = localStorage.getItem("rota_livre_supabase_session");
    if (savedSession) {
      const u = JSON.parse(savedSession) as SupabaseProfile;
      if (u.id === profileId) {
        u.tipo_usuario = "premium";
        localStorage.setItem("rota_livre_supabase_session", JSON.stringify(u));
      }
    }

    const savedProfiles = localStorage.getItem("rota_livre_supabase_profiles");
    if (savedProfiles) {
      const ps = JSON.parse(savedProfiles) as SupabaseProfile[];
      const idx = ps.findIndex(p => p.id === profileId);
      if (idx !== -1) {
        ps[idx].tipo_usuario = "premium";
        localStorage.setItem("rota_livre_supabase_profiles", JSON.stringify(ps));
      }
    }
    return true;
  }
};
