import { useState, useEffect } from "react";

// Context & providers
import { AppProviders } from "./components/app/AppProviders";
import { AppBootstrap } from "./components/app/AppBootstrap";
import { StartupServices } from "./components/app/StartupServices";
import { AuthBootstrap } from "./components/app/AuthBootstrap";
import { NavigationContainer } from "./components/app/NavigationContainer";
import { AppRouter } from "./components/app/AppRouter";

// Hooks & Services
import { useGpsLocation } from "./hooks/useGpsLocation";
import { useFleetManager } from "./hooks/useFleetManager";
import { useOfflineManager } from "./hooks/useOfflineManager";
import { useIncidentManager } from "./hooks/useIncidentManager";
import { useRouteManager } from "./hooks/useRouteManager";
import { supabaseAuthService, SupabaseProfile } from "./services/supabase";

export default function App() {
  // Navigation: 0 = Map, 1 = Account, 2 = Fleet/Premium, 3 = Incidents
  const [currentTabIndex, setCurrentTabIndex] = useState(0);

  // Core authorization and session management
  const [userName, setUserName] = useState("Visitante (Guest)");
  const [sessionUser, setSessionUser] = useState<SupabaseProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalReason, setAuthModalReason] = useState("");
  const [pendingPlanUpgrade, setPendingPlanUpgrade] = useState<any>(null);
  const [communityToast, setCommunityToast] = useState<string | null>(null);

  // Preference Settings
  const [isVoiceActive, setIsVoiceActive] = useState(true);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  // Auto-dismiss notification toasts
  useEffect(() => {
    if (communityToast) {
      const timer = setTimeout(() => setCommunityToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [communityToast]);

  // Hook 1: Real-time GPS Position tracking
  const {
    origin,
    setOrigin,
    gpsPermissionStatus,
    solicitarLocalizacao,
  } = useGpsLocation();

  // Hook 2: Corporate fleet & telemetry lists
  const {
    fleetList,
    setFleetList,
    driversList,
    activeFleetId,
    setActiveFleetId,
    selectedVehicle,
    setSelectedVehicle,
    isUnlockedPremium,
    setIsUnlockedPremium,
    selectedPlan,
    vehicleLimit,
    activityLogs,
    handleAddFleetVehicle,
    handleRemoveFleetVehicle,
    getActiveFleetSpecs,
    handleAddDriver,
    handleRemoveDriver,
    handleToggleDriverStatus,
    handleResetDriverPwd,
    handleAssignDriverToVehicle,
    handleUpgradePlan,
    clearAllFleetLogs,
  } = useFleetManager();

  // Hook 3: Offline regions download & tile indexing managers
  const {
    isMapDownloaded,
    isDownloadingMap,
    downloadProgress,
    savedRoutes,
    travelHistory,
    downloadOfflineMap,
    removeDownloadedMap,
    cacheRoute,
    addTravelHistory,
    deleteSavedRoute,
    getOfflineRoute,
    downloadedRegionIds,
    activeDownloadingRegionId,
    downloadOfflineMapRegionByDetails,
    removeDownloadedRegionMap,
    clearAllOfflineCaches,
    approxStorageUsage,
    pendingSyncIncidents,
  } = useOfflineManager(setCommunityToast);

  // Check Auth interceptor
  const checkAuthGate = (feature: string, actionReason: string): boolean => {
    if (sessionUser) {
      return true;
    }
    console.warn(`[GUEST GATE INTERCEPT] Recurso '${feature}' vetado. Solicitando login de usuário.`);
    setAuthModalReason(actionReason);
    setShowAuthModal(true);
    return false;
  };

  const handleLogout = async () => {
    await supabaseAuthService.logout();
    setSessionUser(null);
    setUserName("Visitante (Guest Mode)");
    setIsUnlockedPremium(false);
    setCommunityToast("🚚 Conta desconectada com sucesso. Sessão limpa.");
  };

  // Hook 4: Spatial Path routing, AI analysis and voice suggestions
  const {
    destinationTxt,
    setDestinationTxt,
    destinationCoords,
    setDestinationCoords,
    routeOptions,
    setRouteOptions,
    selectedRouteId,
    setSelectedRouteId,
    activeStepIndex,
    setActiveStepIndex,
    iaCommentary,
    routeType,
    suggestions,
    showSuggestions,
    setShowSuggestions,
    isLoadingRoute,
    loadingStepText,
    isNavigating,
    activeRoute,
    handleToggleNavigation,
    handleCalculateRoute,
    handleMapClick,
    incompatibilityAlert,
    realSpeed,
  } = useRouteManager({
    origin,
    setOrigin,
    selectedVehicle,
    getActiveFleetSpecs,
    activeFleetId,
    isOfflineMode,
    isVoiceActive,
    getOfflineRoute,
    cacheRoute,
    addTravelHistory,
    setCommunityToast,
    routeFilteredIncidents: [],
  });

  // Hook 5: Crowdsourced hazards, structural complaints and votes
  const {
    incidents,
    setIncidents,
    verifiedAlertsCount,
    setVerifiedAlertsCount,
    getSortedFilteredIncidents,
    handleVoteIncident,
    handleDownvoteIncident,
  } = useIncidentManager(
    origin,
    activeRoute ? activeRoute.coordinates : [],
    setCommunityToast
  );

  const userReputation = verifiedAlertsCount >= 10 ? "Ouro" : verifiedAlertsCount >= 4 ? "Prata" : "Bronze";
  const routeFilteredIncidents = getSortedFilteredIncidents();

  // Unified Progressive Refactoring bootstrap & flow triggers
  return (
    <AppProviders>
      <StartupServices
        setSessionUser={setSessionUser}
        setUserName={setUserName}
        setIsUnlockedPremium={setIsUnlockedPremium}
      >
        <AppBootstrap
          gpsPermissionStatus={gpsPermissionStatus}
          solicitarLocalizacao={solicitarLocalizacao}
          setSelectedVehicle={setSelectedVehicle}
          setFleetList={setFleetList}
          currentTabIndex={currentTabIndex}
        >
          <NavigationContainer
            currentTabIndex={currentTabIndex}
            setCurrentTabIndex={setCurrentTabIndex}
            fleetListLength={fleetList.length}
            alertsCount={routeFilteredIncidents.length}
            userName={userName}
            isOfflineMode={isOfflineMode}
            isNavigating={isNavigating}
            onActivateSplash={() => {}}
          >
            <AppRouter
              currentTabIndex={currentTabIndex}
              setCurrentTabIndex={setCurrentTabIndex}
              isOfflineMode={isOfflineMode}
              setIsOfflineMode={setIsOfflineMode}
              destinationTxt={destinationTxt}
              setDestinationTxt={setDestinationTxt}
              destinationCoords={destinationCoords}
              setDestinationCoords={setDestinationCoords}
              suggestions={suggestions}
              showSuggestions={showSuggestions}
              setShowSuggestions={setShowSuggestions}
              handleCalculateRoute={handleCalculateRoute}
              gpsPermissionStatus={gpsPermissionStatus}
              solicitarLocalizacao={solicitarLocalizacao}
              selectedVehicle={selectedVehicle}
              setSelectedVehicle={setSelectedVehicle}
              activeFleetId={activeFleetId}
              setActiveFleetId={setActiveFleetId}
              fleetList={fleetList}
              driversList={driversList}
              vehicleLimit={vehicleLimit}
              activityLogs={activityLogs}
              routeOptions={routeOptions}
              selectedRouteId={selectedRouteId}
              setSelectedRouteId={setSelectedRouteId}
              activeStepIndex={activeStepIndex}
              setActiveStepIndex={setActiveStepIndex}
              iaCommentary={iaCommentary}
              isVoiceActive={isVoiceActive}
              setIsVoiceActive={setIsVoiceActive}
              isNavigating={isNavigating}
              activeRoute={activeRoute}
              handleToggleNavigation={handleToggleNavigation}
              handleMapClick={handleMapClick}
              incompatibilityAlert={incompatibilityAlert}
              realSpeed={realSpeed}
              isLoadingRoute={isLoadingRoute}
              loadingStepText={loadingStepText}
              routeFilteredIncidents={routeFilteredIncidents}
              incidents={incidents}
              setIncidents={setIncidents}
              handleVoteIncident={handleVoteIncident}
              handleDownvoteIncident={handleDownvoteIncident}
              verifiedAlertsCount={verifiedAlertsCount}
              setVerifiedAlertsCount={setVerifiedAlertsCount}
              userName={userName}
              onUpdateUserName={setUserName}
              userReputation={userReputation}
              savedRoutes={savedRoutes}
              travelHistory={travelHistory}
              deleteSavedRoute={deleteSavedRoute}
              isMapDownloaded={isMapDownloaded}
              isDownloadingMap={isDownloadingMap}
              downloadProgress={downloadProgress}
              downloadOfflineMap={downloadOfflineMap}
              removeDownloadedMap={removeDownloadedMap}
              downloadedRegionIds={downloadedRegionIds}
              activeDownloadingRegionId={activeDownloadingRegionId}
              downloadOfflineMapRegionByDetails={downloadOfflineMapRegionByDetails}
              removeDownloadedRegionMap={removeDownloadedRegionMap}
              clearAllOfflineCaches={clearAllOfflineCaches}
              approxStorageUsage={approxStorageUsage}
              pendingSyncIncidents={pendingSyncIncidents}
              sessionUser={sessionUser}
              onOpenAuthModal={(reason) => {
                setAuthModalReason(reason);
                setShowAuthModal(true);
              }}
              handleLogout={handleLogout}
              checkAuthGate={checkAuthGate}
              onAddFleetVehicle={(v) => checkAuthGate("salvar veículo", "salvar veículos operacionais em sua frota de caminhões") && handleAddFleetVehicle(v)}
              onRemoveFleetVehicle={(id) => checkAuthGate("remover veículo", "remover veículos de frota") && handleRemoveFleetVehicle(id)}
              onAddDriver={(name, username, pwd, phone, cnh) => checkAuthGate("adicionar motoristas", "cadastrar subcontas de motoristas condutores") && handleAddDriver(name, username, pwd, phone, cnh)}
              onRemoveDriver={(id) => checkAuthGate("remover motoristas", "remover motorista da sua corporação") && handleRemoveDriver(id)}
              onToggleDriverStatus={(id) => checkAuthGate("status motorista", "mudar permissão ou status ativo do motorista") && handleToggleDriverStatus(id)}
              onResetDriverPwd={(id, newPwd) => checkAuthGate("alterar senha", "redefinir credenciais de acesso de motoristas") && handleResetDriverPwd(id, newPwd)}
              onAssignDriverToVehicle={(dId, vId) => checkAuthGate("vincular veiculo", "vincular motoristas cooperados com veículos operacionais") && handleAssignDriverToVehicle(dId, vId)}
              onUpgradePlan={(planId) => {
                if (!sessionUser) {
                  setPendingPlanUpgrade(planId);
                  checkAuthGate("premium", `assinar o plano empresarial e gerenciar veículos com persistência`);
                  return;
                }
                handleUpgradePlan(planId);
              }}
              clearAllFleetLogs={clearAllFleetLogs}
              setOrigin={setOrigin}
              origin={origin}
              communityToast={communityToast}
              setCommunityToast={setCommunityToast}
            />
          </NavigationContainer>
        </AppBootstrap>
      </StartupServices>

      <AuthBootstrap
        showAuthModal={showAuthModal}
        setShowAuthModal={setShowAuthModal}
        authModalReason={authModalReason}
        setSessionUser={setSessionUser}
        setUserName={setUserName}
        setCommunityToast={setCommunityToast}
        setIsUnlockedPremium={setIsUnlockedPremium}
        pendingPlanUpgrade={pendingPlanUpgrade}
        setPendingPlanUpgrade={setPendingPlanUpgrade}
        handleUpgradePlan={handleUpgradePlan}
      />
    </AppProviders>
  );
}
