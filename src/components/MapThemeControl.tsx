import { Navigation } from "lucide-react";
import { Coordinate } from "../types";

interface MapThemeControlProps {
  autoCenter: boolean;
  setAutoCenter: (auto: boolean) => void;
  mapTheme: "dark" | "satellite" | "hybrid";
  setMapTheme: (theme: "dark" | "satellite" | "hybrid") => void;
  origin: Coordinate;
  mapRef: any;
  isNavigating: boolean;
}

export function MapThemeControl({
  autoCenter,
  setAutoCenter,
  mapTheme,
  setMapTheme,
  origin,
  mapRef,
  isNavigating,
}: MapThemeControlProps) {
  return (
    <div className="absolute bottom-[135px] md:bottom-4 right-4 z-10 flex flex-col gap-2 pointer-events-auto">
      
      {/* Auto Recentering floating button indicator */}
      <button
        onClick={() => {
          setAutoCenter(true);
          if (mapRef.current) {
            mapRef.current.setView([origin.lat, origin.lng], isNavigating ? 18 : 14, { animate: true });
          }
        }}
        className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl border transition-all text-xs cursor-pointer font-bold font-mono uppercase tracking-wider ${
          autoCenter 
            ? "bg-purple-600 text-white border-purple-400 shadow shadow-purple-900/60" 
            : "bg-slate-900/90 hover:bg-slate-800 text-slate-300 border-slate-800 shadow"
        }`}
        title="Recentralizar mapa no caminhão automaticamente"
      >
        <Navigation className={`w-4 h-4 ${autoCenter ? "animate-pulse rotate-45" : ""}`} />
        {autoCenter ? "Centrado" : "Livre"}
      </button>

      {/* Map tiles toggling layer */}
      <div className="bg-slate-900/90 backdrop-blur border border-slate-800 p-1.5 rounded-xl shadow-lg flex gap-1">
        <button
          onClick={() => setMapTheme("dark")}
          className={`p-1.5 rounded-lg text-[9px] font-mono uppercase font-bold transition-all cursor-pointer ${mapTheme === "dark" ? "bg-purple-600/30 text-purple-300 border border-purple-500/30" : "text-slate-400 hover:text-slate-200"}`}
          title="Mapa Escuro Vetorial"
        >
          Escuro
        </button>
        <button
          onClick={() => setMapTheme("satellite")}
          className={`p-1.5 rounded-lg text-[9px] font-mono uppercase font-bold transition-all cursor-pointer ${mapTheme === "satellite" ? "bg-purple-600/30 text-purple-300 border border-purple-500/30" : "text-slate-400 hover:text-slate-200"}`}
          title="Eixo de Satélite Real"
        >
          Satélite
        </button>
        <button
          onClick={() => setMapTheme("hybrid")}
          className={`p-1.5 rounded-lg text-[9px] font-mono uppercase font-bold transition-all cursor-pointer ${mapTheme === "hybrid" ? "bg-purple-600/30 text-purple-300 border border-purple-500/30" : "text-slate-400 hover:text-slate-200"}`}
          title="Mapa Rodoviário Clara"
        >
          Rodovias
        </button>
      </div>
    </div>
  );
}
