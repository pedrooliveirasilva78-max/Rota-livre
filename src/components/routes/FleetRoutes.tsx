import React from "react";
import { Map as MapIcon } from "lucide-react";
import FleetTab from "../FleetTab";

interface FleetRoutesProps {
  isVisible: boolean;
  onBackToMap: () => void;
  fleetList: any[];
  driversList: any[];
  activeFleetId: string | null;
  activeRoute: any;
  vehicleLimit: number;
  activityLogs: any[];
  setActiveFleetId: (id: string | null) => void;
  onAddFleetVehicle: (v: any) => void;
  onRemoveFleetVehicle: (id: string) => void;
  onAddDriver: (name: string, username: string, pwd: string, phone?: string, cnh?: string) => void;
  onRemoveDriver: (id: string) => void;
  onToggleDriverStatus: (id: string) => void;
  onResetDriverPwd: (id: string, newPwd: string) => void;
  onAssignDriverToVehicle: (dId: string, vId: string | null) => void;
  onUpgradePlan: (planId: any) => void;
  clearAllFleetLogs: () => void;
  setOrigin: (coord: any) => void;
}

export function FleetRoutes({
  isVisible,
  onBackToMap,
  fleetList,
  driversList,
  activeFleetId,
  activeRoute,
  vehicleLimit,
  activityLogs,
  setActiveFleetId,
  onAddFleetVehicle,
  onRemoveFleetVehicle,
  onAddDriver,
  onRemoveDriver,
  onToggleDriverStatus,
  onResetDriverPwd,
  onAssignDriverToVehicle,
  onUpgradePlan,
  clearAllFleetLogs,
  setOrigin,
}: FleetRoutesProps) {
  if (!isVisible) return null;

  return (
    <div className="flex-1 p-6 overflow-hidden">
      <div className="max-w-4xl mx-auto h-full flex flex-col">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 bg-slate-900/40 p-5 rounded-2xl border border-slate-800/40">
          <div>
            <h1 className="font-display font-black text-2xl tracking-tight text-white mb-1 uppercase">
              🏢 Central de Gestão de Frota
            </h1>
            <p className="text-slate-400 text-xs text-left font-medium">Cadastre subcondutores corporativos e vincule telemetrias</p>
          </div>
          <button
            onClick={onBackToMap}
            className="self-start sm:self-auto flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white border border-purple-400/50 transition-all font-bold px-4 py-2.5 rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer"
          >
            <MapIcon className="w-4 h-4" /> Voltar ao Mapa
          </button>
        </div>

        <FleetTab
          fleetList={fleetList}
          driversList={driversList}
          activeFleetId={activeFleetId}
          selectedPlan={activeRoute ? "frota-10" : "frota-10"}
          vehicleLimit={vehicleLimit}
          activityLogs={activityLogs}
          isUnlockedPremium={true}
          onSetActiveFleet={setActiveFleetId}
          onAddFleetVehicle={onAddFleetVehicle}
          onRemoveFleetVehicle={onRemoveFleetVehicle}
          onUnlockPremium={() => {}}
          onBackToMap={onBackToMap}
          onAddDriver={onAddDriver}
          onRemoveDriver={onRemoveDriver}
          onToggleDriverStatus={onToggleDriverStatus}
          onResetDriverPwd={onResetDriverPwd}
          onAssignDriverToVehicle={onAssignDriverToVehicle}
          onUpgradePlan={onUpgradePlan}
          onClearAllFleetLogs={clearAllFleetLogs}
          onLocateVehicle={(lat, lng) => {
            setOrigin({ lat, lng });
            onBackToMap();
          }}
        />
      </div>
    </div>
  );
}
