import React, { useState, useEffect } from "react";
import { FleetDriver, FleetVehicle } from "../types";
import { supabaseFleetService, hasRealSupabaseConfigured } from "../services/supabase";

export function useFleetInvites(
  initialDrivers: FleetDriver[],
  setFleetList: React.Dispatch<React.SetStateAction<FleetVehicle[]>>,
  addLog: (vehicle: string, driver: string, action: string, type?: "info" | "success" | "warning") => void
) {
  const [driversList, setDriversList] = useState<FleetDriver[]>(() => {
    const saved = localStorage.getItem("gps_ia_drivers_list");
    return saved ? JSON.parse(saved) : initialDrivers;
  });

  useEffect(() => {
    localStorage.setItem("gps_ia_drivers_list", JSON.stringify(driversList));
  }, [driversList]);

  const handleAddDriver = async (name: string, username: string, pwdHash: string, telefone?: string, cnh?: string) => {
    const isDuplicated = driversList.some(
      (d) => d.username.toLowerCase() === username.toLowerCase()
    );
    if (isDuplicated) {
      throw new Error("Já existe um motorista com este login no sistema.");
    }

    const id = `drv-${Date.now()}`;
    const newDriver: FleetDriver = {
      id,
      name,
      username: username.toLowerCase().trim(),
      passwordHash: pwdHash,
      isActive: true,
      assignedVehicleId: null,
      status: "Disponível",
      telefone,
      cnh,
    };

    setDriversList((prev) => [...prev, newDriver]);
    addLog("Vários", name, `Novo colaborador cadastrado com login [${username}]`, "success");

    if (hasRealSupabaseConfigured) {
      try {
        await supabaseFleetService.addDriver({
          name: newDriver.name,
          username: newDriver.username,
          telefone: newDriver.telefone,
          cnh: newDriver.cnh,
        });
      } catch (err) {
        console.error("Erro ao inserir motorista no Supabase", err);
      }
    }
  };

  const handleRemoveDriver = async (id: string) => {
    const target = driversList.find((d) => d.id === id);
    setDriversList((prev) => prev.filter((d) => d.id !== id));

    // Clear vehicles assigned to this driver
    setFleetList((prev) =>
      prev.map((veh) =>
        veh.assignedDriverId === id
          ? { ...veh, assignedDriverId: null, status: "Disponível", velocidade: 0 }
          : veh
      )
    );

    if (target) {
      addLog("Sistema", target.name, "Colaborador descadastrado do sistema.", "info");
    }

    if (hasRealSupabaseConfigured) {
      try {
        await supabaseFleetService.removeFleetMember(id);
      } catch (err) {
        console.error("Erro ao excluir motorista do Supabase", err);
      }
    }
  };

  const handleToggleDriverStatus = async (id: string) => {
    let nextActive = true;
    setDriversList((prev) =>
      prev.map((drv) => {
        if (drv.id === id) {
          nextActive = !drv.isActive;
          addLog(
            "Membros",
            drv.name,
            nextActive
              ? "Reativado acesso do motorista cooperado no aplicativo."
              : "Bloqueado acesso do motorista (Inativo).",
            nextActive ? "success" : "warning"
          );
          return { ...drv, isActive: nextActive };
        }
        return drv;
      })
    );

    if (hasRealSupabaseConfigured) {
      try {
        await supabaseFleetService.toggleDriverStatus(id, nextActive);
      } catch (err) {
        console.error("Erro ao alterar status de motorista no Supabase", err);
      }
    }
  };

  const handleResetDriverPwd = async (id: string, newPwdHash: string) => {
    setDriversList((prev) =>
      prev.map((drv) => {
        if (drv.id === id) {
          addLog("Membros", drv.name, "Senha do colaborador redefinida pelo console administrativo.", "success");
          return { ...drv, passwordHash: newPwdHash };
        }
        return drv;
      })
    );

    if (hasRealSupabaseConfigured) {
      try {
        await supabaseFleetService.resetDriverPwd(id, newPwdHash);
      } catch (err) {
        console.error("Erro redefinir senha do motorista no Supabase", err);
      }
    }
  };

  const handleAssignDriverToVehicle = async (driverId: string, vehicleId: string | null) => {
    let targetDriverName = "";
    let targetVehicleName = "";

    setDriversList((prevDrivers) => {
      return prevDrivers.map((drv) => {
        if (drv.id === driverId) {
          targetDriverName = drv.name;
          return {
            ...drv,
            assignedVehicleId: vehicleId,
            status: vehicleId ? "Em Rota" : "Disponível",
          };
        }
        if (vehicleId && drv.assignedVehicleId === vehicleId) {
          return { ...drv, assignedVehicleId: null, status: "Disponível" };
        }
        return drv;
      });
    });

    setFleetList((prevVehicles) => {
      return prevVehicles.map((veh) => {
        if (veh.id === vehicleId) {
          targetVehicleName = veh.nome;
          return {
            ...veh,
            assignedDriverId: driverId,
            status: "Em Rota",
          };
        }
        if (veh.assignedDriverId === driverId) {
          return {
            ...veh,
            assignedDriverId: null,
            status: "Disponível",
            velocidade: 0,
          };
        }
        return veh;
      });
    });

    if (vehicleId && targetDriverName) {
      setTimeout(() => {
        addLog(
          targetVehicleName || "Caminhão",
          targetDriverName,
          `Vínculo operacional: Motorista foi designado para o veículo.`,
          "success"
        );
      }, 50);
    }

    if (hasRealSupabaseConfigured) {
      try {
        await supabaseFleetService.assignDriverToVehicle(driverId, vehicleId);
      } catch (err) {
        console.error("Erro ao registrar vínculo de veículo/motorista no Supabase", err);
      }
    }
  };

  return {
    driversList,
    setDriversList,
    handleAddDriver,
    handleRemoveDriver,
    handleToggleDriverStatus,
    handleResetDriverPwd,
    handleAssignDriverToVehicle,
  };
}
