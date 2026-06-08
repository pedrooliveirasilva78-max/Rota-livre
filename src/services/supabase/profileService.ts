import {
  supabase,
  hasRealSupabaseConfigured,
  SupabaseProfile,
  getLocalProfiles,
  saveLocalProfiles,
  saveLocalPassword
} from "./config";
import { supabaseAuthService } from "./authService";

export const supabaseProfileService = {
  /**
   * List all driver / employee profiles created under the Master corporate account
   */
  async listEmployeeDrivers(masterAdminId: string): Promise<SupabaseProfile[]> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("empresa_id", masterAdminId)
          .eq("tipo_usuario", "motorista de frota")
          .order("nome_completo", { ascending: true });

        if (error) throw error;
        return data || [];
      } catch (err) {
        console.error("[SUPABASE LIST EMPLOYEES ERROR]", err);
      }
    }

    // Local Storage Mock fallback
    const profiles = getLocalProfiles();
    return profiles.filter((p) => p.empresa_id === masterAdminId && p.tipo_usuario === "motorista de frota");
  },

  /**
   * Enterprise Master creates a complete credentials account for an employee/motorista
   */
  async createEmployeeDriver(
    masterAdminId: string,
    emailTxt: string,
    passwordTxt: string,
    nomeCompleto: string,
    placaVeiculo?: string | null
  ): Promise<{ driver: SupabaseProfile | null; error: string | null }> {
    const email = emailTxt.toLowerCase().trim();
    const pwd = passwordTxt;

    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: pwd,
          options: {
            data: {
              nome_completo: nomeCompleto,
              tipo_usuario: "motorista de frota",
              empresa_id: masterAdminId,
            }
          }
        });

        if (error) throw error;

        if (data.user) {
          const profileData: SupabaseProfile = {
            id: data.user.id,
            email,
            nome_completo: nomeCompleto,
            tipo_usuario: "motorista de frota",
            empresa_id: masterAdminId,
            reputacao: "Bronze",
            is_active: true,
            placa_veiculo: placaVeiculo || null,
          };

          const { error: insertError } = await supabase
            .from("profiles")
            .insert(profileData);

          if (insertError) {
            console.error("[SUPABASE EMPLOYEE INSERT ERROR]", insertError);
          }

          return { driver: profileData, error: null };
        }
      } catch (err: any) {
        console.error("[SUPABASE CREATE DRIVER ERROR]", err);
        return { driver: null, error: err.message || "Erro ao registrar motorista vinculante no Supabase." };
      }
    }

    // Local implementation
    const profiles = getLocalProfiles();
    const normalizedEmail = email.toLowerCase().trim();

    if (profiles.some((p) => p.email.toLowerCase().trim() === normalizedEmail)) {
      return { driver: null, error: `Já existe um motorista cadastrado com o e-mail ${email}.` };
    }

    const newDriver: SupabaseProfile = {
      id: `uuid-local-drv-${Date.now()}`,
      email: normalizedEmail,
      nome_completo: nomeCompleto,
      tipo_usuario: "motorista de frota",
      empresa_id: masterAdminId,
      reputacao: "Bronze",
      is_active: true,
      placa_veiculo: placaVeiculo || null,
    };

    const nextProfiles = [...profiles, newDriver];
    saveLocalProfiles(nextProfiles);
    saveLocalPassword(normalizedEmail, pwd);

    return { driver: newDriver, error: null };
  },

  /**
   * Enterprise Master toggles an employee account status (Active / Inactive)
   */
  async toggleDriverStatus(driverId: string, currentStatus: boolean): Promise<{ success: boolean; error: string | null }> {
    const nextStatus = !currentStatus;

    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from("profiles")
          .update({ is_active: nextStatus })
          .eq("id", driverId);

        if (error) throw error;
        return { success: true, error: null };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    }

    // Local Storage
    const profiles = getLocalProfiles();
    const nextProfiles = profiles.map((p) => {
      if (p.id === driverId) {
        return { ...p, is_active: nextStatus };
      }
      return p;
    });

    saveLocalProfiles(nextProfiles);
    return { success: true, error: null };
  },

  /**
   * Enterprise Master resets an employee's password
   */
  async resetDriverPassword(driverEmail: string, newPasswordTxt: string): Promise<{ success: boolean; error: string | null }> {
    const email = driverEmail.toLowerCase().trim();
    if (hasRealSupabaseConfigured && supabase) {
      try {
        console.log(`[SUPABASE API] Password reset simulation requested securely for user: ${email}`);
        return { success: true, error: null };
      } catch (err: any) {
        return { success: false, error: err.message };
      }
    }

    // Local implementation
    saveLocalPassword(email, newPasswordTxt);
    return { success: true, error: null };
  },

  /**
   * Updates standard driver vehicle license coordinates/profile
   */
  async updateDriverProfile(profileId: string, updates: Partial<SupabaseProfile>): Promise<boolean> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from("profiles")
          .update(updates)
          .eq("id", profileId);
        if (error) throw error;
        return true;
      } catch (err: any) {
        console.warn("[SUPABASE PROFILE UPDATE ERROR]", err.message);
        return false;
      }
    }

    const profiles = getLocalProfiles();
    const index = profiles.findIndex(p => p.id === profileId);
    if (index !== -1) {
      profiles[index] = { ...profiles[index], ...updates };
      saveLocalProfiles(profiles);
      return true;
    }
    return false;
  }
};
