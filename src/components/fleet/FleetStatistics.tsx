import React from "react";

interface FleetStatisticsProps {
  totalVehiclesCount: number;
  vehicleLimit: number;
  activeVehiclesCount: number;
  inMaintenanceCount: number;
  totalDriversCount: number;
}

export default function FleetStatistics({
  totalVehiclesCount,
  vehicleLimit,
  activeVehiclesCount,
  inMaintenanceCount,
  totalDriversCount
}: FleetStatisticsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="bg-slate-900 border border-slate-800/80 p-4 rounded-xl flex flex-col justify-between">
        <span className="text-[9.5px] font-mono text-slate-400 uppercase tracking-widest">Capacidade / Uso</span>
        <div className="mt-2.5 flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-white font-display">{totalVehiclesCount}</span>
          <span className="text-slate-500 font-mono text-xs">/ {vehicleLimit} un.</span>
        </div>
        <div className="w-full bg-slate-950 h-1.5 rounded-full mt-3 overflow-hidden border border-slate-850">
          <div 
            className="bg-purple-500 h-full rounded-full transition-all duration-500" 
            style={{ width: `${Math.min(100, (totalVehiclesCount / vehicleLimit) * 100)}%` }}
          />
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800/80 p-4 rounded-xl flex flex-col justify-between">
        <span className="text-[9.5px] font-mono text-slate-400 uppercase tracking-widest">Status: Em Rota</span>
        <div className="mt-2.5 flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-emerald-400 font-display">{activeVehiclesCount}</span>
          <span className="text-slate-500 font-mono text-xs">transitados</span>
        </div>
        <p className="text-[9px] text-slate-500 mt-2 font-mono">Simulando drifts GPS</p>
      </div>

      <div className="bg-slate-900 border border-slate-800/80 p-4 rounded-xl flex flex-col justify-between">
        <span className="text-[9.5px] font-mono text-slate-400 uppercase tracking-widest">Colaboradores</span>
        <div className="mt-2.5 flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-sky-400 font-display">{totalDriversCount}</span>
          <span className="text-slate-500 font-mono text-xs">ativos</span>
        </div>
        <p className="text-[9px] text-slate-500 mt-2 font-mono">Painel de logins liberados</p>
      </div>

      <div className="bg-slate-900 border border-slate-800/80 p-4 rounded-xl flex flex-col justify-between">
        <span className="text-[9.5px] font-mono text-slate-400 uppercase tracking-widest">Alertas de Via</span>
        <div className="mt-2.5 flex items-baseline gap-1.5">
          <span className="text-2xl font-black text-amber-500 font-display">{inMaintenanceCount}</span>
          <span className="text-slate-500 font-mono text-xs">parados / man.</span>
        </div>
        <p className="text-[9px] text-slate-500 mt-2 font-mono">Gerenciamento preventivo</p>
      </div>
    </div>
  );
}
