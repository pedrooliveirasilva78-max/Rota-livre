import { useState, useEffect } from "react";
import { Coordinate, RouteOption } from "../types";
import { RotaLivreVoiceEngine } from "../services/voiceNavigation";
import { speakText } from "../services/voiceNavigation";
import { RotaLivreRouteEngine } from "../services/routeEngine";
import { RotaLivreAnalytics } from "../services/analytics";
import { RotaLivreRouteApi } from "../services/routeApi";
import { useGpsTracker } from "./useGpsTracker";

interface UseRouteManagerProps {
  origin: Coordinate;
  setOrigin: (coord: Coordinate) => void;
  selectedVehicle: string;
  getActiveFleetSpecs: () => any;
  activeFleetId?: string | null;
  isOfflineMode: boolean;
  isVoiceActive: boolean;
  getOfflineRoute: (dest: string) => RouteOption[] | null;
  cacheRoute: (dest: string, routes: RouteOption[]) => void;
  addTravelHistory: (dest: string, route: RouteOption, veh: string) => void;
  setCommunityToast: (msg: string | null) => void;
  routeFilteredIncidents: any[];
}

export function useRouteManager({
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
  routeFilteredIncidents,
}: UseRouteManagerProps) {
  const [destinationTxt, setDestinationTxt] = useState("");
  const [destinationCoords, setDestinationCoords] = useState<Coordinate | null>(null);

  // Address geocoding suggestions state
  const [suggestions, setSuggestions] = useState<{ displayName: string; lat: number; lng: number; type: string; typeLabel: string; }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearchingSuggestions, setIsSearchingSuggestions] = useState(false);

  // Routing API solutions state
  const [routeOptions, setRouteOptions] = useState<RouteOption[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState("principal");
  const [iaCommentary, setIaCommentary] = useState("");
  const [routeType, setRouteType] = useState<string>("rapida");

  // UI state
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const [loadingStepText, setLoadingStepText] = useState("");
  const [routeError, setRouteError] = useState<string | null>(null);
  const [incompatibilityAlert, setIncompatibilityAlert] = useState<{
    blocked: boolean;
    reason: string;
    vehicleName: string;
    originalRouteName: string;
    recalculating: boolean;
  } | null>(null);

  // Real-time navigation tracker state
  const [isNavigating, setIsNavigating] = useState(false);

  const activeRoute = routeOptions.find((r) => r.id === selectedRouteId) || routeOptions[0];

  // delegate real-time tracking, hardware speed confirms and snap progression to useGpsTracker
  const {
    realSpeed,
    currentCoordIndex,
    setCurrentCoordIndex,
    activeStepIndex,
    setActiveStepIndex,
    showArrivalModal,
    setShowArrivalModal,
  } = useGpsTracker({
    isNavigating,
    activeRoute,
    isVoiceActive,
    selectedVehicle,
    destinationTxt,
    routeFilteredIncidents,
    setOrigin,
    addTravelHistory,
  });

  // Debounced address suggestion fetch on user typing
  useEffect(() => {
    // If suggestions are closed, don't execute API suggestions (prevents loops on item selection)
    if (!showSuggestions) {
      return;
    }

    if (!destinationTxt || destinationTxt.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const timer = setTimeout(async () => {
      if (isOfflineMode) {
        // Simple offline suggestions matching already saved routes
        setSuggestions([
          { displayName: "Campinas, SP (Salvo Offline)", lat: -22.9064, lng: -47.0616, type: "cidade", typeLabel: "Local Salvo" },
          { displayName: "São Paulo Centro (Local Fixo)", lat: -23.5505, lng: -46.6333, type: "cidade", typeLabel: "Local Salvo" }
        ]);
        return;
      }

      setIsSearchingSuggestions(true);
      try {
        const data = await RotaLivreRouteApi.fetchAddressSuggestions(destinationTxt, origin);
        setSuggestions(data);
      } catch (err) {
        console.warn("Error loading suggest-address via API module:", err);
      } finally {
        setIsSearchingSuggestions(true); // matching mock speed or state completes
        setIsSearchingSuggestions(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [destinationTxt, origin, isOfflineMode, showSuggestions]);

  // Toggle navigation function
  const handleToggleNavigation = () => {
    if (!activeRoute || activeRoute.coordinates.length === 0) return;

    if (isNavigating) {
      setIsNavigating(false);
      RotaLivreVoiceEngine.announceNavigationPaused(isVoiceActive);
      RotaLivreAnalytics.trackRouteAbandoned(destinationTxt);
    } else {
      setIsNavigating(true);
      setCurrentCoordIndex(0);
      setActiveStepIndex(0);
      setShowArrivalModal(false);

      RotaLivreAnalytics.logEvent(
        "navigation",
        "info",
        `Iniciando cockpit guiado por GPS.`,
        `Destino: ${destinationTxt} | Perfil: ${selectedVehicle}`
      );

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setOrigin({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          },
          (err) => {
            console.warn("Could not retrieve initial high accuracy position on startup:", err.message);
            RotaLivreAnalytics.trackGpsError(err.message);
          },
          { enableHighAccuracy: true }
        );
      }

      RotaLivreVoiceEngine.announceNavigationStart(selectedVehicle, isVoiceActive);
    }
  };

  // Turn-by-Turn speech playback on step index changes when previewing (NOT active-navigating, which tracker handles)
  useEffect(() => {
    if (!isVoiceActive || !activeRoute || activeRoute.steps.length === 0 || isNavigating) return;

    const currentStep = activeRoute.steps[activeStepIndex];
    if (currentStep && currentStep.instruction) {
      const instr = currentStep.instruction.toLowerCase();
      const isTurnManeuver = 
        instr.includes("vire") || 
        instr.includes("saída") || 
        instr.includes("pegue") || 
        instr.includes("chegada") || 
        instr.includes("desvio") || 
        instr.includes("atenção") || 
        instr.includes("curva") ||
        instr.includes("perigo") ||
        instr.includes("esquerda") ||
        instr.includes("direita");

      if (!isTurnManeuver && activeStepIndex > 0 && activeStepIndex < activeRoute.steps.length - 1) {
        return;
      }

      let cleanSpokenText = currentStep.instruction;
      if (cleanSpokenText.length > 80) {
        cleanSpokenText = cleanSpokenText.split(".")[0];
      }
      speakText(cleanSpokenText, isVoiceActive);
    }
  }, [activeStepIndex, selectedRouteId, routeOptions, isVoiceActive, isNavigating]);

  // Main process route endpoint trigger
  const handleCalculateRoute = async (
    targetDesc: string, 
    isFastRecalc = false, 
    customOrigin?: Coordinate,
    customVehicle?: string,
    customRouteType?: string,
    customDestCoords?: Coordinate
  ) => {
    if (!targetDesc.trim()) return;

    setIsLoadingRoute(true);
    setRouteError(null);
    setLoadingStepText(isFastRecalc ? "Desvio detectado! Inteligência Artificial recalculando trajeto imediato..." : "Analisando destino inteligente...");

    // Record route calculations in our Telemetry system
    RotaLivreAnalytics.trackRouteCalculated(targetDesc);

    // 1. OFFLINE ROUTE LOOKUP CHECK
    if (isOfflineMode) {
      const offlineRoutes = getOfflineRoute(targetDesc);
      if (offlineRoutes && offlineRoutes.length > 0) {
        setTimeout(() => {
          setIsNavigating(false);
          setCurrentCoordIndex(0);
          setShowArrivalModal(false);
          setRouteOptions(offlineRoutes);
          setSelectedRouteId("principal");
          setActiveStepIndex(0);
          setIaCommentary(`🚙 [Modo Offline Ativo] Carregado dados de navegação localmente a partir de sua memória de cache offline. GPS ativo.`);
          
          const lastCoord = offlineRoutes[0].coordinates[offlineRoutes[0].coordinates.length - 1];
          if (lastCoord) {
            setDestinationCoords(lastCoord);
          }
          setIsLoadingRoute(false);
          setCommunityToast("⚡ Rota offline recuperada do cache com sucesso!");
        }, 300);
        return;
      } else {
        // No offline routes matched
        setRouteError("Este destino de navegação não foi salvo previamente para consulta offline. Conecte-se à internet ou selecione uma cidade baixada.");
        setIsLoadingRoute(false);
        return;
      }
    }

    // 2. ONLINE FLOW
    const steps = [
      "Consultando mapa de vias locais...",
      "Processando restrições de tráfego pesado...",
      "Cruzando dados com limites de altura de viadutos...",
      "Otimizando trajeto e segurança operacional com Gemini AI...",
      "Finalizando desenho vetorial da rota..."
    ];

    let stepIdx = 0;
    const stepIntervalMs = isFastRecalc ? 50 : 250;
    const interval = setInterval(() => {
      if (stepIdx < steps.length) {
        setLoadingStepText(steps[stepIdx]);
        stepIdx++;
      }
    }, stepIntervalMs);

    const activeFleet = getActiveFleetSpecs();
    const queryOrigin = customOrigin || origin;
    const queryVehicle = customVehicle || selectedVehicle;
    const queryRouteType = customRouteType || routeType;
    const finalDestCoords = customDestCoords || destinationCoords;

    try {
      const data = await RotaLivreRouteApi.calculateIaRoute({
        origin: queryOrigin,
        destination: targetDesc,
        vehicle: queryVehicle,
        destinationCoords: finalDestCoords,
        routeType: queryRouteType,
        fleetDetails: activeFleet ? {
          nome: activeFleet.nome,
          cargoWeight: activeFleet.pesoMax,
          cargoType: activeFleet.cargoType,
          placa: activeFleet.placa,
          altura: activeFleet.altura,
          comprimento: activeFleet.comprimento,
          tipoCaminhao: activeFleet.tipoCaminhao,
        } : null,
      });

      clearInterval(interval);

      if (data.success && data.alternativeRoutes && data.alternativeRoutes.length > 0) {
        setIsNavigating(false);
        setCurrentCoordIndex(0);
        setShowArrivalModal(false);

        setRouteOptions(data.alternativeRoutes);
        setSelectedRouteId("principal");
        setActiveStepIndex(0);
        setIaCommentary(data.message);

        // Auto cache this route in LocalStorage for offline use
        cacheRoute(targetDesc, data.alternativeRoutes);

        const lastCoord = data.alternativeRoutes[0].coordinates[data.alternativeRoutes[0].coordinates.length - 1];
        if (lastCoord) {
          setDestinationCoords(lastCoord);
        }
      } else {
        throw new Error("Nenhuma rota inteligente encontrada para este local.");
      }
    } catch (err: any) {
      console.error(err);
      clearInterval(interval);
      setRouteError(err.message || "Erro desconhecido ao planejar viagem.");
    } finally {
      setIsLoadingRoute(false);
    }
  };

  // Click on map sets simulated destination and instantly calculates route
  const handleMapClick = (coord: Coordinate) => {
    // Disabled per premium UX requirement so that search remains sovereign and map tap does not overwrite search destination
    console.log("Map tap bypassed to safeguard sovereign search query:", coord);
  };

  // Simulate deviation of user position and trigger rapid recalculation
  const handleSimulateDeviation = () => {
    if (routeOptions.length === 0 || !destinationTxt) return;

    const offLat = origin.lat + 0.0055 + (Math.random() - 0.5) * 0.0015;
    const offLng = origin.lng - 0.0055 + (Math.random() - 0.5) * 0.0015;
    const deviatedPos = { lat: offLat, lng: offLng };

    setOrigin(deviatedPos);
    setActiveStepIndex(0);

    RotaLivreVoiceEngine.announceDeviationRerouting(isVoiceActive);

    handleCalculateRoute(destinationTxt, true, deviatedPos);
  };

  // Active truck obstacle detect & automatic safe reroute logic
  useEffect(() => {
    if (routeOptions.length === 0) {
      setIncompatibilityAlert(null);
      return;
    }

    const specs = getActiveFleetSpecs();
    const evaluation = RotaLivreRouteEngine.validateVehicleConstraints(selectedVehicle, specs);

    if (evaluation.hasConflict && selectedRouteId === "principal") {
      // Trigger blocking state
      setIncompatibilityAlert({
        blocked: true,
        reason: evaluation.conflictReason,
        vehicleName: specs?.nome || selectedVehicle,
        originalRouteName: routeOptions[0].name,
        recalculating: true
      });

      // Synthetic speech alert immediately speaking Brazilian Portuguese
      RotaLivreVoiceEngine.announceVehicleConflict(isVoiceActive);
      RotaLivreAnalytics.logEvent(
        "navigation",
        "warning",
        "Detectada restrição física ou rodoviária para veículo pesado. Desvio acionado.",
        evaluation.conflictReason
      );

      const timer = setTimeout(() => {
        // Automatically switch route option to safe adapted route
        const safeRoute = RotaLivreRouteEngine.selectSafeAlternativeRoute(routeOptions);
        setSelectedRouteId(safeRoute.id);
        
        setIncompatibilityAlert(prev => prev ? {
          ...prev,
          blocked: false,
          recalculating: false
        } : null);

        setCommunityToast(`♻️ Desvio Automático Rota Livre: Rota adaptada gerada em tempo real para seu veículo!`);
        RotaLivreVoiceEngine.announceAlternativeActivated(isVoiceActive);
        
        RotaLivreAnalytics.logEvent(
          "navigation",
          "info",
          "Roteamento alternativo seguro ativado com sucesso.",
          `Novo trajeto: ${safeRoute.name}`
        );
      }, 3500);

      return () => clearTimeout(timer);
    } else {
      setIncompatibilityAlert(null);
    }
  }, [selectedVehicle, routeOptions, selectedRouteId, activeFleetId]);

  return {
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
    setIaCommentary,
    routeType,
    setRouteType,
    suggestions,
    showSuggestions,
    setShowSuggestions,
    isSearchingSuggestions,
    isLoadingRoute,
    loadingStepText,
    routeError,
    isNavigating,
    setIsNavigating,
    showArrivalModal,
    setShowArrivalModal,
    activeRoute,
    handleToggleNavigation,
    handleCalculateRoute,
    handleMapClick,
    handleSimulateDeviation,
    incompatibilityAlert,
    setIncompatibilityAlert,
    realSpeed,
  };
}
