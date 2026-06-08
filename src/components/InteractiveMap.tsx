import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Coordinate, RouteStep, MapIncident, RouteOption, FleetVehicle, FleetDriver } from "../types";

import { GpsNavigationHud } from "./GpsNavigationHud";
import { GpsIAAssistantPanel } from "./GpsIAAssistantPanel";
import { MapIncompatibilityModal } from "./MapIncompatibilityModal";
import { MapThemeControl } from "./MapThemeControl";

// Imported Modularized Layers helper logic
import { updateRouteLayer } from "./map/RouteLayer";
import { updateOriginMarker, updateDestinationMarker } from "./map/MarkerLayer";
import { updateFleetLayer } from "./map/FleetLayer";
import { updateIncidentLayer } from "./map/IncidentLayer";

interface InteractiveMapProps {
  origin: Coordinate;
  destinationCoords: Coordinate | null;
  polyCoords: Coordinate[];
  vehicle: string;
  steps: RouteStep[];
  activeStepIndex: number;
  onClickMap: (coord: Coordinate) => void;
  incidents: MapIncident[];
  isNavigating?: boolean;
  routeOptions?: RouteOption[];
  selectedRouteId?: string;
  onSelectRouteId?: (id: string) => void;
  onVoteIncident?: (id: string) => void;
  onRemoveIncident?: (id: string) => void;
  onToggleNavigation?: () => void;
  incompatibilityAlert?: {
    blocked: boolean;
    reason: string;
    vehicleName: string;
    originalRouteName: string;
    recalculating: boolean;
  } | null;
  fleetList?: FleetVehicle[];
  driversList?: FleetDriver[];
  realSpeed?: number;
}

export default function InteractiveMap({
  origin,
  destinationCoords,
  polyCoords,
  vehicle,
  steps,
  activeStepIndex,
  onClickMap,
  incidents,
  isNavigating = false,
  routeOptions = [],
  selectedRouteId = "principal",
  onSelectRouteId,
  onVoteIncident,
  onRemoveIncident,
  incompatibilityAlert = null,
  fleetList = [],
  driversList = [],
  onToggleNavigation,
  realSpeed = 0,
}: InteractiveMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);
  const alternativePolylinesRef = useRef<L.Polyline[]>([]);
  const originMarkerRef = useRef<L.Marker | null>(null);
  const destMarkerRef = useRef<L.Marker | null>(null);
  const incidentMarkersMapRef = useRef<Map<string, L.Marker>>(new Map());
  const fleetMarkersMapRef = useRef<Map<string, L.Marker>>(new Map());
  const lastFittedCoordsRef = useRef<string>("");
  const activeThemeRef = useRef<string>("dark");
  const lastRenderedCoordsHashRef = useRef<string>("");
  const lastRenderedRouteIdRef = useRef<string>("");

  // Map settings
  const [mapTheme, setMapTheme] = useState<"dark" | "satellite" | "hybrid">("dark");
  const [autoCenter, setAutoCenter] = useState(true);

  // Handle map layer updates when theme state is updated
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current && activeThemeRef.current === mapTheme) {
      return;
    }

    if (tileLayerRef.current) {
      tileLayerRef.current.remove();
    }

    let url = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
    let attribution = '&copy; CARTO &copy; OpenStreetMap contributors';

    if (mapTheme === "satellite") {
      url = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
      attribution = "Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community";
    } else if (mapTheme === "hybrid") {
      url = "https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png";
      attribution = '&copy; OpenStreetMap contributors, Humanitarian OpenStreetMap Team';
    }

    const tLayer = L.tileLayer(url, {
      attribution,
      maxZoom: 20,
      updateWhenIdle: true,
      keepBuffer: 6,
      updateWhenZooming: false,
      updateInterval: 100,
    }).addTo(map);

    tileLayerRef.current = tLayer;
    activeThemeRef.current = mapTheme;
  }, [mapTheme]);

  // 1. Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      zoomControl: false, 
    }).setView([origin.lat, origin.lng], 13);

    const tLayer = L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; CARTO &copy; OpenStreetMap',
      maxZoom: 20,
      updateWhenIdle: true,
      keepBuffer: 6,
      updateWhenZooming: false,
      updateInterval: 100,
    }).addTo(map);

    tileLayerRef.current = tLayer;

    map.on("dragstart", () => {
      setAutoCenter(false);
    });

    map.on("popupopen", (e) => {
      const container = e.popup.getElement();
      if (!container) return;

      const confirmBtn = container.querySelector(".popup-confirm-btn");
      if (confirmBtn) {
        confirmBtn.addEventListener("click", () => {
          const id = confirmBtn.getAttribute("data-id");
          if (id && onVoteIncident) {
            onVoteIncident(id);
            e.popup.setContent(`
              <div class="p-2 text-center text-xs font-sans text-slate-900 border-t border-purple-500">
                <p class="font-bold text-indigo-700 font-sans">✔️ Alerta Validado!</p>
                <p class="text-[9px] text-slate-500 mt-0.5 font-sans">Sua reputação foi reforçada (+1 voto).</p>
              </div>
            `);
          }
        });
      }

      const resolveBtn = container.querySelector(".popup-resolve-btn");
      if (resolveBtn) {
        resolveBtn.addEventListener("click", () => {
          const id = resolveBtn.getAttribute("data-id");
          if (id && onRemoveIncident) {
            onRemoveIncident(id);
            map.closePopup();
          }
        });
      }

      const centerVehBtn = container.querySelector(".popup-center-veh-btn");
      if (centerVehBtn) {
        centerVehBtn.addEventListener("click", () => {
          const lat = parseFloat(centerVehBtn.getAttribute("data-lat") || "0");
          const lng = parseFloat(centerVehBtn.getAttribute("data-lng") || "0");
          if (lat && lng) {
            map.flyTo([lat, lng], 15, { animate: true, duration: 1.5 });
            map.closePopup();
          }
        });
      }
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // 2. React to origin adjustments (SetLatLng optimized)
  useEffect(() => {
    updateOriginMarker(
      mapRef.current,
      origin,
      steps,
      activeStepIndex,
      isNavigating,
      originMarkerRef,
      autoCenter
    );
  }, [origin, isNavigating, autoCenter, steps, activeStepIndex]);

  // 3. React to destination updates (SetLatLng optimized)
  useEffect(() => {
    updateDestinationMarker(
      mapRef.current,
      destinationCoords,
      destMarkerRef
    );
  }, [destinationCoords]);

  // 4. Draw Polylines
  useEffect(() => {
    updateRouteLayer(
      mapRef.current,
      polyCoords,
      routeOptions,
      selectedRouteId,
      onSelectRouteId,
      polylineRef,
      alternativePolylinesRef,
      lastRenderedCoordsHashRef,
      lastRenderedRouteIdRef,
      lastFittedCoordsRef
    );
  }, [polyCoords, routeOptions, selectedRouteId]);

  // Center on active step pre-trip
  useEffect(() => {
    const map = mapRef.current;
    if (!map || isNavigating || activeStepIndex < 0 || activeStepIndex >= steps.length) return;

    const currentStep = steps[activeStepIndex];
    map.panTo([currentStep.latitude, currentStep.longitude]);
  }, [activeStepIndex, isNavigating, steps]);

  // 6. Crowdsourced warning incidents
  useEffect(() => {
    updateIncidentLayer(
      mapRef.current,
      incidents,
      onVoteIncident,
      onRemoveIncident,
      incidentMarkersMapRef
    );
  }, [incidents]);

  // 6.5. Interactive Corporate Fleet tracking markers
  useEffect(() => {
    updateFleetLayer(
      mapRef.current,
      fleetList,
      driversList,
      fleetMarkersMapRef
    );
  }, [fleetList, driversList]);

  const activeRoute = routeOptions.find((r) => r.id === selectedRouteId) || routeOptions[0];

  return (
    <div className="w-full h-full relative" id="interactive-map-panel">
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Floating Premium GPS Navigation instruction HUD */}
      <GpsNavigationHud
        isNavigating={isNavigating}
        activeRoute={activeRoute}
        steps={steps}
        activeStepIndex={activeStepIndex}
      />

      {/* Modern Cockpit Instrument Telemetry Panel (Left side floating overlays) */}
      <GpsIAAssistantPanel
        isNavigating={isNavigating}
        vehicle={vehicle}
        destinationCoords={destinationCoords}
        realSpeed={realSpeed}
        incompatibilityAlert={incompatibilityAlert}
        hasIncidents={incidents.length > 0}
        onToggleNavigation={onToggleNavigation}
      />

      {/* Floating Action Map Control Strip (Bottom center / Right overlays) */}
      <MapThemeControl
        autoCenter={autoCenter}
        setAutoCenter={setAutoCenter}
        mapTheme={mapTheme}
        setMapTheme={setMapTheme}
        origin={origin}
        mapRef={mapRef}
        isNavigating={isNavigating}
      />

      {/* Dynamic Road Obstacle Incompatibility Alert Overlay Modal */}
      <MapIncompatibilityModal incompatibilityAlert={incompatibilityAlert} />
    </div>
  );
}
