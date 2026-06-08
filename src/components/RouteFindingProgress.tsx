import { Sparkles } from "lucide-react";

interface RouteFindingProgressProps {
  isLoadingRoute: boolean;
  hasRoutes: boolean;
  loadingStepText: string;
  selectedVehicle: string;
}

export function RouteFindingProgress({
  isLoadingRoute,
  hasRoutes,
  loadingStepText,
  selectedVehicle,
}: RouteFindingProgressProps) {
  if (!isLoadingRoute) return null;

  if (!hasRoutes) {
    return (
      <div className="absolute inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex flex-col items-center justify-center text-center p-6 transition-all">
        <div className="space-y-4 max-w-sm">
          <div className="relative w-20 h-20 mx-auto select-none">
            {/* Glowing custom progress spinner */}
            <div className="absolute inset-0 rounded-full border-4 border-purple-900/40"></div>
            <div className="absolute inset-0 rounded-full border-4 border-purple-500 border-t-transparent animate-spin"></div>
            <div className="absolute inset-2 bg-slate-900 rounded-full flex items-center justify-center shadow-lg">
              <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="font-display font-black text-white text-base tracking-tight uppercase">GPS IA Otimizando Rota</h3>
            <p className="text-xs text-slate-400">Processando coordenadas do veículo {selectedVehicle}</p>
          </div>

          <div className="bg-slate-900 border border-slate-800/80 p-3 rounded-xl shadow-inner font-mono text-[10px] text-purple-300 tracking-wide text-left animate-pulse">
            ➜ {loadingStepText}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute top-[80px] left-[16px] md:left-[24px] z-30 bg-slate-900/90 border border-purple-500/30 backdrop-blur-md px-3 py-2 rounded-xl text-xs text-purple-300 font-mono shadow-lg flex items-center gap-2 pointer-events-auto animate-pulse">
      <span className="w-3 h-3 border-2 border-purple-400 border-t-transparent rounded-full animate-spin"></span>
      <span>GPS IA Otimizando Rota ({selectedVehicle})...</span>
    </div>
  );
}
