import React, { useState } from "react";
import { Truck, Plus } from "lucide-react";
import FleetVehicleCard from "./FleetVehicleCard";
import { FleetVehicle, FleetPlan } from "../../types";
import { ENTERPRISE_PLANS } from "../../hooks/useFleetManager";

interface FleetVehicleListProps {
  fleetList: FleetVehicle[];
  activeFleetId: string | null;
  vehicleLimit: number;
  onSetActiveFleet: (id: string | null) => void;
  onAddFleetVehicle: (vehicle: Omit<FleetVehicle, "id">) => void;
  onRemoveFleetVehicle: (id: string) => void;
  setOperationError: (err: string | null) => void;
  setOperationSuccess: (msg: string | null) => void;
}

export default function FleetVehicleList({
  fleetList,
  activeFleetId,
  vehicleLimit,
  onSetActiveFleet,
  onAddFleetVehicle,
  onRemoveFleetVehicle,
  setOperationError,
  setOperationSuccess
}: FleetVehicleListProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newNome, setNewNome] = useState("");
  const [newPlaca, setNewPlaca] = useState("");
  const [newTipo, setNewTipo] = useState("Caminhão");
  const [newPesoMax, setNewPesoMax] = useState(15);
  const [newCargo, setNewCargo] = useState("Normal");
  const [newAltura, setNewAltura] = useState(4.2);
  const [newComprimento, setNewComprimento] = useState(14.0);
  const [newTipoCaminhao, setNewTipoCaminhao] = useState("Carreta");

  const totalVehiclesCount = fleetList.length;

  const handleVehicleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOperationError(null);
    setOperationSuccess(null);

    if (!newNome || !newPlaca) return;

    try {
      onAddFleetVehicle({
        nome: newNome,
        placa: newPlaca.toUpperCase().trim(),
        tipo: newTipo,
        pesoMax: Number(newPesoMax),
        cargoType: newCargo,
        ano: "2024",
        altura: Number(newAltura),
        comprimento: Number(newComprimento),
        tipoCaminhao: newTipoCaminhao,
      });

      setOperationSuccess(`Veículo ${newNome} placa ${newPlaca.toUpperCase()} cadastrado com sucesso!`);
      setNewNome("");
      setNewPlaca("");
      setShowAddForm(false);
    } catch (err: any) {
      setOperationError(err.message || "Não foi possível cadastrar o veículo.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Truck className="w-4.5 h-4.5 text-purple-400" />
            <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-200">
              Cadastrar Veículo na Central ({totalVehiclesCount} / {vehicleLimit})
            </h3>
          </div>
          
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1 bg-purple-900/40 text-purple-300 border border-purple-800 hover:bg-purple-850/60 hover:text-white transition-all px-3 py-1 rounded-lg text-xs font-bold font-mono cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> {showAddForm ? "Fechar" : "Novo Cadastro"}
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleVehicleSubmit} className="bg-slate-950 p-4 rounded-xl border border-purple-900/30 space-y-4 text-left">
            <h4 className="text-xs font-bold font-display text-purple-300 uppercase tracking-widest">Preencha os dados e restrições regulamentares</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[9.5px] uppercase font-mono text-slate-500 font-bold mb-1">Modelo / Apelido do Veículo</label>
                <input
                  type="text"
                  placeholder="Ex: Scania R 450 Trucada"
                  value={newNome}
                  onChange={(e) => setNewNome(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[9.5px] uppercase font-mono text-slate-500 font-bold mb-1 font-mono">Placa (Identificador)</label>
                <input
                  type="text"
                  placeholder="Ex: ABC1D23"
                  value={newPlaca}
                  onChange={(e) => setNewPlaca(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[9.5px] uppercase font-mono text-slate-500 font-bold mb-1">Tipo de Gabine / Veículo</label>
                <select
                  value={newTipo}
                  onChange={(e) => setNewTipo(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-350 focus:outline-none focus:border-purple-500"
                >
                  <option value="Caminhão">Caminhão (Médio ou Pesado Rígido)</option>
                  <option value="Carreta">Carreta (Semirreboque Traçado)</option>
                  <option value="Van">Van (Carga Urbana ou Leve)</option>
                  <option value="Ônibus">Ônibus (Fretado ou Coletivo)</option>
                </select>
              </div>

              <div>
                <label className="block text-[9.5px] uppercase font-mono text-slate-500 font-bold mb-1 text-slate-500">Peso Bruto Total (PBT - Toneladas)</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  step="0.1"
                  value={newPesoMax}
                  onChange={(e) => setNewPesoMax(Number(e.target.value))}
                  className="w-full bg-slate-905 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-[9.5px] uppercase font-mono text-slate-500 font-bold mb-1 font-mono">Restrição de Altura (Metros)</label>
                <input
                  type="number"
                  min="1"
                  max="8"
                  step="0.1"
                  value={newAltura}
                  onChange={(e) => setNewAltura(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-[9.5px] uppercase font-mono text-slate-500 font-bold mb-1">Comprimento Total (Metros)</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  step="0.1"
                  value={newComprimento}
                  onChange={(e) => setNewComprimento(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-[9.5px] uppercase font-mono text-slate-500 font-bold mb-1">Tipo de Implemento Tracionado</label>
                <select
                  value={newTipoCaminhao}
                  onChange={(e) => setNewTipoCaminhao(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-350 focus:outline-none focus:border-purple-500"
                >
                  <option value="Toco">Toco / Simple (Semipesado)</option>
                  <option value="Truque">Truque (Comum de 3 eixos)</option>
                  <option value="Carreta">Carreta Convencional</option>
                  <option value="Bi-trem">Bi-trem Trucado</option>
                  <option value="Rodotrem">Rodotrem Gigante (9 eixos)</option>
                </select>
              </div>

              <div>
                <label className="block text-[9.5px] uppercase font-mono text-slate-500 font-bold mb-1">Certificação de Carga / Licença</label>
                <select
                  value={newCargo}
                  onChange={(e) => setNewCargo(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-350 focus:outline-none focus:border-purple-500"
                >
                  <option value="Normal">Carga Comum (Dry-Box, Graneleiro)</option>
                  <option value="Químico Inflamável">Químicos Inflamáveis (Licença MOPP obrigatória)</option>
                  <option value="Alimentos">Cargas Perecíveis (Refrigerados e Alimentos)</option>
                  <option value="Valores">Cargas Frágeis ou de Alto Valor Comercial</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-4 py-2 rounded-lg text-xs cursor-pointer transition-all uppercase tracking-wider font-mono flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Adicionar na Frota
            </button>
          </form>
        )}

        <div className="space-y-3">
          {fleetList.length === 0 ? (
            <div className="text-center py-6 text-slate-500 bg-slate-950 rounded-xl border border-slate-850">
              <Truck className="w-10 h-10 text-slate-700 mx-auto mb-2" />
              <p className="text-xs">Não encontramos veículos na central master. Cadastre-os usando o formulário acima.</p>
            </div>
          ) : (
            fleetList.map((vehicle) => {
              const isActive = activeFleetId === vehicle.id;
              
              return (
                <FleetVehicleCard
                  key={vehicle.id}
                  vehicle={vehicle}
                  isActive={isActive}
                  onSetActiveFleet={onSetActiveFleet}
                  onRemoveFleetVehicle={onRemoveFleetVehicle}
                />
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
