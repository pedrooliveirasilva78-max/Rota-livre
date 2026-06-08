import { useState, useEffect, useCallback } from "react";
import { FleetPlan, FleetActivityLog } from "../types";

export const ENTERPRISE_PLANS: FleetPlan[] = [
  { id: "frota-10", name: "Plano Frota 10", limit: 10, price: "R$ 149,90", desc: "Perfeito para micro-transportadoras e frotas urbanas." },
  { id: "frota-30", name: "Plano Frota 30", limit: 30, price: "R$ 299,90", desc: "Suporte avançado para frotas intermunicipais regionais." },
  { id: "frota-50", name: "Plano Frota 50", limit: 50, price: "R$ 449,90", desc: "Ideal para embarcadoras e frotas em expansão nacional." },
  { id: "frota-100", name: "Plano Frota 100+", limit: 150, price: "R$ 799,90", desc: "Infraestrutura dedicada com suporte a integradores externos." }
];

export function useFleetAnalytics(initialLogs: FleetActivityLog[]) {
  const [isUnlockedPremium, setIsUnlockedPremium] = useState<boolean>(() => {
    return localStorage.getItem("gps_ia_is_unlocked_premium") === "true";
  });

  const [selectedPlan, setSelectedPlan] = useState<FleetPlan["id"] | null>(() => {
    return (localStorage.getItem("gps_ia_selected_plan") as FleetPlan["id"] | null) || (isUnlockedPremium ? "frota-10" : null);
  });

  const [activityLogs, setActivityLogs] = useState<FleetActivityLog[]>(() => {
    const saved = localStorage.getItem("gps_ia_activity_logs");
    return saved ? JSON.parse(saved) : initialLogs;
  });

  useEffect(() => {
    localStorage.setItem("gps_ia_is_unlocked_premium", isUnlockedPremium.toString());
    if (isUnlockedPremium) {
      const savedPlan = localStorage.getItem("gps_ia_selected_plan");
      if (savedPlan && savedPlan !== selectedPlan) {
        setSelectedPlan(savedPlan as any);
      } else if (!selectedPlan) {
        setSelectedPlan("frota-10");
      }
    }
  }, [isUnlockedPremium, selectedPlan]);

  useEffect(() => {
    if (selectedPlan) {
      setIsUnlockedPremium(true);
      localStorage.setItem("gps_ia_is_unlocked_premium", "true");
      localStorage.setItem("gps_ia_selected_plan", selectedPlan);
    } else {
      localStorage.removeItem("gps_ia_selected_plan");
    }
  }, [selectedPlan]);

  useEffect(() => {
    localStorage.setItem("gps_ia_activity_logs", JSON.stringify(activityLogs));
  }, [activityLogs]);

  const addLog = useCallback((
    vehicleName: string,
    driverName: string,
    action: string,
    type: FleetActivityLog["type"] = "info"
  ) => {
    const isNew: FleetActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      vehicleName,
      driverName,
      action,
      type
    };
    setActivityLogs((prev) => [isNew, ...prev.slice(0, 49)]);
  }, []);

  const handleUpgradePlan = (planId: FleetPlan["id"]) => {
    setSelectedPlan(planId);
    const plan = ENTERPRISE_PLANS.find((p) => p.id === planId);
    if (plan) {
      addLog("Sistema Corporate", "Administrador", `Upgrade de Plano Empresarial realizado para [${plan.name}].`, "success");
    }
  };

  const clearAllFleetLogs = () => {
    setActivityLogs([]);
  };

  const activePlanDetails = selectedPlan ? ENTERPRISE_PLANS.find((p) => p.id === selectedPlan) || null : null;
  const vehicleLimit = activePlanDetails ? activePlanDetails.limit : 2; // default legacy free is 2

  return {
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
  };
}
