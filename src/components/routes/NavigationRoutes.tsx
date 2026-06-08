import React from "react";
import { Search, X, ArrowRight, CheckCircle, Sparkles, Navigation2 } from "lucide-react";
import InteractiveMap from "../InteractiveMap";
import ToolbarVeiculos from "../ToolbarVeiculos";
import ActiveRouteDetails from "../ActiveRouteDetails";
import { MobileBottomSheet } from "../MobileBottomSheet";
import { RouteFindingProgress } from "../RouteFindingProgress";

interface NavigationRoutesProps {
  isVisible: boolean;
  isOfflineMode: boolean;
  destinationTxt: string;
  setDestinationTxt: (text: string) => void;
  destinationCoords: any;
  setDestinationCoords: any;
  suggestions: any[];
  showSuggestions: boolean;
  setShowSuggestions: (show: boolean) => void;
  handleCalculateRoute: any;
  gpsPermissionStatus: string;
  solicitarLocalizacao: () => void;
  selectedVehicle: string;
  setSelectedVehicle: (vehicle: string) => void;
  activeFleetId: string | null;
  setActiveFleetId: (id: string | null) => void;
  fleetList: any[];
  driversList: any[];
  incompatibilityAlert: any;
  routeOptions: any[];
  selectedRouteId: string;
  setSelectedRouteId: (id: string) => void;
  activeStepIndex: number;
  setActiveStepIndex: (index: number) => void;
  iaCommentary: string;
  isVoiceActive: boolean;
  setIsVoiceActive: (active: boolean) => void;
  isNavigating: boolean;
  activeRoute: any;
  handleToggleNavigation: () => void;
  handleMapClick: (coord: any) => void;
  realSpeed: number;
  isLoadingRoute: boolean;
  loadingStepText: string;
  routeFilteredIncidents: any[];
  incidents: any[];
  savedRoutes: any[];
  origin: any;
  setOrigin: (coord: any) => void;
  communityToast: string | null;
}

export function NavigationRoutes({
  isVisible,
  isOfflineMode,
  destinationTxt,
  setDestinationTxt,
  destinationCoords,
  setDestinationCoords,
  suggestions,
  showSuggestions,
  setShowSuggestions,
  handleCalculateRoute,
  gpsPermissionStatus,
  solicitarLocalizacao,
  selectedVehicle,
  setSelectedVehicle,
  activeFleetId,
  setActiveFleetId,
  fleetList,
  driversList,
  incompatibilityAlert,
  routeOptions,
  selectedRouteId,
  setSelectedRouteId,
  activeStepIndex,
  setActiveStepIndex,
  iaCommentary,
  isVoiceActive,
  setIsVoiceActive,
  isNavigating,
  activeRoute,
  handleToggleNavigation,
  handleMapClick,
  realSpeed,
  isLoadingRoute,
  loadingStepText,
  routeFilteredIncidents,
  incidents,
  savedRoutes,
  origin,
  setOrigin,
  communityToast,
}: NavigationRoutesProps) {
  const [showArrivalModal, setShowArrivalModal] = React.useState(false);

  // Auto trigger arrival modal when reaching destination
  React.useEffect(() => {
    if (activeRoute && activeStepIndex === activeRoute.steps.length - 1 && isNavigating) {
      setShowArrivalModal(true);
    }
  }, [activeStepIndex, activeRoute, isNavigating]);

  if (!isVisible) return null;

  return (
    <div id="tab-interactive-map-container" className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
      {/* Destination Floating Search bar */}
      <div id="search-address-bar" className="absolute top-4 left-4 right-4 z-40 max-w-md bg-slate-950/90 hover:bg-slate-950 border border-slate-800/80 backdrop-blur-xl rounded-2xl p-2.5 shadow-2xl space-y-2 pointer-events-auto transition-all">
        <div className="flex items-center gap-2 relative">
          <div className="p-1 text-slate-400 flex-shrink-0">
            <Search className="w-4 h-4" />
          </div>
          <div className="relative flex-1 flex items-center">
            <input
              id="search-address-input"
              type="text"
              value={destinationTxt}
              onChange={(e) => {
                setDestinationTxt(e.target.value);
                setShowSuggestions(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setShowSuggestions(false);
                  handleCalculateRoute(destinationTxt);
                }
              }}
              placeholder="Pesquisar cidade ou rua (ex: Uberlândia)..."
              className="w-full bg-transparent text-slate-100 text-xs focus:outline-none placeholder-slate-500 pr-6"
            />
            
            {destinationTxt && (
              <button
                type="button"
                onClick={() => {
                  setDestinationTxt("");
                  setDestinationCoords(null);
                  setShowSuggestions(false);
                }}
                className="absolute right-1 text-slate-400 hover:text-white p-0.5 cursor-pointer rounded-full hover:bg-slate-800 transition-all"
                title="Limpar Pesquisa"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {destinationTxt.trim() && (
            <button
              type="button"
              id="search-calculate-btn"
              onClick={() => {
                setShowSuggestions(false);
                handleCalculateRoute(destinationTxt);
              }}
              className="p-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white cursor-pointer transition-all active:scale-95 flex items-center justify-center border border-purple-500/20 shadow-md shadow-purple-900/40 shrink-0"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {/* GPS dot */}
          <div className="flex gap-1.5 items-center mr-1 flex-shrink-0">
            {isOfflineMode && (
              <span className="text-[8px] font-mono font-bold text-amber-500 bg-amber-950/40 border border-amber-800/40 px-1.5 py-0.5 rounded">
                OFFLINE
              </span>
            )}
            
            <button
              type="button"
              id="gps-trigger-btn"
              onClick={solicitarLocalizacao}
              className={`w-2.5 h-2.5 rounded-full border border-slate-950 shadow-md ${
                gpsPermissionStatus === "concedido" 
                  ? "bg-emerald-500 animate-pulse" 
                  : gpsPermissionStatus === "solicitando" 
                    ? "bg-amber-400 animate-ping" 
                    : "bg-red-500"
              }`}
              title={gpsPermissionStatus === "concedido" ? "GPS ativo" : "Clique para permitir GPS"}
            />
          </div>
        </div>

        {/* Autocomplete list dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div id="search-autocomplete-list" className="w-full max-h-56 overflow-y-auto bg-slate-950 border border-slate-800 rounded-xl divide-y divide-slate-900 scrollbar-thin text-left">
            {suggestions.map((item, idx) => (
              <button
                key={`${item.displayName}-${idx}`}
                type="button"
                onClick={() => {
                  setDestinationTxt(item.displayName);
                  setDestinationCoords({ lat: item.lat, lng: item.lng });
                  setShowSuggestions(false);
                  handleCalculateRoute(item.displayName, false, undefined, undefined, undefined, { lat: item.lat, lng: item.lng });
                }}
                className="w-full px-3.5 py-2.5 text-xs text-slate-300 hover:text-white hover:bg-purple-900/10 cursor-pointer flex items-center justify-between transition-all"
              >
                <span className="truncate pr-2 font-medium">{item.displayName}</span>
                <span className="text-[8px] px-1.5 py-0.5 rounded font-mono font-bold uppercase bg-slate-900 text-slate-500 border border-slate-800">
                  {item.typeLabel}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Sidebar Route Steps (Desktop viewports only) */}
      <div className="hidden md:flex w-[380px] bg-slate-900/90 border-r border-slate-800 h-full overflow-y-auto z-10 flex-col pointer-events-auto shrink-0 relative">
        <div className="p-3 border-b border-slate-800/80 bg-slate-905 flex-shrink-0">
          <span className="text-[9px] font-mono font-black text-slate-500 uppercase tracking-widest block mb-1">Selecione Seu Veículo</span>
          <ToolbarVeiculos
            selectedVehicle={selectedVehicle}
            onChangeVehicle={setSelectedVehicle}
          />
          {activeFleetId && (
            <div className="mt-2 text-[9px] font-mono text-purple-400 bg-purple-950/20 px-2 py-1.5 rounded border border-purple-900/50 flex justify-between items-center">
              <span>🚛 Frota Ativa: <strong>{fleetList.find(f => f.id === activeFleetId)?.nome}</strong></span>
              <button 
                onClick={() => setActiveFleetId(null)}
                className="text-[8px] font-bold underline uppercase text-slate-500 hover:text-slate-300 cursor-pointer ml-1"
              >
                Liberar
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-4">
          {incompatibilityAlert && (
            <div className="p-3 bg-red-950/40 border border-red-850/60 rounded-xl space-y-2 animate-pulse shadow-lg shadow-red-500/5">
              <div className="flex items-start gap-2">
                <span className="text-sm">⚠️</span>
                <div className="space-y-0.5">
                  <h4 className="text-[11px] font-bold text-red-400 uppercase tracking-tight">
                    Bloqueio Crítico p/ {incompatibilityAlert.vehicleName}!
                  </h4>
                  <p className="text-[10px] text-red-200 leading-normal">
                    {incompatibilityAlert.reason}
                  </p>
                </div>
              </div>
            </div>
          )}

          {routeOptions.length > 0 ? (
            <ActiveRouteDetails
              routeOptions={routeOptions}
              selectedRouteId={selectedRouteId}
              onSelectRouteId={setSelectedRouteId}
              activeStepIndex={activeStepIndex}
              onChangeStepIndex={setActiveStepIndex}
              iaCommentary={iaCommentary}
              vehicle={selectedVehicle}
              isNavigating={isNavigating}
              onToggleNavigation={handleToggleNavigation}
              isVoiceActive={isVoiceActive}
              onToggleVoice={setIsVoiceActive}
            />
          ) : (
            <div className="text-center py-10 space-y-4 font-sans select-none">
              <div className="w-12 h-12 rounded-full bg-slate-950 border border-slate-850 flex items-center justify-center text-purple-400 mx-auto shadow-inner animate-pulse">
                <Navigation2 className="w-6 h-6 rotate-45" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-medium text-slate-300 text-xs uppercase tracking-wider">
                  Destino Pendente
                </h3>
                <p className="text-[11px] text-slate-500 max-w-[240px] mx-auto leading-relaxed">
                  Digite o endereço do destino na barra de pesquisa no topo do mapa para iniciar.
                </p>
              </div>
              
              {isOfflineMode && savedRoutes.length > 0 && (
                <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-850 max-w-[250px] mx-auto text-left space-y-1.5">
                  <span className="text-[9px] font-mono leading-none uppercase tracking-widest text-slate-500 block">Dica Modo Offline</span>
                  <div className="flex flex-col gap-1">
                    {savedRoutes.slice(0, 3).map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setDestinationTxt(r.destination);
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
          )}
        </div>
      </div>

      {/* Leaflet Map Canvas Area */}
      <div className="flex-1 h-full w-full relative z-0">
        <InteractiveMap
          origin={origin}
          destinationCoords={destinationCoords}
          polyCoords={activeRoute ? activeRoute.coordinates : []}
          vehicle={selectedVehicle}
          steps={activeRoute ? activeRoute.steps : []}
          activeStepIndex={activeStepIndex}
          onClickMap={handleMapClick}
          incidents={routeFilteredIncidents}
          isNavigating={isNavigating}
          routeOptions={routeOptions}
          selectedRouteId={selectedRouteId}
          onSelectRouteId={setSelectedRouteId}
          incompatibilityAlert={incompatibilityAlert}
          fleetList={fleetList}
          driversList={driversList}
          onToggleNavigation={handleToggleNavigation}
          realSpeed={realSpeed}
        />

        {/* Mobile Bottom Control Panel Sheet */}
        <MobileBottomSheet
          isNavigating={isNavigating}
          activeRoute={activeRoute}
          routeOptions={routeOptions}
          selectedRouteId={selectedRouteId}
          setSelectedRouteId={setSelectedRouteId}
          activeStepIndex={activeStepIndex}
          setActiveStepIndex={setActiveStepIndex}
          isBottomSheetExpanded={false}
          setIsBottomSheetExpanded={() => {}}
          selectedVehicle={selectedVehicle}
          setSelectedVehicle={setSelectedVehicle}
          iaCommentary={iaCommentary}
          incompatibilityAlert={incompatibilityAlert}
          handleToggleNavigation={handleToggleNavigation}
          savedRoutes={savedRoutes}
          isOfflineMode={isOfflineMode}
          handleCalculateRoute={handleCalculateRoute}
          setIsMobileMapFocused={() => {}}
        />

        {/* Route Finder Progress tracker overlay on search */}
        <RouteFindingProgress
          isLoadingRoute={isLoadingRoute}
          hasRoutes={routeOptions.length > 0}
          loadingStepText={loadingStepText}
          selectedVehicle={selectedVehicle}
        />
      </div>

      {/* Arrival dialog */}
      {showArrivalModal && activeRoute && (
        <div className="absolute inset-x-0 bottom-12 mr-auto ml-auto z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-purple-500/40 p-6 rounded-2xl max-w-sm w-full text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto shadow-lg">
              <CheckCircle className="w-8 h-8" />
            </div>
            <div className="space-y-1.5 font-sans text-stone-200">
              <h3 className="font-display font-black text-white text-md uppercase text-center tracking-wide">Chegou ao Destino!</h3>
              <p className="text-xs text-slate-400 text-center leading-normal">
                Sua viagem para <strong>{destinationTxt}</strong> foi concluída com viabilidade estrutural.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowArrivalModal(false)}
              className="w-full bg-purple-600 hover:bg-purple-550 border border-purple-400/40 text-white font-mono text-xs uppercase font-extrabold py-2.5 rounded-xl cursor-pointer transition-all"
            >
              Finalizar Viagem
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
