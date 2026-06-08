import React from "react";
import { Sparkles } from "lucide-react";
import { SupabaseProfile } from "../../services/supabase";

// Imported Modular Routes Subcomponents
import { NavigationRoutes } from "../routes/NavigationRoutes";
import { PremiumRoutes } from "../routes/PremiumRoutes";
import { FleetRoutes } from "../routes/FleetRoutes";
import { PublicRoutes } from "../routes/PublicRoutes";

interface AppRouterProps {
  currentTabIndex: number;
  setCurrentTabIndex: (index: number) => void;
  isOfflineMode: boolean;
  setIsOfflineMode: (mode: boolean) => void;

  // Search and Suggestions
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

  // Selected Vehicle/Fleet Specs
  selectedVehicle: string;
  setSelectedVehicle: (vehicle: string) => void;
  activeFleetId: string | null;
  setActiveFleetId: (id: string | null) => void;
  fleetList: any[];
  driversList: any[];
  vehicleLimit: number;
  activityLogs: any[];

  // Route calculation outputs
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
  incompatibilityAlert: any;
  realSpeed: number;
  isLoadingRoute: boolean;
  loadingStepText: string;

  // Incidents
  routeFilteredIncidents: any[];
  incidents: any[];
  setIncidents: React.Dispatch<React.SetStateAction<any[]>>;
  handleVoteIncident: (id: string) => void;
  handleDownvoteIncident: (id: string) => void;
  verifiedAlertsCount: number;
  setVerifiedAlertsCount: React.Dispatch<React.SetStateAction<number>>;

  // Account
  userName: string;
  onUpdateUserName: (name: string) => void;
  userReputation: any;
  savedRoutes: any[];
  travelHistory: any[];
  deleteSavedRoute: (id: string) => void;
  isMapDownloaded: boolean;
  isDownloadingMap: boolean;
  downloadProgress: number;
  downloadOfflineMap: () => void;
  removeDownloadedMap: () => void;
  downloadedRegionIds: string[];
  activeDownloadingRegionId: string | null;
  downloadOfflineMapRegionByDetails: (regionId: string) => void;
  removeDownloadedRegionMap: (id: string) => void;
  clearAllOfflineCaches: any;
  approxStorageUsage: string;
  pendingSyncIncidents: number;

  // Auth / session states
  sessionUser: SupabaseProfile | null;
  onOpenAuthModal: (reason: string) => void;
  handleLogout: () => void;
  checkAuthGate: (feature: string, actionReason: string) => boolean;
  onAddFleetVehicle: (v: any) => void;
  onRemoveFleetVehicle: (id: string) => void;
  onAddDriver: (name: string, username: string, pwd: string, phone?: string, cnh?: string) => void;
  onRemoveDriver: (id: string) => void;
  onToggleDriverStatus: (id: string) => void;
  onResetDriverPwd: (id: string, newPwd: string) => void;
  onAssignDriverToVehicle: (dId: string, vId: string | null) => void;
  onUpgradePlan: (planId: any) => void;
  clearAllFleetLogs: () => void;
  setOrigin: (coord: any) => void;
  origin: any;

  // UI toast
  communityToast: string | null;
  setCommunityToast: (toast: string | null) => void;
}

export function AppRouter(props: AppRouterProps) {
  const { currentTabIndex, setCurrentTabIndex, communityToast } = props;

  return (
    <>
      {/* Dynamic community alerts toast feed banner */}
      {communityToast && (
        <div className="absolute top-[80px] md:top-[16px] left-1/2 -translate-x-1/2 z-50 w-11/12 max-w-lg bg-slate-950/95 border border-amber-500/40 backdrop-blur-xl p-3 rounded-2xl shadow-2xl flex items-start gap-2.5 animate-bounce text-left pointer-events-auto">
          <div className="bg-amber-500/10 p-1.5 rounded-lg border border-amber-500/20 text-amber-400 flex-shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-mono font-black text-amber-400 uppercase tracking-widest block font-sans">Consenso da Estrada</span>
            <p className="text-slate-200 text-xs mt-0.5 font-medium leading-relaxed font-sans">
              {communityToast}
            </p>
          </div>
        </div>
      )}

      {/* TAB 0: MAP VIEWPORT - Decoupled Navigation Routing */}
      <NavigationRoutes
        isVisible={currentTabIndex === 0}
        isOfflineMode={props.isOfflineMode}
        destinationTxt={props.destinationTxt}
        setDestinationTxt={props.setDestinationTxt}
        destinationCoords={props.destinationCoords}
        setDestinationCoords={props.setDestinationCoords}
        suggestions={props.suggestions}
        showSuggestions={props.showSuggestions}
        setShowSuggestions={props.setShowSuggestions}
        handleCalculateRoute={props.handleCalculateRoute}
        gpsPermissionStatus={props.gpsPermissionStatus}
        solicitarLocalizacao={props.solicitarLocalizacao}
        selectedVehicle={props.selectedVehicle}
        setSelectedVehicle={props.setSelectedVehicle}
        activeFleetId={props.activeFleetId}
        setActiveFleetId={props.setActiveFleetId}
        fleetList={props.fleetList}
        driversList={props.driversList}
        incompatibilityAlert={props.incompatibilityAlert}
        routeOptions={props.routeOptions}
        selectedRouteId={props.selectedRouteId}
        setSelectedRouteId={props.setSelectedRouteId}
        activeStepIndex={props.activeStepIndex}
        setActiveStepIndex={props.setActiveStepIndex}
        iaCommentary={props.iaCommentary}
        isVoiceActive={props.isVoiceActive}
        setIsVoiceActive={props.setIsVoiceActive}
        isNavigating={props.isNavigating}
        activeRoute={props.activeRoute}
        handleToggleNavigation={props.handleToggleNavigation}
        handleMapClick={props.handleMapClick}
        realSpeed={props.realSpeed}
        isLoadingRoute={props.isLoadingRoute}
        loadingStepText={props.loadingStepText}
        routeFilteredIncidents={props.routeFilteredIncidents}
        incidents={props.incidents}
        savedRoutes={props.savedRoutes}
        origin={props.origin}
        setOrigin={props.setOrigin}
        communityToast={communityToast}
      />

      {/* TAB 1: USER PREFERENCES ACCOUNT TAB - Decoupled Premium Configuration Routing */}
      <PremiumRoutes
        isVisible={currentTabIndex === 1}
        onBackToMap={() => setCurrentTabIndex(0)}
        userName={props.userName}
        onUpdateUserName={props.onUpdateUserName}
        userReputation={props.userReputation}
        verifiedAlertsCount={props.verifiedAlertsCount}
        setVerifiedAlertsCount={props.setVerifiedAlertsCount}
        setCommunityToast={props.setCommunityToast}
        isVoiceActive={props.isVoiceActive}
        setIsVoiceActive={props.setIsVoiceActive}
        isOfflineMode={props.isOfflineMode}
        checkAuthGate={props.checkAuthGate}
        setIsOfflineMode={props.setIsOfflineMode}
        fleetCount={props.fleetList.length}
        isMapDownloaded={props.isMapDownloaded}
        isDownloadingMap={props.isDownloadingMap}
        downloadProgress={props.downloadProgress}
        downloadOfflineMap={props.downloadOfflineMap}
        removeDownloadedMap={props.removeDownloadedMap}
        savedRoutes={props.savedRoutes}
        travelHistory={props.travelHistory}
        deleteSavedRoute={props.deleteSavedRoute}
        downloadedRegionIds={props.downloadedRegionIds}
        activeDownloadingRegionId={props.activeDownloadingRegionId}
        downloadOfflineMapRegionByDetails={props.downloadOfflineMapRegionByDetails}
        removeDownloadedRegionMap={props.removeDownloadedRegionMap}
        clearAllOfflineCaches={props.clearAllOfflineCaches}
        approxStorageUsage={props.approxStorageUsage}
        pendingSyncIncidents={props.pendingSyncIncidents}
        sessionUser={props.sessionUser}
        onOpenAuthModal={props.onOpenAuthModal}
        handleLogout={props.handleLogout}
      />

      {/* TAB 2: CORPORATE FLEET CONSOLE - Decoupled Fleet Control Routing */}
      <FleetRoutes
        isVisible={currentTabIndex === 2}
        onBackToMap={() => setCurrentTabIndex(0)}
        fleetList={props.fleetList}
        driversList={props.driversList}
        activeFleetId={props.activeFleetId}
        activeRoute={props.activeRoute}
        vehicleLimit={props.vehicleLimit}
        activityLogs={props.activityLogs}
        setActiveFleetId={props.setActiveFleetId}
        onAddFleetVehicle={props.onAddFleetVehicle}
        onRemoveFleetVehicle={props.onRemoveFleetVehicle}
        onAddDriver={props.onAddDriver}
        onRemoveDriver={props.onRemoveDriver}
        onToggleDriverStatus={props.onToggleDriverStatus}
        onResetDriverPwd={props.onResetDriverPwd}
        onAssignDriverToVehicle={props.onAssignDriverToVehicle}
        onUpgradePlan={props.onUpgradePlan}
        clearAllFleetLogs={props.clearAllFleetLogs}
        setOrigin={props.setOrigin}
      />

      {/* TAB 3: COMMUNITY ALERTS FORUM - Decoupled Forums and Hazards Reporting */}
      <PublicRoutes
        isVisible={currentTabIndex === 3}
        onBackToMap={() => setCurrentTabIndex(0)}
        incidents={props.incidents}
        checkAuthGate={props.checkAuthGate}
        setIncidents={props.setIncidents}
        setVerifiedAlertsCount={props.setVerifiedAlertsCount}
        setCommunityToast={props.setCommunityToast}
        origin={props.origin}
        setOrigin={props.setOrigin}
        destinationCoords={props.destinationCoords}
        userReputation={props.userReputation}
        verifiedAlertsCount={props.verifiedAlertsCount}
        handleVoteIncident={props.handleVoteIncident}
        handleDownvoteIncident={props.handleDownvoteIncident}
      />
    </>
  );
}
