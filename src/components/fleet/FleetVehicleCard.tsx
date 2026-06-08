import React from "react";
import { Truck, Check, Trash2 } from "lucide-react";
import { FleetVehicle } from "../../types";

interface FleetVehicleCardProps {
  vehicle: FleetVehicle;
  isActive: boolean;
  onSetActiveFleet: (id: string | null) => void;
  onRemoveFleetVehicle: (id: string) => void;
  key?: React.Key;
}

export default function FleetVehicleCard({
  vehicle,
  isActive,
  onSetActiveFleet,
  onRemoveFleetVehicle
}: FleetVehicleCardProps) {
  return (
    <div
      className={`border p-4 rounded-xl flex items-center justify-between gap-4 transition-all text-left ${
        isActive
          ? "bg-purple-950/20 border-purple-500/80 shadow shadow-purple-950"
          : "bg-slate-950/60 border-slate-850/80 hover:bg-slate-900/40"
      }`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className={`p-2.5 rounded-lg select-none flex-shrink-0 ${isActive ? "bg-purple-600 text-white" : "bg-slate-800/80 text-purple-400"}`}>
          <Truck className="w-5 h-5" />
        </div>

        <div className="min-w-0 font-sans text-left">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-bold text-xs text-slate-100 truncate">{vehicle.nome}</h4>
            <span className="bg-slate-900 text-[9px] px-1.5 py-0.5 rounded font-mono text-purple-300 font-bold border border-slate-800">
              {vehicle.placa}
            </span>
          </div>

          <div className="flex gap-1.5 flex-wrap text-[9px] font-mono text-slate-500 mt-1">
            <span>Tipo: <strong>{vehicle.tipo} ({vehicle.tipoCaminhao || "Comum"})</strong></span>
            <span>•</span>
            <span>PBT Max: <strong>{vehicle.pesoMax}t</strong></span>
            {vehicle.altura && (
              <>
                <span>•</span>
                <span className="text-purple-300 font-mono">Alt: <strong>{vehicle.altura}m</strong></span>
              </>
            )}
            {vehicle.comprimento && (
              <>
                <span>•</span>
                <span className="text-purple-300 font-mono">Comp: <strong>{vehicle.comprimento}m</strong></span>
              </>
            )}
            <span>•</span>
            <span>Carga: <strong className={vehicle.cargoType !== "Normal" ? "text-amber-400" : ""}>{vehicle.cargoType}</strong></span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 flex-shrink-0">
        <button
          onClick={() => onSetActiveFleet(isActive ? null : vehicle.id)}
          className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer font-mono transition-all flex items-center gap-1 ${
            isActive
              ? "bg-emerald-600 text-white hover:bg-emerald-500"
              : "bg-slate-800 text-slate-300 hover:bg-slate-700"
          }`}
        >
          {isActive ? (
            <>
              <Check className="w-3.5 h-3.5" /> Ativo no seu GPS
            </>
          ) : (
            "Selecionar"
          )}
        </button>

        <button
          onClick={() => onRemoveFleetVehicle(vehicle.id)}
          className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-900 transition-all cursor-pointer"
          title="Excluir veículo"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
