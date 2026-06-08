import { RouteOption, RouteStep } from "../types";

interface GpsNavigationHudProps {
  isNavigating: boolean;
  activeRoute: RouteOption | undefined;
  steps: RouteStep[] | undefined;
  activeStepIndex: number;
}

export function GpsNavigationHud({
  isNavigating,
  activeRoute,
  steps,
  activeStepIndex,
}: GpsNavigationHudProps) {
  if (!isNavigating || !activeRoute || !steps || !steps[activeStepIndex]) {
    return null;
  }

  const step = steps[activeStepIndex];

  const getManeuverIcon = (instruction = "") => {
    const text = instruction.toLowerCase();
    if (text.includes("esquerda") || text.includes("left")) return "⬅️";
    if (text.includes("direita") || text.includes("right")) return "➡️";
    if (text.includes("retorne") || text.includes("u-turn")) return "↩️";
    if (text.includes("rotatória") || text.includes("roundabout")) return "🔄";
    if (text.includes("chegou") || text.includes("destino") || text.includes("alcançado")) return "🏁";
    if (text.includes("desvio") || text.includes("bloqueio")) return "⚠️";
    return "⬆️";
  };

  const getETAString = () => {
    if (!activeRoute || !activeRoute.duration) return "--:--";
    try {
      const parts = activeRoute.duration.toLowerCase();
      let totalMinutes = 0;
      const hourMatch = parts.match(/(\d+)\s*h/);
      const minMatch = parts.match(/(\d+)\s*min/);
      if (hourMatch) totalMinutes += parseInt(hourMatch[1]) * 60;
      if (minMatch) totalMinutes += parseInt(minMatch[1]);
      if (totalMinutes === 0) totalMinutes = 25;
      const etaDate = new Date();
      etaDate.setMinutes(etaDate.getMinutes() + totalMinutes);
      return etaDate.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "--:--";
    }
  };

  return (
    <div id="gps-floating-navigation-hud" className="absolute top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-lg z-20 bg-slate-900/95 backdrop-blur-md border border-purple-500/40 p-3 rounded-2xl shadow-2xl flex flex-col gap-2 animate-fade-in pointer-events-auto">
      {/* Active Navigation Header with Maneuver and Step */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-purple-900/60 border border-purple-500/30 flex items-center justify-center text-lg shadow-inner select-none shrink-0 animate-bounce" style={{ animationDuration: '3.5s' }}>
          {getManeuverIcon(step.instruction)}
        </div>
        
        <div className="flex-1 min-w-0">
          <span className="text-[9px] font-mono font-bold text-purple-400 uppercase tracking-widest block">PRÓXIMA MANOBRA</span>
          <p className="text-[11.5px] font-display font-bold text-white leading-snug truncate max-w-full">
            {step.instruction}
          </p>
        </div>
        
        {/* Step indicators */}
        <div className="text-right shrink-0">
          <span className="text-[8px] font-mono text-slate-400 block uppercase">Etapa</span>
          <span className="text-[11px] font-mono font-black text-purple-400 block">{activeStepIndex + 1}/{steps.length}</span>
        </div>
      </div>

      {/* Mini Progress bar along the road */}
      <div className="w-full h-1 bg-slate-950/60 rounded-full overflow-hidden">
        <div 
          className="bg-gradient-to-r from-purple-500 via-indigo-400 to-teal-400 h-full rounded-full transition-all duration-300" 
          style={{ width: `${((activeStepIndex + 1) / steps.length) * 100}%` }}
        />
      </div>

      {/* Quick HUD telemetry metrics */}
      <div className="flex items-center justify-between text-[10.5px] font-mono text-slate-300 leading-none">
        <div className="flex items-center gap-1">
          <span className="text-slate-500">Distância:</span>
          <span className="text-white font-black">{step.distance || "N/A"}</span>
        </div>
        <div className="flex items-center gap-1.5 leading-none">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-slate-500">Chegada prevista:</span>
          <span className="text-emerald-400 font-extrabold text-[11px]">{getETAString()}</span>
        </div>
        <div className="hidden sm:flex items-center gap-1">
          <span className="text-slate-500">Restam:</span>
          <span className="text-white font-black">{activeRoute.duration}</span>
        </div>
      </div>
    </div>
  );
}
