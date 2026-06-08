import { useState, useEffect } from "react";
import { FleetVehicle } from "../types";
import { supabaseFleetService, hasRealSupabaseConfigured } from "../services/supabase";

export function useFleetVehicles(
  initialFleet: FleetVehicle[],
  vehicleLimit: number,
  addLog: (vehicle: string, driver: string, action: string, type?: "info" | "success") => void,
  onClearVehicleDriverRef: (vehicleId: string) => void
) {
  const [fleetList, setFleetList] = useState<FleetVehicle[]>(() => {
    const saved = localStorage.getItem("gps_ia_fleet_list");
    return saved ? JSON.parse(saved) : initialFleet;
  });

  useEffect(() => {
    localStorage.setItem("gps_ia_fleet_list", JSON.stringify(fleetList));
  }, [fleetList]);

  const handleAddFleetVehicle = async (newVehicle: Omit<FleetVehicle, "id">) => {
    if (fleetList.length >= vehicleLimit) {
      throw new Error(`Limite do plano (${vehicleLimit} veículos) atingido! Faça upgrade para adicionar mais unidades.`);
    }

    const id = `f-${Date.now()}`;
    const lat = -23.5505 + (Math.random() - 0.5) * 0.05;
    const lng = -46.6333 + (Math.random() - 0.5) * 0.05;

    const vehicle: FleetVehicle = {
      ...newVehicle,
      id,
      lat,
      lng,
      status: "Disponível",
      velocidade: 0,
      assignedDriverId: null,
    };

    setFleetList((prev) => [...prev, vehicle]);
    addLog(vehicle.nome, "Ninguém", `Cadastrado novo veículo placa ${vehicle.placa} com sucesso.`, "success");

    if (hasRealSupabaseConfigured) {
      try {
        await supabaseFleetService.saveVehicle({
          nome: vehicle.nome,
          placa: vehicle.placa,
          tipo: vehicle.tipo,
          peso_max: vehicle.pesoMax,
          cargo_type: vehicle.cargoType,
          ano: vehicle.ano,
          altura: vehicle.altura,
          comprimento: vehicle.comprimento,
          tipo_caminhao: vehicle.tipoCaminhao,
          lat: vehicle.lat,
          lng: vehicle.lng,
          status: vehicle.status,
          velocidade: vehicle.velocidade,
        });
      } catch (err) {
        console.error("Erro salvar veículo no Supabase", err);
      }
    }
  };

  const handleRemoveFleetVehicle = async (id: string) => {
    const targetVeh = fleetList.find((v) => v.id === id);
    setFleetList((prev) => prev.filter((v) => v.id !== id));
    onClearVehicleDriverRef(id);

    if (targetVeh) {
      addLog(targetVeh.nome, "Ninguém", "Removido da frota empresarial.", "info");
    }

    if (hasRealSupabaseConfigured) {
      try {
        await supabaseFleetService.removeVehicle(id);
      } catch (err) {
        console.error("Erro ao deletar veículo do Supabase", err);
      }
    }
  };

  return {
    fleetList,
    setFleetList,
    handleAddFleetVehicle,
    handleRemoveFleetVehicle,
  };
}
