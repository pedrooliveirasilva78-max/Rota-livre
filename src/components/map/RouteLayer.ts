import React from "react";
import L from "leaflet";
import { Coordinate, RouteOption } from "../../types";

export function updateRouteLayer(
  map: L.Map | null,
  polyCoords: Coordinate[],
  routeOptions: RouteOption[],
  selectedRouteId: string,
  onSelectRouteId: ((id: string) => void) | undefined,
  polylineRef: React.MutableRefObject<L.Polyline | null>,
  alternativePolylinesRef: React.MutableRefObject<L.Polyline[]>,
  lastRenderedCoordsHashRef: React.MutableRefObject<string>,
  lastRenderedRouteIdRef: React.MutableRefObject<string>,
  lastFittedCoordsRef: React.MutableRefObject<string>
) {
  if (!map) return;

  const coordsHash = polyCoords.map(p => `${p.lat},${p.lng}`).join("|");
  if (coordsHash === lastRenderedCoordsHashRef.current && selectedRouteId === lastRenderedRouteIdRef.current) {
    return;
  }

  lastRenderedCoordsHashRef.current = coordsHash;
  lastRenderedRouteIdRef.current = selectedRouteId;

  if (polylineRef.current) polylineRef.current.remove();
  alternativePolylinesRef.current.forEach(p => p.remove());
  alternativePolylinesRef.current = [];

  if (!routeOptions || routeOptions.length === 0) {
    if (polyCoords.length > 0) {
      const points = polyCoords.map(p => [p.lat, p.lng] as [number, number]);
      polylineRef.current = L.polyline(points, {
        color: "#8b5cf6",
        weight: 6,
        opacity: 0.85,
      }).addTo(map);
    }
  } else {
    routeOptions.forEach((rt) => {
      const isSelected = rt.id === selectedRouteId;
      const coords = rt.coordinates || [];
      if (coords.length === 0) return;

      const points = coords.map(p => [p.lat, p.lng] as [number, number]);
      
      const polyItem = L.polyline(points, {
        color: isSelected ? "#a855f7" : "#475569",
        weight: isSelected ? 7 : 4.5,
        opacity: isSelected ? 0.95 : 0.65,
        dashArray: isSelected ? undefined : "5, 10",
      }).addTo(map);

      if (onSelectRouteId) {
        polyItem.on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          onSelectRouteId(rt.id);
        });
      }

      if (isSelected) {
        polylineRef.current = polyItem;
      } else {
        alternativePolylinesRef.current.push(polyItem);
      }
    });
  }

  if (coordsHash && coordsHash !== lastFittedCoordsRef.current) {
    lastFittedCoordsRef.current = coordsHash;
    const rawPoints = polyCoords.map(p => [p.lat, p.lng] as [number, number]);
    const bounds = L.latLngBounds(rawPoints);
    map.fitBounds(bounds, {
      padding: [60, 60],
      maxZoom: 15,
    });
  }
}
