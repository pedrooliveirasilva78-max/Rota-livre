import { useState, useEffect } from "react";
import { FleetVehicle } from "../types";

export function useFleetTracking(
  fleetList: FleetVehicle[],
  setSelectedVehicle: (vehicle: string) => void
) {
  const [activeFleetId, setActiveFleetId] = useState<string | null>(() => {
    return localStorage.getItem("gps_ia_active_fleet_id") || null;
  });

  useEffect(() => {
    if (activeFleetId) {
      localStorage.setItem("gps_ia_active_fleet_id", activeFleetId);
    } else {
      localStorage.removeItem("gps_ia_active_fleet_id");
    }
  }, [activeFleetId]);

  // Sync active vehicle context
  useEffect(() => {
    if (activeFleetId) {
      const activeVehicleObj = fleetList.find((f) => f.id === activeFleetId);
      if (activeVehicleObj) {
        setSelectedVehicle(activeVehicleObj.tipo);
      }
    }
  }, [activeFleetId, fleetList, setSelectedVehicle]);

  const getActiveFleetSpecs = () => {
    if (!activeFleetId) return null;
    return fleetList.find((f) => f.id === activeFleetId) || null;
  };

  return {
    activeFleetId,
    setActiveFleetId,
    getActiveFleetSpecs,
  };
}
