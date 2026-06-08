import { Sparkles, Play, Pause } from "lucide-react";
import { Coordinate } from "../types";
import RotaLivreLogo from "./RotaLivreLogo";

interface GpsIAAssistantPanelProps {
  isNavigating: boolean;
  vehicle: string;
  destinationCoords: Coordinate | null;
  realSpeed: number;
  incompatibilityAlert: any;
  hasIncidents: boolean;
  onToggleNavigation?: () => void;
}

export function GpsIAAssistantPanel({
  isNavigating,
  vehicle,
  destinationCoords,
  realSpeed,
  incompatibilityAlert,
  hasIncidents,
  onToggleNavigation,
}: GpsIAAssistantPanelProps) {
  return (
    <div className="hidden md:flex absolute top-4 left-4 z-10 flex flex-col gap-2.5 pointer-events-none md:max-w-xs">
      
      {/* GPS Sensor Active Tracking HUD */}
      <div className="bg-slate-900/90 backdrop-blur border border-slate-800 p-2.5 rounded-xl shadow-xl pointer-events-auto flex items-center gap-3">
        <div className="w-6 h-6 flex-shrink-0 flex items-center justify-center bg-slate-950 border border-purple-500/30 p-0.5 rounded-lg">
          <RotaLivreLogo onlySymbol={true} />
        </div>
        <div className="font-mono text-left select-none">
          <p className="text-[9.5px] font-black text-slate-200 uppercase tracking-wider flex items-center gap-1.5 leading-none shadow-none">
            {isNavigating ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
                <span>Navegação Ativa</span>
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>GPS Pronto</span>
              </>
            )}
          </p>
          <p className="text-[8px] text-slate-400 mt-1 leading-none font-sans">
            MODO: {vehicle.toUpperCase()} {destinationCoords ? "• ROTA SELECIONADA" : ""}
          </p>
        </div>
      </div>

      {/* Real-time Truck Speedometer HUD (When navigating) */}
      {isNavigating && (
        <div className="bg-slate-950/90 backdrop-blur border border-purple-500/30 p-2.5 rounded-xl shadow-xl pointer-events-auto flex flex-col gap-1 w-28 select-none">
          <p className="text-[8px] font-mono text-purple-400 tracking-wider">VELOCIDADE REAL</p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-black font-display text-slate-100">{realSpeed}</span>
            <span className="text-[10px] font-mono font-bold text-slate-500">km/h</span>
          </div>
          <div className="w-full bg-slate-900 h-1 rounded overflow-hidden">
            <div className="h-full bg-purple-500 rounded" style={{ width: `${Math.min(100, (realSpeed / 90) * 100)}%` }}></div>
          </div>
        </div>
      )}

      {/* Dynamic Contextual IA Copiloto Assistant Panel */}
      <div className="bg-slate-905/95 backdrop-blur border border-purple-500/20 p-3 rounded-xl shadow-xl pointer-events-auto flex flex-col gap-1.5 max-w-[210px] sm:max-w-[240px] text-left select-none animate-fade-in">
        <div className="flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
          <span className="text-[9px] font-bold font-mono text-slate-200 uppercase tracking-widest">IA COPILOTO</span>
          <span className="bg-purple-950 text-[7px] text-purple-300 font-bold px-1 py-0.2 rounded border border-purple-800/40 ml-auto uppercase tracking-tighter">BETA</span>
        </div>
        
        <p className="text-[10px] text-slate-300 leading-normal font-sans">
          {incompatibilityAlert && incompatibilityAlert.blocked ? (
            <span className="text-red-300 font-medium">⚠️ Rota alterada por restrição física! Gabarito inadequado detectado. Recalculando alternativa segura.</span>
          ) : isNavigating && hasIncidents ? (
            <span className="text-amber-300">🛡️ Trecho com alerta confirmado pela comunidade! Fique alerta a anomalias na pista a poucos minutos.</span>
          ) : isNavigating ? (
            <span className="text-teal-300">🛣️ Rota inteligente ativa. Trajeto econômico estabilizado. Sugestão de parada segura daqui a 25km.</span>
          ) : destinationCoords ? (
            <span className="text-purple-300">📝 Sentido das vias verificado em tempo real. Toque abaixo para guiar com suporte IA.</span>
          ) : (
            <span className="text-slate-400">🧭 Pronto para partida. Digite um endereço para traçar caminhos com desvios automáticos de gabarito.</span>
          )}
        </p>

        {destinationCoords && onToggleNavigation && (
          <button
            onClick={onToggleNavigation}
            id="map-floating-gps-start-btn"
            className={`w-full mt-1.5 py-2 px-3 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all active:scale-[0.97] cursor-pointer shadow-md ${
              isNavigating
                ? "bg-rose-600 hover:bg-rose-555 text-white shadow-rose-900/30 animate-pulse border border-rose-500/20"
                : "bg-emerald-600 hover:bg-emerald-555 text-white shadow-emerald-900/30 border border-emerald-500/20"
            }`}
          >
            {isNavigating ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-white" />
                <span>Pausar Rota GPS</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Iniciar Rota GPS</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
