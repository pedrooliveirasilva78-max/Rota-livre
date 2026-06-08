import { Sparkles, Play, Pause, AlertTriangle } from "lucide-react";
import ToolbarVeiculos from "./ToolbarVeiculos";
import { RouteOption } from "../types";

interface MobileBottomSheetProps {
  isNavigating: boolean;
  activeRoute: RouteOption | undefined;
  routeOptions: RouteOption[];
  selectedRouteId: string;
  setSelectedRouteId: (id: string) => void;
  activeStepIndex: number;
  setActiveStepIndex: (idx: number) => void;
  isBottomSheetExpanded: boolean;
  setIsBottomSheetExpanded: (expanded: boolean) => void;
  selectedVehicle: string;
  setSelectedVehicle: (veh: string) => void;
  iaCommentary: string;
  incompatibilityAlert: any;
  handleToggleNavigation: () => void;
  savedRoutes: any[];
  isOfflineMode: boolean;
  handleCalculateRoute: (dest: string) => void;
  setIsMobileMapFocused: (val: boolean) => void;
}

export function MobileBottomSheet({
  isNavigating,
  activeRoute,
  routeOptions,
  selectedRouteId,
  setSelectedRouteId,
  activeStepIndex,
  setActiveStepIndex,
  isBottomSheetExpanded,
  setIsBottomSheetExpanded,
  selectedVehicle,
  setSelectedVehicle,
  iaCommentary,
  incompatibilityAlert,
  handleToggleNavigation,
  savedRoutes,
  isOfflineMode,
  handleCalculateRoute,
  setIsMobileMapFocused,
}: MobileBottomSheetProps) {
  return (
    <div 
      className={`md:hidden fixed left-3.5 right-3.5 z-30 bg-slate-950/95 border border-slate-800/80 rounded-3xl shadow-2xl backdrop-blur-xl flex flex-col transition-all duration-300 ease-in-out pointer-events-auto ${
        isNavigating ? "bottom-[14px]" : "bottom-[65px]"
      } ${
        isBottomSheetExpanded ? "max-h-[60vh]" : "max-h-[110px]"
      }`}
    >
      {/* Tap-to-toggle sheet size handle */}
      <button 
        type="button"
        onClick={() => setIsBottomSheetExpanded(!isBottomSheetExpanded)}
        className="w-full py-2.5 flex justify-center items-center cursor-pointer border-b border-slate-900/40 shrink-0"
      >
        <div className="w-12 h-1 bg-slate-800 hover:bg-slate-700 rounded-full transition-all" />
      </button>

      {/* Scrollable main menu parameters list */}
      <div className="flex-1 overflow-y-auto p-4 pt-2.5 scrollbar-none space-y-4 text-left">
        {!activeRoute ? (
          <div className="space-y-3 font-sans">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-purple-400 font-extrabold uppercase tracking-wider font-mono">
                Selecione seu Perfil
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                {selectedVehicle}
              </span>
            </div>
            <ToolbarVeiculos
              selectedVehicle={selectedVehicle}
              onChangeVehicle={setSelectedVehicle}
              compact={true}
            />
            <p className="text-[10.5px] text-slate-450 leading-relaxed text-center font-sans pt-1">
              🔍 Digite o destino no campo superior para traçar a melhor rota adaptada.
            </p>
            
            {isOfflineMode && savedRoutes.length > 0 && (
              <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-850 mx-auto text-left space-y-1.5">
                <span className="text-[9px] font-mono leading-none uppercase tracking-widest text-slate-500 block">Favoritos Offline</span>
                <p className="text-[10px] text-slate-400 leading-normal">Selecione uma rota para carregar salvada localmente:</p>
                <div className="flex flex-col gap-1">
                  {savedRoutes.slice(0, 3).map((r) => (
                    <button
                      key={r.id}
                      onClick={() => {
                        setIsMobileMapFocused(false);
                        handleCalculateRoute(r.destination);
                      }}
                      className="bg-slate-900 border border-slate-800 text-[9px] text-purple-300 hover:text-white px-2 py-1 rounded text-left font-mono truncate"
                    >
                      ➜ {r.destination}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Compact layout summary heading */}
            <div className="flex items-center justify-between gap-3 font-sans">
              <div className="min-w-0 flex-1">
                <h4 className="text-[13px] font-black text-slate-100 font-display tracking-tight flex items-center gap-1.5 truncate">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse flex-shrink-0" />
                  <span>{activeRoute.name}</span>
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5 font-mono">
                  {activeRoute.distance} • <strong className="text-purple-400 font-bold">{activeRoute.duration}</strong>
                </p>
              </div>

              {/* GPS Route Toggle - Premium CTA button */}
              <button
                type="button"
                onClick={handleToggleNavigation}
                className={`py-2 px-3.5 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md ${
                  isNavigating
                    ? "bg-rose-600 hover:bg-rose-555 text-white animate-pulse"
                    : "bg-emerald-600 hover:bg-emerald-555 text-white shadow-emerald-950/20"
                }`}
              >
                {isNavigating ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                <span>{isNavigating ? "PAUSAR" : "INICIAR"}</span>
              </button>
            </div>

            {/* Expandable options menu */}
            {isBottomSheetExpanded && (
              <div className="space-y-4 pt-3.5 border-t border-slate-900 animate-fade-in font-sans">
                
                {/* 1. Vehicle Toggle Scroll in sheet */}
                <div className="space-y-1.5">
                  <span className="text-[9px] font-mono leading-none tracking-widest text-slate-500 uppercase">Perfil Ativo do GPS</span>
                  <ToolbarVeiculos
                    selectedVehicle={selectedVehicle}
                    onChangeVehicle={setSelectedVehicle}
                    compact={true}
                  />
                </div>

                {/* 2. Alternative Route selectors */}
                {routeOptions.length > 1 && (
                  <div className="space-y-2">
                    <span className="text-[9px] font-mono leading-none tracking-widest text-slate-500 uppercase">Selecione Rota de Desvio</span>
                    <div className="grid grid-cols-2 gap-2">
                      {routeOptions.map((opt) => {
                        const isSel = opt.id === selectedRouteId;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setSelectedRouteId(opt.id);
                              setActiveStepIndex(0);
                            }}
                            className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                              isSel
                                ? "bg-purple-900/30 border-purple-500 text-purple-300"
                                : "bg-slate-950 border-slate-850/85 text-slate-450 hover:text-slate-350"
                            }`}
                          >
                            <p className="text-[11px] font-bold truncate leading-none">{opt.name}</p>
                            <p className="text-[9.5px] font-mono mt-1 opacity-70">{opt.distance} • {opt.duration}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 3. AI Copiloto Speech text */}
                <div className="bg-purple-950/20 border border-purple-900/35 p-3 rounded-2xl">
                  <span className="text-[9px] font-bold text-slate-300 font-mono uppercase tracking-widest flex items-center gap-1 mb-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" /> IA Copiloto
                  </span>
                  <p className="text-[11px] text-purple-200/90 leading-relaxed font-sans">{iaCommentary}</p>
                </div>

                {/* 4. Real-time physical restrictions warning */}
                {incompatibilityAlert && (
                  <div className="p-3 bg-red-955/20 border border-red-900/50 rounded-2xl flex items-start gap-2 animate-pulse">
                    <span className="text-sm">⚠️</span>
                    <div className="min-w-0">
                      <h5 className="text-[11px] font-bold text-red-400 uppercase tracking-tight">Bloqueio Físico Regulamentado!</h5>
                      <p className="text-[10px] text-red-200/90 leading-normal mt-0.5">{incompatibilityAlert.reason}</p>
                    </div>
                  </div>
                )}

                {activeRoute.safetyAlerts && activeRoute.safetyAlerts.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-bold font-mono uppercase tracking-wider text-amber-400 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-500" /> Detalhes Físicos de Gabarito
                    </span>
                    <div className="bg-amber-955/15 border border-amber-900/40 rounded-2xl p-3 space-y-1.5">
                      {activeRoute.safetyAlerts.map((alert, i) => (
                        <div key={i} className="flex gap-1.5 items-start text-[10.5px] text-amber-250 leading-normal">
                          <span className="text-amber-500">•</span>
                          <span>{alert}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Scrollable Route steps previews inside Bottom sheet */}
                <div className="space-y-2">
                  <span className="text-[9px] font-mono leading-none tracking-widest text-slate-500 uppercase">Instruções de Manobra</span>
                  <div className="space-y-2 max-h-40 overflow-y-auto scrollbar-none pr-1">
                    {activeRoute.steps.map((step, idx) => {
                      const isAct = idx === activeStepIndex;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveStepIndex(idx)}
                          className={`w-full text-left p-2.5 rounded-xl border flex gap-2 transition-all cursor-pointer ${
                            isAct 
                              ? "bg-purple-950/40 border-purple-500/80 text-purple-300 font-bold shadow shadow-purple-950" 
                              : "bg-slate-950/50 border-slate-900 text-slate-400 hover:text-slate-350"
                          }`}
                        >
                          <span className="text-purple-400 font-mono font-bold text-[10px] bg-slate-900 px-1.5 py-0.5 rounded flex items-center justify-center self-start flex-shrink-0 border border-slate-800">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="text-[11px] leading-snug">{step.instruction}</p>
                            <span className="text-[8.5px] font-mono opacity-50 block mt-0.5">{step.distance}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
