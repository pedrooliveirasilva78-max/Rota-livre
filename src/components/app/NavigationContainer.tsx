import React from "react";
import { SidebarDesktop } from "../SidebarDesktop";
import RotaLivreLogo from "../RotaLivreLogo";
import { Map as MapIcon, User as UserIcon, Truck as TruckIcon, Megaphone } from "lucide-react";

interface NavigationContainerProps {
  currentTabIndex: number;
  setCurrentTabIndex: (index: number) => void;
  fleetListLength: number;
  alertsCount: number;
  userName: string;
  isOfflineMode: boolean;
  isNavigating: boolean;
  onActivateSplash: () => void;
  children: React.ReactNode;
}

export function NavigationContainer({
  currentTabIndex,
  setCurrentTabIndex,
  fleetListLength,
  alertsCount,
  userName,
  isOfflineMode,
  isNavigating,
  onActivateSplash,
  children,
}: NavigationContainerProps) {
  return (
    <div className="flex h-screen w-screen bg-slate-950 font-sans tracking-tight leading-none overflow-hidden select-none">
      
      {/* Desktop Sidebar Layout */}
      <SidebarDesktop
        currentTabIndex={currentTabIndex}
        setCurrentTabIndex={setCurrentTabIndex}
        fleetCount={fleetListLength}
        alertsCount={alertsCount}
        userName={userName}
        onActivateSplash={onActivateSplash}
      />

      {/* Main Body Column */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-950 relative">
        
        {/* Responsive Mobile Top Header */}
        <header className={`md:hidden flex items-center justify-between px-4 py-2.5 bg-slate-950 border-b border-slate-900 z-10 transition-all duration-300 ease-in-out ${isNavigating ? "h-0 py-0 opacity-0 overflow-hidden border-none" : "h-11"}`}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-slate-950 border border-purple-500/20 p-0.5 flex items-center justify-center text-white">
              <RotaLivreLogo onlySymbol={true} />
            </div>
            <h1 className="font-display font-black text-slate-100 text-xs uppercase tracking-wider italic">
              Rota <span className="text-[#4cd137]">Livre</span> 🚚
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-[8px] font-mono font-bold uppercase py-0.5 px-2 rounded border animate-pulse ${
              isOfflineMode 
                ? "bg-amber-950/40 border-amber-500/30 text-amber-500" 
                : "bg-purple-950/40 border-purple-500/30 text-purple-400"
            }`}>
              {isOfflineMode ? "OFFLINE ACTIVE" : "ONLINE IA"}
            </span>
          </div>
        </header>

        {/* Content Pane */}
        {children}

        {/* Mobile Tab Footer Bar */}
        <footer className={`md:hidden flex bg-slate-900 border-t border-slate-800/80 p-1 justify-around items-center z-20 flex-shrink-0 transition-all duration-300 ease-in-out ${isNavigating ? "h-0 py-0 opacity-0 overflow-hidden border-none" : "h-14"}`}>
          <button
            id="mobile-tab-map"
            onClick={() => setCurrentTabIndex(0)}
            className={`flex flex-col items-center gap-1 p-2 text-center flex-1 cursor-pointer transition-all ${
              currentTabIndex === 0 ? "text-purple-400" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <MapIcon className="w-5 h-5" />
            <span className="text-[9px] font-bold font-display uppercase tracking-wider">Mapa</span>
          </button>

          <button
            id="mobile-tab-alerts"
            onClick={() => setCurrentTabIndex(3)}
            className={`flex flex-col items-center gap-1 p-2 text-center flex-1 cursor-pointer transition-all ${
              currentTabIndex === 3 ? "text-purple-400" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <div className="relative">
              <Megaphone className="w-5 h-5" />
              {alertsCount > 0 && (
                <span className="absolute -top-1 -right-2 bg-amber-500 text-slate-950 font-extrabold rounded-full w-3.5 h-3.5 text-[7px] flex items-center justify-center border border-slate-900">
                  {alertsCount}
                </span>
              )}
            </div>
            <span className="text-[9px] font-bold font-display uppercase tracking-wider">Alertas</span>
          </button>

          <button
            id="mobile-tab-account"
            onClick={() => setCurrentTabIndex(1)}
            className={`flex flex-col items-center gap-1 p-2 text-center flex-1 cursor-pointer transition-all ${
              currentTabIndex === 1 ? "text-purple-400" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <UserIcon className="w-5 h-5" />
            <span className="text-[9px] font-bold font-display uppercase tracking-wider">Conta</span>
          </button>

          <button
            id="mobile-tab-fleet"
            onClick={() => setCurrentTabIndex(2)}
            className={`flex flex-col items-center gap-1 p-2 text-center flex-1 cursor-pointer transition-all ${
              currentTabIndex === 2 ? "text-purple-400" : "text-slate-500 hover:text-slate-300"
            }`}
          >
            <div className="relative">
              <TruckIcon className="w-5 h-5" />
              {fleetListLength > 0 && (
                <span className="absolute -top-1 -right-2 bg-purple-600 text-white font-bold rounded-full w-3 h-3 text-[7px] flex items-center justify-center">
                  {fleetListLength}
                </span>
              )}
            </div>
            <span className="text-[9px] font-bold font-display uppercase tracking-wider">Frota</span>
          </button>
        </footer>

      </main>
    </div>
  );
}
