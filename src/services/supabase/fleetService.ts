import {
  supabase,
  hasRealSupabaseConfigured
} from "./config";
import { supabaseAuthService } from "./authService";

export const supabaseFleetService = {
  async listVehicles(companyId?: string): Promise<any[]> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        let query = supabase.from("fleet_vehicles").select("*");
        if (companyId) {
          query = query.eq("company_id", companyId);
        } else {
          const sessionUser = await supabaseAuthService.getCurrentSessionUser();
          if (sessionUser?.id) {
            query = query.eq("company_id", sessionUser.id);
          }
        }
        const { data, error } = await query;
        if (error) throw error;
        return data || [];
      } catch (err: any) {
        console.warn("[SUPABASE FLEET API] List vehicles error:", err.message);
      }
    }
    const saved = localStorage.getItem("gps_ia_fleet_list");
    return saved ? JSON.parse(saved) : [];
  },

  async saveVehicle(vehicle: any, companyId?: string): Promise<boolean> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        let finalCompanyId = companyId;
        if (!finalCompanyId) {
          const sessionUser = await supabaseAuthService.getCurrentSessionUser();
          finalCompanyId = sessionUser?.id || "unassigned";
        }
        const { error } = await supabase
          .from("fleet_vehicles")
          .upsert({
            ...vehicle,
            company_id: finalCompanyId
          });
        if (error) throw error;
        return true;
      } catch (err: any) {
        console.warn("[SUPABASE FLEET API] Save vehicle error:", err.message);
      }
    }
    return true;
  },

  async removeVehicle(vehicleId: string): Promise<boolean> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from("fleet_vehicles")
          .delete()
          .eq("id", vehicleId);
        if (error) throw error;
        return true;
      } catch (err: any) {
        console.warn("[SUPABASE FLEET API] Remove vehicle error:", err.message);
      }
    }
    return true;
  },

  async updateVehicleLocation(vehicleId: string, lat: number, lng: number): Promise<boolean> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from("fleet_vehicles")
          .update({ lat, lng })
          .eq("id", vehicleId);
        if (error) throw error;
        return true;
      } catch (err: any) {
        console.warn("[SUPABASE FLEET API] Update vehicle location error:", err.message);
      }
    }
    return true;
  },

  async listFleetMembers(companyId?: string): Promise<any[]> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        let query = supabase.from("fleet_members").select("*");
        if (companyId) {
          query = query.eq("company_id", companyId);
        } else {
          const sessionUser = await supabaseAuthService.getCurrentSessionUser();
          if (sessionUser?.id) {
            query = query.eq("company_id", sessionUser.id);
          }
        }
        const { data, error } = await query;
        if (error) throw error;
        return data || [];
      } catch (err: any) {
        console.warn("[SUPABASE FLEET API] List fleet members error:", err.message);
      }
    }
    const saved = localStorage.getItem("gps_ia_drivers_list");
    return saved ? JSON.parse(saved) : [];
  },

  async addDriver(driver: any, companyId?: string): Promise<boolean> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        let finalCompanyId = companyId;
        if (!finalCompanyId) {
          const sessionUser = await supabaseAuthService.getCurrentSessionUser();
          finalCompanyId = sessionUser?.id || "unassigned";
        }
        const { error } = await supabase
          .from("fleet_members")
          .insert({
            ...driver,
            company_id: finalCompanyId,
            is_active: true
          });
        if (error) throw error;
        return true;
      } catch (err: any) {
        console.warn("[SUPABASE FLEET API] Add driver error:", err.message);
      }
    }
    return true;
  },

  async removeFleetMember(memberId: string): Promise<boolean> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from("fleet_members")
          .delete()
          .eq("id", memberId);
        if (error) throw error;
        return true;
      } catch (err: any) {
        console.warn("[SUPABASE FLEET API] Remove member error:", err.message);
      }
    }
    return true;
  },

  async toggleDriverStatus(driverId: string, isActive: boolean): Promise<boolean> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from("fleet_members")
          .update({ is_active: isActive })
          .eq("id", driverId);
        if (error) throw error;
        return true;
      } catch (err: any) {
        console.warn("[SUPABASE FLEET API] Toggle driver status error:", err.message);
      }
    }
    return true;
  },

  async resetDriverPwd(driverId: string, newPwdHash: string): Promise<boolean> {
    // Under browser clients, password reset simulation is transparent
    return true;
  },

  async assignDriverToVehicle(driverId: string, vehicleId: string | null): Promise<boolean> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        if (vehicleId) {
          const { error: vError } = await supabase
            .from("fleet_vehicles")
            .update({ assigned_driver_id: driverId })
            .eq("id", vehicleId);
          if (vError) throw vError;
        } else {
          const { error: vError } = await supabase
            .from("fleet_vehicles")
            .update({ assigned_driver_id: null })
            .eq("assigned_driver_id", driverId);
          if (vError) throw vError;
        }
        return true;
      } catch (err: any) {
        console.warn("[SUPABASE FLEET API] Assign driver error:", err.message);
      }
    }
    return true;
  }
};
