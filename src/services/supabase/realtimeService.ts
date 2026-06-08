import {
  supabase,
  hasRealSupabaseConfigured
} from "./config";

export const supabaseIncidentService = {
  async listIncidents(): Promise<any[]> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from("incidents")
          .select("*")
          .order("created_at", { ascending: false });
        if (error) throw error;
        return data || [];
      } catch (err: any) {
        console.warn("[SUPABASE COMMUNITY API] List incidents error:", err.message);
      }
    }
    const saved = localStorage.getItem("gps_ia_incidents_v2");
    return saved ? JSON.parse(saved) : [];
  },

  async reportIncident(incident: any): Promise<boolean> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase
          .from("incidents")
          .insert({
            lat: incident.lat,
            lng: incident.lng,
            category: incident.category,
            title: incident.title,
            description: incident.description,
            is_truck_complaint: incident.isTruckComplaint || false,
            reporter: incident.reporter || "Condutor Rota Livre",
            reporter_level: incident.reporterLevel || "Bronze"
          });
        if (error) throw error;
        return true;
      } catch (err: any) {
        console.warn("[SUPABASE COMMUNITY API] Save incident error:", err.message);
      }
    }
    return true;
  },

  async voteIncident(incidentId: string, delta: number): Promise<boolean> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { data: item } = await supabase
          .from("incidents")
          .select("votes")
          .eq("id", incidentId)
          .single();
        
        const currentVotes = item ? (item.votes || 0) + delta : delta;
        const { error } = await supabase
          .from("incidents")
          .update({ votes: currentVotes })
          .eq("id", incidentId);
        
        if (error) throw error;
        return true;
      } catch (err: any) {
        console.warn("[SUPABASE COMMUNITY API] Vote error:", err.message);
      }
    }
    return true;
  },

  async downvoteIncident(incidentId: string): Promise<boolean> {
    if (hasRealSupabaseConfigured && supabase) {
      try {
        const { data: item } = await supabase
          .from("incidents")
          .select("downvotes")
          .eq("id", incidentId)
          .single();
        
        const currentDownvotes = item ? (item.downvotes || 0) + 1 : 1;
        const { error } = await supabase
          .from("incidents")
          .update({ downvotes: currentDownvotes })
          .eq("id", incidentId);
        
        if (error) throw error;
        return true;
      } catch (err: any) {
        console.warn("[SUPABASE COMMUNITY API] Spam report error:", err.message);
      }
    }
    return true;
  }
};

/**
 * High performance WebSockets subscription manager for real-time fleet synchronization
 */
export const supabaseRealtimeService = {
  subscribeToFleetLocations(companyId: string, onUpdate: (payload: any) => void) {
    if (hasRealSupabaseConfigured && supabase) {
      console.log(`[SUPABASE REALTIME] Subscribing to company ${companyId} fleet channel...`);
      return supabase
        .channel(`fleet:${companyId}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "fleet_vehicles",
            filter: `company_id=eq.${companyId}`
          },
          (payload) => {
            onUpdate(payload.new);
          }
        )
        .subscribe();
    }
    return {
      unsubscribe: () => {
        console.log("[SUPABASE REALTIME] Unsubscribed from local mock channel.");
      }
    };
  },

  subscribeToIncidents(onUpdate: (payload: any) => void) {
    if (hasRealSupabaseConfigured && supabase) {
      return supabase
        .channel("public-incidents")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "incidents"
          },
          (payload) => {
            onUpdate(payload);
          }
        )
        .subscribe();
    }
    return {
      unsubscribe: () => {}
    };
  }
};
