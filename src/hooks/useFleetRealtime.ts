import React, { useEffect } from "react";
import { FleetVehicle } from "../types";
import { supabaseFleetService, hasRealSupabaseConfigured } from "../services/supabase";

export function useFleetRealtime(
  setFleetList: React.Dispatch<React.SetStateAction<FleetVehicle[]>>
) {
  useEffect(() => {
    const interval = setInterval(() => {
      setFleetList((prevList) => {
        let changed = false;
        const newList = prevList.map((veh) => {
          if (veh.status === "Em Rota" && veh.lat !== undefined && veh.lng !== undefined) {
            changed = true;
            // Introduce realistic micro-movements
            const angle = Date.now() / 20000;
            const latOffset = Math.sin(angle) * 0.0003;
            const lngOffset = Math.cos(angle) * 0.00035;
            
            // Speed fluctuations (between 45 and 95 km/h)
            const speedDelta = Math.floor(Math.random() * 5) - 2;
            const nextSpeed = Math.min(95, Math.max(45, (veh.velocidade || 70) + speedDelta));
            
            return {
              ...veh,
              lat: Number((veh.lat + latOffset).toFixed(6)),
              lng: Number((veh.lng + lngOffset).toFixed(6)),
              velocidade: nextSpeed,
            };
          }
          return veh;
        });

        // Sync to Supabase in background
        if (changed && hasRealSupabaseConfigured) {
          const activeOnly = newList.filter((v) => v.status === "Em Rota");
          activeOnly.forEach((veh) => {
            supabaseFleetService.updateVehicleLocation(veh.id, veh.lat || -23.55, veh.lng || -46.63);
          });
        }

        return changed ? newList : prevList;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [setFleetList]);
}
