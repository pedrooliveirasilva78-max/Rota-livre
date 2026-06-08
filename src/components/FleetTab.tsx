import React, { useState } from "react";
import DriverManagement from "./DriverManagement";
import { 
  Sparkles, 
  Truck, 
  Users, 
  FileText, 
  LayoutDashboard, 
  CheckCircle2, 
  Building2, 
  AlertCircle, 
  CircleDollarSign, 
  Map 
} from "lucide-react";
import { FleetVehicle, FleetDriver, FleetActivityLog } from "../types";
import { ENTERPRISE_PLANS } from "../hooks/useFleetManager";

// Import modular subcomponents
import FleetDashboard from "./fleet/FleetDashboard";
import FleetVehicleList from "./fleet/FleetVehicleList";

interface FleetTabProps {
  fleetList: FleetVehicle[];
  driversList: FleetDriver[];
  activeFleetId: string | null;
  selectedPlan: string | null;
  vehicleLimit: number;
  activityLogs: FleetActivityLog[];
  isUnlockedPremium: boolean;
  onSetActiveFleet: (id: string | null) => void;
  onAddFleetVehicle: (vehicle: Omit<FleetVehicle, "id">) => void;
  onRemoveFleetVehicle: (id: string) => void;
  onUnlockPremium: () => void;
  onBackToMap?: () => void;
  onAddDriver: (name: string, username: string, pwdHash: string, phone?: string, cnh?: string) => void;
  onRemoveDriver: (id: string) => void;
  onToggleDriverStatus: (id: string) => void;
  onResetDriverPwd: (id: string, newPwdHash: string) => void;
  onAssignDriverToVehicle: (driverId: string, vehicleId: string | null) => void;
  onUpgradePlan: (planId: "frota-10" | "frota-30" | "frota-50" | "frota-100") => void;
  onClearAllFleetLogs?: () => void;
  onLocateVehicle?: (lat: number, lng: number) => void;
}

export default function FleetTab({
  fleetList,
  driversList,
  activeFleetId,
  selectedPlan,
  vehicleLimit,
  activityLogs,
  isUnlockedPremium,
  onSetActiveFleet,
  onAddFleetVehicle,
  onRemoveFleetVehicle,
  onBackToMap,
  onAddDriver,
  onRemoveDriver,
  onToggleDriverStatus,
  onResetDriverPwd,
  onAssignDriverToVehicle,
  onUpgradePlan,
  onClearAllFleetLogs,
  onLocateVehicle
}: FleetTabProps) {
  const [activeSubTab, setActiveSubTab] = useState<"dashboard" | "vehicles" | "drivers" | "logs">("dashboard");

  const [operationError, setOperationError] = useState<string | null>(null);
  const [operationSuccess, setOperationSuccess] = useState<string | null>(null);

  const totalVehiclesCount = fleetList.length;
  const totalDriversCount = driversList.length;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 p-4 overflow-y-auto max-h-[85vh] scrollbar-thin">
      
      {/* 1. PLANS & ACQUISITION TRIGGER PANEL (IF NOT UNLOCKED) */}
      {!isUnlockedPremium ? (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 border border-purple-500/40 p-6 rounded-2xl shadow-xl relative overflow-hidden text-center md:text-left">
            <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-purple-500/15 rounded-full blur-3xl" />
            
            <div className="relative space-y-2">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500 animate-pulse" />
                <span className="text-[10px] font-bold text-yellow-400 uppercase tracking-widest font-mono">
                  GESTÃO DE TRANSPORTADORA & COMPLIANCE ENTERPRISE
                </span>
              </div>
              <h2 className="font-display font-extrabold text-2xl text-white tracking-tight">
                Módulo Corporativo Rota Livre
              </h2>
              <p className="text-xs text-slate-300 max-w-2xl leading-relaxed mx-auto md:mx-0">
                Libere controle multi-contas de motoristas, mapas operacionais para frotas integradas, gestão de limites de carga adaptada e acompanhamento de rotas por satélite. Escolha o melhor plano de frota para sua transportadora abaixo para ativar e sincronizar com o Supabase.
              </p>
              
              <div className="pt-2 flex flex-wrap gap-2 justify-center md:justify-start text-[10px] text-purple-200 font-mono">
                <span className="bg-purple-900/40 px-2 py-0.5 rounded border border-purple-850">✓ Painel Administrativo Master</span>
                <span className="bg-purple-900/40 px-2 py-0.5 rounded border border-purple-850">✓ Criação de Acessos de Motoristas</span>
                <span className="bg-purple-900/40 px-2 py-0.5 rounded border border-purple-850">✓ Rastreamento ao Vivo (Supabase)</span>
              </div>
            </div>
          </div>

          <div className="space-y-3 text-left">
            <h3 className="font-display font-bold text-sm text-slate-200 uppercase tracking-wider font-mono">
              Selecione o Plano da sua Frota Corporativa:
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {ENTERPRISE_PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className="bg-slate-950 border border-slate-850 hover:border-purple-500/40 p-4.5 rounded-2xl flex flex-col justify-between transition-all shadow-xl hover:shadow-purple-950/20"
                >
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold font-mono text-purple-400 uppercase tracking-wider block">
                      {plan.name}
                    </span>
                    <p className="text-xl font-black text-slate-100 font-display mt-0.5">
                      {plan.price}
                      <span className="text-[9.5px] text-slate-550 font-normal">/mês</span>
                    </p>
                    <p className="text-[10px] text-slate-400 leading-relaxed pt-1.5 font-sans">
                      {plan.desc}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-900 flex flex-col gap-2">
                    <span className="text-[9.5px] font-mono text-slate-400">
                      Limite: <strong>Até {plan.limit} veículos</strong>
                    </span>
                    
                    <button
                      type="button"
                      onClick={() => onUpgradePlan(plan.id)}
                      className="w-full bg-purple-600 hover:bg-purple-550 text-white font-bold py-2 rounded-xl text-xs font-mono uppercase tracking-wider shadow-md hover:shadow-purple-600/25 cursor-pointer transition-all"
                    >
                      Assinar Plano
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/30 border border-emerald-500/20 p-4 rounded-2xl flex items-center gap-3.5 flex-wrap md:flex-nowrap">
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 select-none">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h3 className="font-bold text-xs text-emerald-300 uppercase tracking-wide font-mono">Assinatura de Frota Corporativa Ativa</h3>
            <p className="text-[11px] text-slate-400 ml-0.5 mt-0.5">
              Administradora Master vinculada com plano ativo limitando até <strong>{vehicleLimit}</strong> veículos operacionais de forma simultânea.
            </p>
          </div>
          <span className="bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 text-[9px] px-3 py-1 rounded font-bold uppercase tracking-widest ml-auto font-mono">
            Enterprise Ativo
          </span>
        </div>
      )}

      {/* OPERATIONS ERROR/SUCCESS GATES */}
      {operationError && (
        <div className="bg-rose-950/40 border border-rose-800 text-rose-300 p-3.5 rounded-xl text-xs flex items-start gap-2.5 text-left text-rose-300">
          <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
          <span>{operationError}</span>
        </div>
      )}

      {operationSuccess && (
        <div className="bg-emerald-950/40 border border-emerald-800 text-emerald-300 p-3.5 rounded-xl text-xs flex items-start gap-2.5 text-left">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
          <span>{operationSuccess}</span>
        </div>
      )}

      {/* 2. SUB-TABS SELECTOR DE GESTÃO */}
      {isUnlockedPremium && (
        <div className="flex border-b border-slate-800 pb-px gap-1 flex-wrap">
          <button
            onClick={() => setActiveSubTab("dashboard")}
            className={`px-4 py-2.5 rounded-t-xl text-xs font-mono font-bold flex items-center gap-2 border-t border-x transition-all tracking-wide ${
              activeSubTab === "dashboard"
                ? "bg-slate-900 border-slate-800 text-purple-400"
                : "bg-slate-950/40 border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" /> 📊 Painel Geral
          </button>
          <button
            onClick={() => setActiveSubTab("vehicles")}
            className={`px-4 py-2.5 rounded-t-xl text-xs font-mono font-bold flex items-center gap-2 border-t border-x transition-all tracking-wide ${
              activeSubTab === "vehicles"
                ? "bg-slate-900 border-slate-800 text-purple-400"
                : "bg-slate-950/40 border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Truck className="w-4 h-4" /> 🚚 Veículos & Conexões ({totalVehiclesCount})
          </button>
          <button
            onClick={() => setActiveSubTab("drivers")}
            className={`px-4 py-2.5 rounded-t-xl text-xs font-mono font-bold flex items-center gap-2 border-t border-x transition-all tracking-wide ${
              activeSubTab === "drivers"
                ? "bg-slate-900 border-slate-800 text-purple-400"
                : "bg-slate-950/40 border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <Users className="w-4 h-4" /> 👥 Colaboradores ({totalDriversCount})
          </button>
          <button
            onClick={() => setActiveSubTab("logs")}
            className={`px-4 py-2.5 rounded-t-xl text-xs font-mono font-bold flex items-center gap-2 border-t border-x transition-all tracking-wide ${
              activeSubTab === "logs"
                ? "bg-slate-900 border-slate-800 text-purple-400"
                : "bg-slate-950/40 border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <FileText className="w-4 h-4" /> ⚙️ Diário de Bordo ({activityLogs.length})
          </button>
        </div>
      )}

      {/* SECTION A: PAINEL GERAL (DASHBOARD) */}
      {isUnlockedPremium && activeSubTab === "dashboard" && (
        <FleetDashboard
          fleetList={fleetList}
          driversList={driversList}
          vehicleLimit={vehicleLimit}
          onLocateVehicle={onLocateVehicle}
        />
      )}

      {/* SECTION B: VEÍCULOS & ASSINATURA */}
      {isUnlockedPremium && activeSubTab === "vehicles" && (
        <div className="space-y-6 text-left">
          <FleetVehicleList
            fleetList={fleetList}
            activeFleetId={activeFleetId}
            vehicleLimit={vehicleLimit}
            onSetActiveFleet={onSetActiveFleet}
            onAddFleetVehicle={onAddFleetVehicle}
            onRemoveFleetVehicle={onRemoveFleetVehicle}
            setOperationError={setOperationError}
            setOperationSuccess={setOperationSuccess}
          />

          {/* SENSORING DE PLANOS EMPRESARIAIS - UPGRADE ZONE */}
          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <CircleDollarSign className="w-4.5 h-4.5 text-purple-400" />
              <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-200">
                Upgrade de Plano de Frota Corporativa
              </h3>
            </div>

            <p className="text-[11px] text-slate-300 leading-normal font-sans">
              Aumente instantaneamente o seu limite de veículos gerenciados e libere acessos para novos motoristas cooperados na sua transportadora de forma imediata.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {ENTERPRISE_PLANS.map((plan) => {
                const isActivePlan = selectedPlan === plan.id;
                return (
                  <div
                    key={plan.id}
                    className={`border p-3.5 rounded-xl text-left flex flex-col justify-between transition-all ${
                      isActivePlan 
                        ? "bg-purple-950/20 border-purple-500 ring-1 ring-purple-600 shadow shadow-purple-950" 
                        : "bg-slate-950/80 border-slate-850 hover:bg-slate-900"
                    }`}
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold font-mono text-purple-300 uppercase block">{plan.name}</span>
                      <p className="text-xl font-black text-slate-100 font-display mt-0.5">{plan.price} <span className="text-[9px] text-slate-550 font-normal">/ mês</span></p>
                      <p className="text-[9.5px] text-slate-400 leading-relaxed pt-1 font-sans">{plan.desc}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-900 flex flex-col gap-2">
                      <span className="text-[9px] font-mono text-slate-500">Limite: <strong>Até {plan.limit} Veículos</strong></span>
                      
                      <button
                        type="button"
                        onClick={() => onUpgradePlan(plan.id)}
                        disabled={isActivePlan}
                        className={`w-full py-1.5 rounded text-[10px] font-bold font-mono transition-all text-center ${
                          isActivePlan
                            ? "bg-emerald-950 text-emerald-400 border border-emerald-800/30 cursor-default"
                            : "bg-purple-600 hover:bg-purple-550 text-white cursor-pointer"
                        }`}
                      >
                        {isActivePlan ? "Ativo" : "Escolher"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SECTION C: GERENCIAMENTO DE motoristas via DriverManagement */}
      {isUnlockedPremium && activeSubTab === "drivers" && (
        <DriverManagement
          fleetList={fleetList}
          driversList={driversList}
          onAddDriver={onAddDriver}
          onRemoveDriver={onRemoveDriver}
          onToggleDriverStatus={onToggleDriverStatus}
          onResetDriverPwd={onResetDriverPwd}
          onAssignDriverToVehicle={onAssignDriverToVehicle}
        />
      )}

      {/* SECTION D: TELEMETRIA LOGS DIÁRIO */}
      {isUnlockedPremium && activeSubTab === "logs" && (
        <div className="space-y-6 text-left">
          <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4.5 h-4.5 text-purple-400" />
                <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-200">
                  Logs Operacionais Telemetria & Diário de Bordo ({activityLogs.length})
                </h3>
              </div>
              
              {onClearAllFleetLogs && activityLogs.length > 0 && (
                <button
                  type="button"
                  onClick={onClearAllFleetLogs}
                  className="text-[10px] uppercase font-mono text-slate-500 hover:text-red-400 hover:bg-slate-950 border border-transparent hover:border-slate-800 px-2.5 py-1 rounded transition-all cursor-pointer"
                >
                  Limpar Historico
                </button>
              )}
            </div>

            <p className="text-[11px] text-slate-400 leading-normal font-sans">
              Esta seção registra alterações de cadastro, desvios térmicos inteligentes emitidos pelo motor de inteligência artificial ou alterações de motoristas cooperados executadas pelo painel master.
            </p>

            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 divide-y divide-slate-900 overflow-y-auto max-h-[300px] scrollbar-thin">
              {activityLogs.length === 0 ? (
                <div className="text-center py-6 text-slate-500">
                  <p className="text-xs">Central de logs sem registros de alterações operacionais no momento.</p>
                </div>
              ) : (
                activityLogs.map((log) => (
                  <div key={log.id} className="py-3 text-[10.5px] font-sans flex flex-col sm:flex-row justify-between gap-1.5 text-left">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-[8px] font-mono font-bold uppercase px-1 py-0.5 rounded ${
                          log.type === "success" 
                            ? "bg-emerald-950/65 text-emerald-400 border border-emerald-950" 
                            : log.type === "warning"
                              ? "bg-rose-950 text-rose-400 border border-rose-900/40"
                              : "bg-slate-900 text-slate-400 border border-slate-800"
                        }`}>
                          {log.vehicleName}
                        </span>
                        
                        <span className="text-slate-400 font-bold font-sans">({log.driverName}):</span>
                        <span className="text-slate-200 font-sans">{log.action}</span>
                      </div>
                    </div>
                    <span className="font-mono text-[9px] text-slate-500 font-bold sm:text-right flex-shrink-0 self-start sm:self-auto">
                      ⏱️ {log.timestamp}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* NAVIGATION OUT */}
      {onBackToMap && (
        <button
          onClick={onBackToMap}
          className="w-full bg-purple-600/20 hover:bg-purple-600/40 text-purple-200 hover:text-white border border-purple-500/30 hover:border-purple-400/50 transition-all font-bold py-3.5 px-4 rounded-xl text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow shadow-slate-950/70"
        >
          <Map className="w-4 h-4" /> Voltar para o Mapa Principal
        </button>
      )}

    </div>
  );
}
