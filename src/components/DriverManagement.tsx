import React, { useState } from "react";
import { 
  Users, 
  UserPlus, 
  Key, 
  Trash2 
} from "lucide-react";
import { FleetVehicle, FleetDriver } from "../types";

interface DriverManagementProps {
  fleetList: FleetVehicle[];
  driversList: FleetDriver[];
  onAddDriver: (name: string, username: string, pwdHash: string, phone?: string, cnh?: string) => void;
  onRemoveDriver: (id: string) => void;
  onToggleDriverStatus: (id: string) => void;
  onResetDriverPwd: (id: string, newPwdHash: string) => void;
  onAssignDriverToVehicle: (driverId: string, vehicleId: string | null) => void;
}

export default function DriverManagement({
  fleetList,
  driversList,
  onAddDriver,
  onRemoveDriver,
  onToggleDriverStatus,
  onResetDriverPwd,
  onAssignDriverToVehicle,
}: DriverManagementProps) {
  // Local Form states
  const [showDriverForm, setShowDriverForm] = useState(false);
  const [driverName, setDriverName] = useState("");
  const [driverUser, setDriverUser] = useState("");
  const [driverPwd, setDriverPwd] = useState("");
  const [driverPhone, setDriverPhone] = useState("");
  const [driverCNH, setDriverCNH] = useState("");
  const [resettingDriverId, setResettingDriverId] = useState<string | null>(null);
  const [newPasswordVal, setNewPasswordVal] = useState("");

  const totalDriversCount = driversList.length;

  const handleDriverSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!driverName || !driverUser || !driverPwd) return;
    onAddDriver(driverName, driverUser, driverPwd, driverPhone || undefined, driverCNH || undefined);
    setDriverName("");
    setDriverUser("");
    setDriverPwd("");
    setDriverPhone("");
    setDriverCNH("");
    setShowDriverForm(false);
  };

  const triggerResetPwdSubmit = (driverId: string) => {
    if (!newPasswordVal) return;
    onResetDriverPwd(driverId, newPasswordVal);
    setNewPasswordVal("");
    setResettingDriverId(null);
  };

  return (
    <div className="space-y-6 text-left font-sans select-none">
      <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-4.5 h-4.5 text-purple-400" />
            <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-200">
              Acessos de Colaboradores e Contas de Frota ({totalDriversCount})
            </h3>
          </div>
          
          <button
            type="button"
            onClick={() => setShowDriverForm(!showDriverForm)}
            className="flex items-center gap-1 bg-purple-900/40 text-purple-300 border border-purple-800 hover:bg-purple-800/60 transition-all px-3 py-1 rounded-lg text-xs font-bold font-mono cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" /> {showDriverForm ? "Fechar" : "Criar Conta de Motorista"}
          </button>
        </div>

        {/* Form driver creation */}
        {showDriverForm && (
          <form onSubmit={handleDriverSubmit} className="bg-slate-950 p-4 rounded-xl border border-purple-900/30 space-y-4">
            <h4 className="text-xs font-bold font-display text-purple-300 uppercase tracking-widest leading-relaxed">Crie a credencial de login com perfil de motorista do seu colaborador</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[9.5px] uppercase font-mono text-slate-500 font-bold mb-1">Nome Completo</label>
                <input
                  type="text"
                  placeholder="Ex: João da Silva Rodrigues"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[9.5px] uppercase font-mono text-slate-500 font-bold mb-1">Login Unificado (Username)</label>
                <input
                  type="text"
                  placeholder="Ex: joaosilva"
                  value={driverUser}
                  onChange={(e) => setDriverUser(e.target.value.toLowerCase().trim())}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[9.5px] uppercase font-mono text-slate-500 font-bold mb-1">Chave de acesso (Senha Inicial)</label>
                <input
                  type="password"
                  placeholder="Senha provisória"
                  value={driverPwd}
                  onChange={(e) => setDriverPwd(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[9.5px] uppercase font-mono text-slate-500 font-bold mb-1">Celular / WhatsApp (Opcional)</label>
                <input
                  type="text"
                  placeholder="Ex: (11) 90000-0000"
                  value={driverPhone}
                  onChange={(e) => setDriverPhone(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[9.5px] uppercase font-mono text-slate-500 font-bold mb-1">Número de Registro CNH (Opcional)</label>
                <input
                  type="text"
                  placeholder="Cédula CNH"
                  value={driverCNH}
                  onChange={(e) => setDriverCNH(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-4 py-2 rounded-lg text-xs cursor-pointer transition-all uppercase tracking-wider font-mono flex items-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5" /> Confirmar e Entregar Credencial
            </button>
          </form>
        )}

        {/* Drivers list */}
        <div className="space-y-3.5">
          {driversList.length === 0 ? (
            <div className="text-center py-6 text-slate-500 bg-slate-950 rounded-xl border border-slate-850">
              <p className="text-xs">Não encontramos motoristas colaboradores cadastrados.</p>
            </div>
          ) : (
            driversList.map((driver) => {
              const assignedVehicle = fleetList.find((v) => v.id === driver.assignedVehicleId);
              const isResetting = resettingDriverId === driver.id;

              return (
                <div 
                  key={driver.id} 
                  className="bg-slate-950 p-4 rounded-xl border border-slate-850/80 space-y-4"
                >
                  <div className="flex md:items-center justify-between gap-3 flex-wrap md:flex-nowrap">
                    <div className="flex items-start gap-2.5 text-left">
                      <div className={`p-2 rounded-full font-bold select-none ${
                        driver.isActive 
                          ? "bg-purple-950 text-purple-300 border border-purple-800/40" 
                          : "bg-slate-900 text-slate-500 border border-slate-800"
                      }`}>
                        👤
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-black text-slate-200">{driver.name}</span>
                          <span className="text-[8.5px] font-mono bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                            login: {driver.username}
                          </span>
                        </div>

                        <p className="text-[9.5px] text-slate-500 font-mono mt-1">
                          Status: <strong className={driver.isActive ? "text-emerald-400" : "text-rose-400"}>
                            {driver.isActive ? "Acesso Liberado" : "Bloqueado"}
                          </strong>
                          {driver.telefone && ` | Tel: ${driver.telefone}`}
                          {driver.cnh && ` | CNH: ${driver.cnh}`}
                        </p>

                        <div className="flex items-center gap-1.5 mt-2">
                          {driver.isActive ? (
                            assignedVehicle ? (
                              assignedVehicle.status === "Em Rota" ? (
                                <span className="flex items-center gap-1.5 text-[9px] font-mono font-bold bg-emerald-950/40 border border-emerald-900/60 text-emerald-400 px-2 py-0.5 rounded-full">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                  Online - Em Rota ({assignedVehicle.placa})
                                </span>
                              ) : (
                                <span className="flex items-center gap-1.5 text-[9px] font-mono font-bold bg-blue-950/40 border border-blue-900/60 text-blue-400 px-2 py-0.5 rounded-full">
                                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                                  Online - Disponível ({assignedVehicle.placa})
                                </span>
                              )
                            ) : (
                              <span className="flex items-center gap-1.5 text-[9px] font-mono font-bold bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded-full">
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                                Online - Sem Veículo
                              </span>
                            )
                          ) : (
                            <span className="flex items-center gap-1.5 text-[9px] font-mono font-bold bg-rose-950/20 border border-rose-900/40 text-rose-500 px-2 py-0.5 rounded-full">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                              Offline - Bloqueado
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Status modifiers toggles */}
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => onToggleDriverStatus(driver.id)}
                        className={`px-2 py-1 rounded text-[10px] font-bold font-mono transition-all border cursor-pointer ${
                          driver.isActive
                            ? "bg-slate-900 hover:bg-slate-850 text-amber-500 border-amber-800/50"
                            : "bg-emerald-950/40 hover:bg-emerald-900 text-emerald-400 border-emerald-800"
                        }`}
                      >
                        {driver.isActive ? "🚫 Bloquear" : "✓ Ativar"}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setResettingDriverId(isResetting ? null : driver.id);
                          setNewPasswordVal("");
                        }}
                        className="bg-slate-900 border border-slate-800 p-1.5 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
                        title="Alterar Senha do Colaborador"
                      >
                        <Key className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => onRemoveDriver(driver.id)}
                        className="text-slate-500 hover:text-rose-400 p-1.5 rounded hover:bg-slate-900 transition-all cursor-pointer"
                        title="Remover Registro de Motorista"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Interactive Password resets */}
                  {isResetting && (
                    <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-850 flex items-center gap-3">
                      <div className="flex-1">
                        <label className="block text-[8px] font-mono text-slate-400 uppercase tracking-widest mb-1">Nova Chave Secreta Temporária</label>
                        <input
                          type="password"
                          placeholder="Digite a nova senha para o motorista"
                          value={newPasswordVal}
                          onChange={(e) => setNewPasswordVal(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-white focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => triggerResetPwdSubmit(driver.id)}
                        disabled={!newPasswordVal}
                        className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-mono text-[10px] font-bold px-3 py-1.5 rounded mt-3.5 transition-all cursor-pointer"
                      >
                        Mudar Senha
                      </button>
                    </div>
                  )}

                  {/* DRIVER ↔ VEHICLE ASSOCIATION */}
                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-855/65 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                    <div className="space-y-0.5">
                      <span className="text-[8.5px] uppercase font-mono text-slate-500 font-bold block bg-transparent">Vínculo de Operação (Veículo Designado)</span>
                      <p className="text-[10.5px] text-slate-300">
                        Equipamento ativo: <strong>{assignedVehicle ? `${assignedVehicle.nome} [${assignedVehicle.placa}]` : "Nenhum veículo designado"}</strong>
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <select
                        value={driver.assignedVehicleId || ""}
                        onChange={(e) => {
                          const vId = e.target.value;
                          onAssignDriverToVehicle(driver.id, vId ? vId : null);
                        }}
                        className="bg-slate-950 border border-slate-800 text-[10.5px] rounded-lg px-2.5 py-1 text-slate-300 focus:outline-none focus:border-purple-500 cursor-pointer"
                      >
                        <option value="">-- Sem Veículo Ativo --</option>
                        {fleetList.map((veh) => {
                          // Filter out vehicles already assigned to other drivers unless they are assigned to this driver
                          const isTaken = driversList.some((d) => d.assignedVehicleId === veh.id && d.id !== driver.id);
                          return (
                            <option 
                              key={veh.id} 
                              value={veh.id} 
                              disabled={isTaken}
                            >
                              {veh.nome} ({veh.placa}){isTaken ? " - [Ocupado]" : ""}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  </div>

                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
