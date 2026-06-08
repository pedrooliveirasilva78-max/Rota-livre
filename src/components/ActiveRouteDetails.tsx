import { useState, useEffect } from "react";
import { 
  AlertTriangle, 
  MapPin, 
  Navigation, 
  Clock, 
  Play, 
  Pause, 
  ChevronRight, 
  ChevronDown, 
  ChevronUp,
  Compass,
  Sparkles,
  Award,
  Volume2,
  VolumeX
} from "lucide-react";
import { RouteOption } from "../types";

interface ActiveRouteDetailsProps {
  routeOptions: RouteOption[];
  selectedRouteId: string;
  onSelectRouteId: (id: string) => void;
  activeStepIndex: number;
  onChangeStepIndex: (index: number) => void;
  iaCommentary: string;
  vehicle: string;
  isNavigating?: boolean;
  onToggleNavigation?: () => void;
  isVoiceActive?: boolean;
  onToggleVoice?: (v: boolean) => void;
}

export default function ActiveRouteDetails({
  routeOptions,
  selectedRouteId,
  onSelectRouteId,
  activeStepIndex,
  onChangeStepIndex,
  iaCommentary,
  vehicle,
  isNavigating = false,
  onToggleNavigation,
  isVoiceActive = true,
  onToggleVoice,
}: ActiveRouteDetailsProps) {
  const [isMinimized, setIsMinimized] = useState(false);

  const activeRoute = routeOptions.find((r) => r.id === selectedRouteId) || routeOptions[0];

  if (!activeRoute) {
    return (
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl text-center text-slate-400 pointer-events-auto">
        <Compass className="w-10 h-10 text-purple-500 mx-auto mb-3 animate-spin" />
        <p className="font-display font-medium text-slate-200">Defina um destino de viagem</p>
        <p className="text-[11px] text-slate-500 mt-1">Busque um endereço ou cidade acima para receber rotas planejadas para caminhões em tempo real.</p>
      </div>
    );
  }
  // Mobile Minimized HUD View
  if (isMinimized) {
    const currentStep = activeRoute.steps[activeStepIndex];
    return (
      <div className="bg-slate-900/95 backdrop-blur-md border border-purple-500/40 rounded-2xl shadow-xl flex flex-col overflow-hidden animate-fade-in pointer-events-auto max-w-full">
        {/* Minimized Brief Bar */}
        <div className="p-3 bg-gradient-to-r from-purple-950/40 to-slate-900 flex items-center justify-between border-b border-slate-800/60 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-purple-400 animate-pulse flex-shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-slate-100 font-display uppercase tracking-wider block truncate">
                {activeRoute.name} ({activeRoute.duration})
              </span>
              <span className="text-[9px] text-slate-400 block font-mono">
                {activeRoute.distance} • Passo {activeStepIndex + 1}/{activeRoute.steps.length}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Real-time Navigation Toggle Button */}
            {onToggleNavigation && (
              <button
                onClick={onToggleNavigation}
                className={`p-2 rounded-lg text-[9px] font-bold font-mono transition-all flex items-center justify-center gap-1 cursor-pointer ${
                  isNavigating 
                    ? "bg-rose-600 hover:bg-rose-550 text-white animate-pulse" 
                    : "bg-emerald-600 hover:bg-emerald-555 text-white shadow shadow-emerald-900/50"
                }`}
                title={isNavigating ? "Pausar Navegação" : "Iniciar Rota Inteligente"}
              >
                {isNavigating ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
                <span className="hidden sm:inline font-black">{isNavigating ? "PAUSAR" : "INICIAR"}</span>
              </button>
            )}

            {/* Expand button */}
            <button
              onClick={() => setIsMinimized(false)}
              className="bg-slate-800 hover:bg-slate-700 hover:text-white text-purple-300 font-medium px-2 py-1.5 rounded-lg text-[10px] uppercase font-mono flex items-center gap-1 cursor-pointer border border-slate-700/50"
            >
              <span>DETALHES</span> <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/95 backdrop-blur border border-slate-800/80 rounded-2xl shadow-xl flex flex-col max-h-[380px] sm:max-h-[480px] lg:max-h-[640px] overflow-hidden">
      
      {/* 1. Header with IA commentary */}
      <div className="p-4 border-b border-slate-800/60 bg-gradient-to-r from-purple-950/20 to-slate-900">
        <div className="flex items-center gap-1.5 mb-2 flex-wrap">
          <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
          <h3 className="font-display font-bold text-yellow-50 text-xs uppercase tracking-wider">
            Recomendação do GPS IA
          </h3>
          <span className="bg-purple-900/40 border border-purple-800/60 text-purple-300 text-[9px] px-1.5 py-0.5 rounded font-mono ml-auto">
            {vehicle} Mode
          </span>
          {/* Collapse to HUD button */}
          <button
            onClick={() => setIsMinimized(true)}
            className="ml-2 bg-slate-850 hover:bg-slate-800 text-purple-300 hover:text-white font-mono text-[9px] px-2 py-0.5 rounded border border-slate-700/40 flex items-center gap-1 cursor-pointer transition-all"
            title="Recolher para modo navegação HUD"
          >
            <span>HUD</span> <ChevronDown className="w-3 h-3" />
          </button>
        </div>
        <p className="text-[12px] text-purple-200 bg-purple-950/35 border border-purple-900/40 p-2.5 rounded-xl leading-relaxed">
          {iaCommentary}
        </p>
      </div>

      {/* BIG PREMIUM REAL-TIME START/STOP ROUTE NAVIGATION BUTTON */}
      {onToggleNavigation && (
        <div className="bg-slate-950 border-b border-slate-800/80 p-3 flex flex-col gap-2">
          <button
            id="gps-toggle-navigation-btn"
            onClick={onToggleNavigation}
            className={`w-full py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] shadow-lg cursor-pointer ${
              isNavigating
                ? "bg-rose-600 hover:bg-rose-550 text-white shadow-rose-955/45 border border-rose-450/40 animate-pulse"
                : "bg-emerald-600 hover:bg-emerald-555 text-white shadow-[#10b981]/15 border border-emerald-450/40"
            }`}
          >
            {isNavigating ? (
              <>
                <Pause className="w-4 h-4 fill-white animate-spin" style={{ animationDuration: '4s' }} />
                <span>Pausar Navegação em Tempo Real</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Iniciar Rota em Tempo Real</span>
              </>
            )}
          </button>
          
          {/* Option to silence the GPS voice quickly */}
          {onToggleVoice && (
            <button
              onClick={() => onToggleVoice(!isVoiceActive)}
              className={`w-full py-2 px-3 rounded-lg text-[11px] font-bold uppercase transition-all flex items-center justify-center gap-1.5 border cursor-pointer ${
                isVoiceActive
                  ? "bg-slate-900/60 hover:bg-slate-850 text-purple-300 border-purple-500/20 hover:border-purple-500/40"
                  : "bg-purple-950/20 hover:bg-purple-950/40 text-slate-500 border-slate-800"
              }`}
              title={isVoiceActive ? "Silenciar comandos de voz do GPS" : "Ativar comandos de voz do GPS"}
            >
              {isVoiceActive ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-purple-400" />
                  <span>Voz do GPS: Ativa (Silenciar)</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                  <span>Voz do GPS: Silenciada (Ativar)</span>
                </>
              )}
            </button>
          )}

          {isNavigating && (
            <div className="flex items-center justify-between px-1 text-[10px] font-mono text-emerald-400">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                Sincronizando GPS com as ruas...
              </span>
              <span>Passo {activeStepIndex + 1} de {activeRoute.steps.length}</span>
            </div>
          )}
        </div>
      )}

      {/* 2. Route Selector Tabs or Fast Recalculate indicator */}
      {routeOptions.length > 1 && (
        <div className="flex bg-slate-950 border-b border-slate-800/50 p-1 gap-1">
          {routeOptions.map((opt) => {
            const isSelected = opt.id === selectedRouteId;
            return (
              <button
                id={`route-tab-${opt.id}`}
                key={opt.id}
                onClick={() => {
                  onSelectRouteId(opt.id);
                  onChangeStepIndex(0);
                }}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? "bg-purple-600 font-bold text-white shadow"
                    : "bg-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
                }`}
              >
                <Navigation className="w-3.5 h-3.5 rotate-45" />
                <div className="text-left">
                  <p className="leading-3 text-[11px] truncate font-display">{opt.name}</p>
                  <p className={`text-[9px] font-mono leading-none mt-0.5 ${isSelected ? "text-purple-200" : "text-slate-500"}`}>
                    {opt.distance} • {opt.duration}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Scrollable controls */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        
        {/* 3. Safety Alerts Column */}
        {activeRoute.safetyAlerts && activeRoute.safetyAlerts.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[9px] font-bold uppercase tracking-wider font-mono text-amber-400 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-amber-500" /> Alertas da Rota para {vehicle}
            </span>
            <div className="bg-amber-950/20 border border-amber-900/40 rounded-xl p-2.5 space-y-1.5">
              {activeRoute.safetyAlerts.map((alert, i) => (
                <div key={i} className="flex gap-2 items-start text-[11px] text-amber-200/90 leading-normal">
                  <span className="text-amber-500 select-none">•</span>
                  <span>{alert}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. IA Smart recommendation guidelines */}
        {activeRoute.recommendations && activeRoute.recommendations.length > 0 && (
          <div className="bg-gradient-to-br from-indigo-950/25 to-slate-950 border border-indigo-900/20 rounded-xl p-3">
            <div className="flex items-center gap-1.5 mb-2 font-display text-[10px] uppercase font-bold text-indigo-400 tracking-wider">
              <Award className="w-3.5 h-3.5" /> Recomendações Extras da IA
            </div>
            <ul className="text-[11px] text-slate-400 space-y-1.5 leading-relaxed pl-1">
              {activeRoute.recommendations.map((rec, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-indigo-400 font-bold">✓</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

      </div>
    </div>
  );
}
