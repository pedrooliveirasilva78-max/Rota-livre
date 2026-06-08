import React from "react";
import { Map, Truck, Gauge } from "lucide-react";
import { FleetVehicle, FleetDriver } from "../../types";

interface FleetTrackingProps {
  fleetList: FleetVehicle[];
  driversList: FleetDriver[];
  onLocateVehicle?: (lat: number, lng: number) => void;
}

export default function FleetTracking({
  fleetList,
  driversList,
  onLocateVehicle
}: FleetTrackingProps) {
  return (
    <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Map className="w-4 h-4 text-purple-400" />
          <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-200">
            Rastreamento e Monitoramento da Frota Ativa
          </h3>
        </div>
        <span className="flex items-center gap-1.5 text-[9px] text-emerald-400 bg-emerald-950/40 border border-emerald-800/50 px-2 py-0.5 rounded font-mono">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
          Ao Vivo (Simulado 5s)
        </span>
      </div>

      <p className="text-[11px] text-slate-300 leading-relaxed">
        Todos os veículos comerciais ativos em suas rotas operacionais transmitem telemetria para a central. Clique no botão de focar para localizá-los e recentralizar o mapa interativo principal instantaneamente.
      </p>

      <div className="space-y-2.5">
        {fleetList.length === 0 ? (
          <div className="text-center py-6 text-slate-500 bg-slate-950 rounded-xl border border-slate-850">
            <p className="text-xs">Cadastre veículos para exibi-los no consolidador de mapa corporativo.</p>
          </div>
        ) : (
          fleetList.map((veh) => {
            const driver = driversList.find((d) => d.id === veh.assignedDriverId);
            const isMoving = veh.status === "Em Rota";

            return (
              <div 
                key={veh.id} 
                className="bg-slate-950 border border-slate-850/80 p-3.5 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-slate-800 transition-all text-left"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className={`p-2 rounded-lg flex-shrink-0 ${
                    veh.status === "Em Rota" 
                      ? "bg-emerald-950 text-emerald-400 border border-emerald-900/60" 
                      : veh.status === "Manutenção" 
                        ? "bg-rose-950 text-rose-400 border border-rose-900/45" 
                        : "bg-slate-900 text-slate-400 border border-slate-800"
                  }`}>
                    <Truck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 font-sans text-left">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-bold text-slate-200">{veh.nome}</span>
                      <span className="bg-slate-900 text-[9px] font-mono font-bold px-1.5 py-0.5 border border-slate-800 text-purple-400 rounded">
                        {veh.placa}
                      </span>
                    </div>
                    
                    <div className="flex gap-2 flex-wrap items-center text-[9.5px] font-mono text-slate-400 mt-1">
                      <span className="flex items-center gap-0.5 font-mono">👤 {driver ? driver.name : "Nenhum motorista vinculado"}</span>
                      <span>•</span>
                      <span className={`text-[9px] font-black rounded ${
                        veh.status === "Em Rota" 
                          ? "text-emerald-400" 
                          : veh.status === "Manutenção" 
                            ? "text-rose-400" 
                            : "text-slate-400"
                      }`}>
                        ● {veh.status}
                      </span>
                      {veh.lat && (
                        <>
                          <span>•</span>
                          <span className="text-emerald-500/80 text-[9px] font-mono">Sinal GPS OK</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 border-t border-slate-900 pt-2.5 md:pt-0 md:border-t-0 md:justify-end">
                  {isMoving && (
                    <div className="flex gap-4 font-mono text-[10px] text-slate-400">
                      <div className="flex items-center gap-1">
                        <Gauge className="w-3.5 h-3.5 text-purple-400" />
                        <span>{veh.velocidade || 0} km/h</span>
                      </div>
                    </div>
                  )}
                  
                  {veh.lat && veh.lng && onLocateVehicle ? (
                    <button
                      type="button"
                      onClick={() => onLocateVehicle(veh.lat!, veh.lng!)}
                      className="bg-purple-900/40 text-purple-300 border border-purple-800 hover:bg-purple-850/60 hover:text-white transition-all px-2.5 py-1.5 rounded-lg text-[10px] font-bold font-mono cursor-pointer flex items-center gap-1"
                    >
                      <Map className="w-3 h-3" /> Focar no Mapa
                    </button>
                  ) : (
                    <span className="text-[10px] text-slate-600 font-mono italic">Sem telemetria</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
