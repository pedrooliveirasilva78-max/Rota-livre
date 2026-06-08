import React from "react";
import FleetStatistics from "./FleetStatistics";
import FleetTracking from "./FleetTracking";
import { FleetVehicle, FleetDriver } from "../../types";

interface FleetDashboardProps {
  fleetList: FleetVehicle[];
  driversList: FleetDriver[];
  vehicleLimit: number;
  onLocateVehicle?: (lat: number, lng: number) => void;
}

export default function FleetDashboard({
  fleetList,
  driversList,
  vehicleLimit,
  onLocateVehicle
}: FleetDashboardProps) {
  const totalVehiclesCount = fleetList.length;
  const activeVehiclesCount = fleetList.filter((v) => v.status === "Em Rota").length;
  const inMaintenanceCount = fleetList.filter((v) => v.status === "Manutenção").length;
  const totalDriversCount = driversList.length;

  return (
    <div className="space-y-6 text-left">
      <FleetStatistics
        totalVehiclesCount={totalVehiclesCount}
        vehicleLimit={vehicleLimit}
        activeVehiclesCount={activeVehiclesCount}
        inMaintenanceCount={inMaintenanceCount}
        totalDriversCount={totalDriversCount}
      />
      
      <FleetTracking
        fleetList={fleetList}
        driversList={driversList}
        onLocateVehicle={onLocateVehicle}
      />
    </div>
  );
}
