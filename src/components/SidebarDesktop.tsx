import { 
  Map as MapIcon, 
  User as UserIcon, 
  Truck as TruckIcon, 
  Megaphone 
} from "lucide-react";
import RotaLivreLogo from "./RotaLivreLogo";

interface SidebarDesktopProps {
  currentTabIndex: number;
  setCurrentTabIndex: (index: number) => void;
  fleetCount: number;
  alertsCount: number;
  userName: string;
  onActivateSplash: () => void;
}

export function SidebarDesktop({
  currentTabIndex,
  setCurrentTabIndex,
  fleetCount,
  alertsCount,
  userName,
  onActivateSplash,
}: SidebarDesktopProps) {
  return (
    <aside className="hidden md:flex flex-col w-20 border-r border-slate-900 bg-slate-900 justify-between py-6 items-center flex-shrink-0">
      <div className="space-y-8 text-center flex flex-col items-center">
        {/* Main Logo icon */}
        <div 
          className="w-12 h-12 rounded-2xl bg-slate-950 border border-purple-500/30 p-1 flex items-center justify-center text-white shadow-lg shadow-purple-600/10 cursor-pointer" 
          onClick={onActivateSplash} 
          title="Ativar Splash Screen de Boas-Vindas"
        >
          <RotaLivreLogo onlySymbol={true} />
        </div>

        <nav className="flex flex-col gap-6">
          <button
            id="sidebar-btn-map"
            onClick={() => setCurrentTabIndex(0)}
            className={`p-3 rounded-xl transition-all relative group cursor-pointer ${
              currentTabIndex === 0 
                ? "bg-purple-900/40 text-purple-400 border border-purple-800/80" 
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
            }`}
          >
            <MapIcon className="w-5 h-5" />
            <span className="absolute left-20 hidden group-hover:block bg-slate-950 px-2 py-1 text-[10px] rounded border border-slate-800 whitespace-nowrap z-50">
              Mapa GPS
            </span>
          </button>

          <button
            id="sidebar-btn-account"
            onClick={() => setCurrentTabIndex(1)}
            className={`p-3 rounded-xl transition-all relative group cursor-pointer ${
              currentTabIndex === 1 
                ? "bg-purple-900/40 text-purple-400 border border-purple-800/80" 
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
            }`}
          >
            <UserIcon className="w-5 h-5" />
            <span className="absolute left-20 hidden group-hover:block bg-slate-950 px-2 py-1 text-[10px] rounded border border-slate-800 whitespace-nowrap z-50">
              Configurações
            </span>
          </button>

          <button
            id="sidebar-btn-fleet"
            onClick={() => setCurrentTabIndex(2)}
            className={`p-3 rounded-xl transition-all relative group cursor-pointer ${
              currentTabIndex === 2 
                ? "bg-purple-900/40 text-purple-400 border border-purple-800/80" 
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
            }`}
          >
            <div className="relative">
              <TruckIcon className="w-5 h-5" />
              {fleetCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-purple-600 text-white font-bold rounded-full w-3 h-3 text-[8px] flex items-center justify-center">
                  {fleetCount}
                </span>
              )}
            </div>
            <span className="absolute left-20 hidden group-hover:block bg-slate-950 px-2 py-1 text-[10px] rounded border border-slate-800 whitespace-nowrap z-50">
              Gestão de Frota / Premium
            </span>
          </button>

          <button
            id="sidebar-btn-alerts"
            onClick={() => setCurrentTabIndex(3)}
            className={`p-3 rounded-xl transition-all relative group cursor-pointer ${
              currentTabIndex === 3 
                ? "bg-purple-900/40 text-purple-400 border border-purple-800/80" 
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
            }`}
          >
            <div className="relative">
              <Megaphone className="w-5 h-5" />
              {alertsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-500 text-slate-950 font-extrabold rounded-full w-3.5 h-3.5 text-[8px] flex items-center justify-center border border-slate-900">
                  {alertsCount}
                </span>
              )}
            </div>
            <span className="absolute left-20 hidden group-hover:block bg-slate-950 px-2 py-1 text-[10px] rounded border border-slate-800 whitespace-nowrap z-50">
              Relatar Ocorrências (IA)
            </span>
          </button>
        </nav>
      </div>

      {/* User initials bubble bottom info */}
      <div className="text-center font-display select-none">
        <span className="text-[10px] font-mono font-bold text-purple-500 uppercase tracking-wider block mb-1">PRO</span>
        <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700/85 flex items-center justify-center text-slate-300 text-xs font-bold font-display select-none">
          {userName.slice(0, 2).toUpperCase()}
        </div>
      </div>
    </aside>
  );
}
