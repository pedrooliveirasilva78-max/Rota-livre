import React from "react";
import L from "leaflet";
import { Coordinate, RouteStep } from "../../types";
import { calculateBearing } from "../../utils/geoUtils";

export function updateOriginMarker(
  map: L.Map | null,
  origin: Coordinate,
  steps: RouteStep[],
  activeStepIndex: number,
  isNavigating: boolean,
  originMarkerRef: React.MutableRefObject<L.Marker | null>,
  autoCenter: boolean
) {
  if (!map) return;

  let headingDegrees = 0;
  if (steps.length > 0 && activeStepIndex >= 0 && activeStepIndex < steps.length - 1) {
    const nextStep = steps[activeStepIndex + 1];
    headingDegrees = calculateBearing(origin.lat, origin.lng, nextStep.latitude, nextStep.longitude);
  }

  const userMarkerIcon = L.divIcon({
    html: `
      <div class="relative flex items-center justify-center font-sans" style="transform: rotate(${headingDegrees}deg); transition: transform 0.4s ease-out;">
        <div class="absolute w-9 h-9 rounded-full bg-purple-500/20 animate-ping"></div>
        <div class="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 border border-white flex items-center justify-center shadow-lg">
          <svg class="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2l3.4 9h-6.8zM12 22l-3.4-9h6.8z" />
          </svg>
        </div>
      </div>
    `,
    className: "bg-transparent border-none",
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });

  if (originMarkerRef.current) {
    originMarkerRef.current.setLatLng([origin.lat, origin.lng]);
    originMarkerRef.current.setIcon(userMarkerIcon);
  } else {
    const marker = L.marker([origin.lat, origin.lng], {
      icon: userMarkerIcon,
      zIndexOffset: 1200,
    })
      .addTo(map)
      .bindPopup(
        `<div class="text-xs text-slate-900 font-sans p-1">
          <p class="font-bold font-sans">📍 Operador Rota Livre</p>
          <p class="text-[9px] text-slate-500 font-sans mt-0.5">Sinal GPS ativo • Posicionamento seguro</p>
         </div>`
      );
    originMarkerRef.current = marker;
  }

  if (autoCenter) {
    map.setView([origin.lat, origin.lng], isNavigating ? 17 : 14, { animate: false });
  }
}

export function updateDestinationMarker(
  map: L.Map | null,
  destinationCoords: Coordinate | null,
  destMarkerRef: React.MutableRefObject<L.Marker | null>
) {
  if (!map) return;

  if (!destinationCoords) {
    if (destMarkerRef.current) {
      destMarkerRef.current.remove();
      destMarkerRef.current = null;
    }
    return;
  }

  const destIconMarkup = `
    <div class="relative flex items-center justify-center font-sans">
      <div class="absolute w-8 h-8 rounded-full bg-red-500/30 animate-ping"></div>
      <div class="w-6.5 h-6.5 rounded-full bg-red-655 border border-white flex items-center justify-center shadow-lg text-white font-bold">
        🎯
      </div>
    </div>
  `;

  const destIcon = L.divIcon({
    html: destIconMarkup,
    className: "bg-transparent border-none",
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });

  if (destMarkerRef.current) {
    destMarkerRef.current.setLatLng([destinationCoords.lat, destinationCoords.lng]);
    destMarkerRef.current.setIcon(destIcon);
  } else {
    const marker = L.marker([destinationCoords.lat, destinationCoords.lng], { icon: destIcon })
      .addTo(map)
      .bindPopup(
        `<div class="text-xs text-slate-900 font-semibold font-sans p-1">
          <p class="text-slate-900 font-sans">🎯 Destino Traçado</p>
          <span class="text-[9px] text-indigo-600 block mt-0.5 font-sans">Clique em buscar para confirmar a rota de viabilidade.</span>
         </div>`
      );
    destMarkerRef.current = marker;
  }
}
