import { useState, useEffect } from "react";
import { FleetVehicle, FleetDriver, FleetActivityLog } from "../types";
import { supabaseFleetService, hasRealSupabaseConfigured } from "../services/supabase";

import { useFleetVehicles } from "./useFleetVehicles";
import { useFleetTracking } from "./useFleetTracking";
import { useFleetRealtime } from "./useFleetRealtime";
import { useFleetInvites } from "./useFleetInvites";
import { useFleetAnalytics, ENTERPRISE_PLANS } from "./useFleetAnalytics";
export { ENTERPRISE_PLANS };

const DEFAULT_FLEET: FleetVehicle[] = [
  {
    id: "f-1",
    nome: "Constellation 24.280",
    placa: "PRO-2428",
    tipo: "Caminhão",
    pesoMax: 16,
    cargoType: "Normal",
    ano: "2023",
    altura: 3.8,
    comprimento: 10.0,
    tipoCaminhao: "Truque",
    lat: -23.555,
    lng: -46.643,
    status: "Em Rota",
    velocidade: 62,
    assignedDriverId: "drv-1"
  },
  {
    id: "f-2",
    nome: "Volvo FH 540 Globetrotter",
    placa: "ROX-5454",
    tipo: "Carreta",
    pesoMax: 42,
    cargoType: "Químico Inflamável",
    ano: "2024",
    altura: 4.3,
    comprimento: 16.5,
    tipoCaminhao: "Carreta",
    lat: -23.541,
    lng: -46.621,
    status: "Em Rota",
    velocidade: 78,
    assignedDriverId: "drv-2"
  },
];

const DEFAULT_DRIVERS: FleetDriver[] = [
  {
    id: "drv-1",
    name: "Pedro Oliveira",
    username: "motorista",
    passwordHash: "rota123",
    isActive: true,
    assignedVehicleId: "f-1",
    status: "Em Rota",
    telefone: "(11) 98765-4321",
    cnh: "48291058291"
  },
  {
    id: "drv-2",
    name: "Carlos Eduardo da Silva",
    username: "carlinhos",
    passwordHash: "carlos123",
    isActive: true,
    assignedVehicleId: "f-2",
    status: "Em Rota",
    telefone: "(11) 99122-3344",
    cnh: "10293847561"
  },
];

const DEFAULT_LOGS: FleetActivityLog[] = [
  {
    id: "log-1",
    timestamp: new Date(Date.now() - 3600000 * 2).toLocaleTimeString(),
    vehicleName: "Volvo FH 540 GP",
    driverName: "Carlos Eduardo",
    action: "Início de viagem em São Paulo com carga perigosa (MOPP)",
    type: "success"
  },
  {
    id: "log-2",
    timestamp: new Date(Date.now() - 3600000).toLocaleTimeString(),
    vehicleName: "Constellation 24.280",
    driverName: "Pedro Oliveira",
    action: "Desvio automático realizado devido a viaduto com altura de 3.6m",
    type: "info"
  }
];

export function useFleetManager() {
  // Hook A: Analytics, Logs & Plan Management (gives us vehicleLimit & isUnlockedPremium)
  const {
    isUnlockedPremium,
    setIsUnlockedPremium,
    selectedPlan,
    setSelectedPlan,
    activityLogs,
    addLog,
    handleUpgradePlan,
    clearAllFleetLogs,
    vehicleLimit,
    activePlanDetails
  } = useFleetAnalytics(DEFAULT_LOGS);

  // Hook B: Driver & Invites Management (needs handleAssignDriverToVehicle callback and clear refs)
  const [selectedVehicle, setSelectedVehicle] = useState<string>(() => {
    return localStorage.getItem("gps_ia_selected_vehicle") || "Carro";
  });

  useEffect(() => {
    localStorage.setItem("gps_ia_selected_vehicle", selectedVehicle);
  }, [selectedVehicle]);

  // Hook C: Fleet Vehicles management (needs onClearVehicleDriverRef callback to unlink driver)
  const {
    fleetList,
    setFleetList,
    handleAddFleetVehicle,
    handleRemoveFleetVehicle
  } = useFleetVehicles(
    DEFAULT_FLEET,
    vehicleLimit,
    addLog,
    (vehicleId) => {
      // Clear vehicle association on drivers when vehicle is removed
      setDriversList((prev) =>
        prev.map((drv) =>
          drv.assignedVehicleId === vehicleId
            ? { ...drv, assignedVehicleId: null, status: "Disponível" }
            : drv
        )
      );
    }
  );

  // Hook D: Fleet Invitations
  const {
    driversList,
    setDriversList,
    handleAddDriver,
    handleRemoveDriver,
    handleToggleDriverStatus,
    handleResetDriverPwd,
    handleAssignDriverToVehicle
  } = useFleetInvites(DEFAULT_DRIVERS, setFleetList, addLog);

  // Hook E: Fleet Location context Tracking
  const {
    activeFleetId,
    setActiveFleetId,
    getActiveFleetSpecs
  } = useFleetTracking(fleetList, setSelectedVehicle);

  // Hook F: Realtime Micro-Movements loop simulation
  useFleetRealtime(setFleetList);

  // Dual Sync with Supabase on start
  useEffect(() => {
    async function syncFromSupabase() {
      if (hasRealSupabaseConfigured) {
        try {
          const remoteVehicles = await supabaseFleetService.listVehicles();
          if (remoteVehicles && remoteVehicles.length > 0) {
            setFleetList(remoteVehicles.map((v: any) => ({
              id: v.id.toString(),
              nome: v.nome,
              placa: v.placa,
              tipo: v.tipo,
              pesoMax: v.peso_max,
              cargoType: v.cargo_type,
              ano: v.ano || "2024",
              altura: v.altura,
              comprimento: v.comprimento,
              tipoCaminhao: v.tipo_caminhao,
              lat: v.lat || -23.5505,
              lng: v.lng || -46.6333,
              status: v.status || "Disponível",
              velocidade: v.velocidade || 0,
              assignedDriverId: v.assigned_driver_id ? v.assigned_driver_id.toString() : null
            })));
          }

          const remoteMembers = await supabaseFleetService.listFleetMembers();
          if (remoteMembers && remoteMembers.length > 0) {
            setDriversList(remoteMembers.map((m: any) => ({
              id: m.id.toString(),
              name: m.name,
              username: m.username,
              passwordHash: "********",
              isActive: m.is_active,
              assignedVehicleId: m.assigned_vehicle_id ? m.assigned_vehicle_id.toString() : null,
              status: m.assigned_vehicle_id ? "Em Rota" : "Disponível",
              telefone: m.telefone,
              cnh: m.cnh
            })));
          }
          addLog("Supabase", "Conexão", "Sincronização bidirecional de dados corporativos de frota ativada.", "success");
        } catch (err) {
          console.error("Erro carregar Supabase frota", err);
        }
      }
    }
    syncFromSupabase();
  }, [setFleetList, setDriversList, addLog]);

  const unlockPremium = () => {
    setIsUnlockedPremium(true);
    setSelectedPlan("frota-10");
  };

  return {
    // States
    fleetList,
    setFleetList,
    driversList,
    setDriversList,
    activeFleetId,
    setActiveFleetId,
    selectedVehicle,
    setSelectedVehicle,
    isUnlockedPremium,
    setIsUnlockedPremium,
    selectedPlan,
    setSelectedPlan,
    vehicleLimit,
    activePlanDetails,
    activityLogs,

    // Methods
    handleAddFleetVehicle,
    handleRemoveFleetVehicle,
    getActiveFleetSpecs,
    unlockPremium,

    // Enterprise additions
    handleAddDriver,
    handleRemoveDriver,
    handleToggleDriverStatus,
    handleResetDriverPwd,
    handleAssignDriverToVehicle,
    handleUpgradePlan,
    clearAllFleetLogs,
    addLog
  };
}
