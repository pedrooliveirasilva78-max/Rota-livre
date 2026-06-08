import React from "react";
import L from "leaflet";
import { FleetVehicle, FleetDriver } from "../../types";

export function updateFleetLayer(
  map: L.Map | null,
  fleetList: FleetVehicle[],
  driversList: FleetDriver[],
  fleetMarkersMapRef: React.MutableRefObject<Map<string, L.Marker>>
) {
  if (!map) return;

  const currentMap = fleetMarkersMapRef.current;

  if (!fleetList || fleetList.length === 0) {
    for (const marker of currentMap.values()) {
      marker.remove();
    }
    currentMap.clear();
    return;
  }

  const newIds = new Set(fleetList.map(v => v.id));

  for (const [id, marker] of currentMap.entries()) {
    if (!newIds.has(id)) {
      marker.remove();
      currentMap.delete(id);
    }
  }

  fleetList.forEach((veh) => {
    if (veh.lat === undefined || veh.lng === undefined) return;

    const driver = driversList?.find(d => d.id === veh.assignedDriverId || d.assignedVehicleId === veh.id);
    const driverName = driver ? driver.name : "Nenhum motorista vinculado";

    let statusColor = "bg-purple-600 border-purple-400";
    let statusLabel = "Parado";
    let iconEmoji = "🚚";

    if (veh.status === "Em Rota") {
      statusColor = "bg-emerald-600 border-emerald-400 text-white";
      statusLabel = "Em Rota";
    } else if (veh.status === "Manutenção") {
      statusColor = "bg-rose-600 border-rose-400 text-white";
      statusLabel = "Manutenção";
      iconEmoji = "🔧";
    } else if (veh.status === "Disponível") {
      statusColor = "bg-sky-600 border-sky-400 text-white";
      statusLabel = "Disponível";
    }

    if (veh.tipo === "Van") iconEmoji = "🚐";
    if (veh.tipo === "Ônibus") iconEmoji = "🚌";
    if (veh.tipo === "Carro") iconEmoji = "🚗";

    const html = `
      <div class="relative flex items-center justify-center popup-anchor font-sans">
        <div class="absolute w-8 h-8 rounded-full ${statusColor.split(" ")[0]}/20 animate-ping" style="animation-duration: 4s"></div>
        <div class="w-7 h-7 rounded-full ${statusColor} border border-slate-950 flex items-center justify-center text-xs shadow shadow-black relative text-white">
          <span class="text-sm select-none">${iconEmoji}</span>
          <span class="absolute -bottom-1 -right-1 bg-slate-900 border border-slate-800 text-[6px] font-mono text-slate-300 font-bold px-1 rounded-sm">${veh.placa.slice(-4)}</span>
        </div>
      </div>
    `;

    const icon = L.divIcon({
      html,
      className: "bg-transparent border-none",
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const popupTemplate = `
      <div class="text-xs text-slate-100 font-sans p-1.5 max-w-[240px] space-y-1.5">
        <div class="font-bold border-b border-slate-800 pb-1 mb-1 relative flex items-center justify-between">
          <span class="text-slate-200 text-[11px]">${veh.nome}</span>
          <span class="text-[8.5px] bg-sky-950/40 border border-sky-850 text-sky-400 px-1 rounded font-mono uppercase">${veh.placa}</span>
        </div>
        <div class="space-y-1 text-[10.5px]">
          <p class="text-slate-400 font-sans">👤 Condutor: <strong class="text-slate-200">${driverName}</strong></p>
          <p class="text-slate-400 font-sans">💡 Status: <strong class="${veh.status === 'Em Rota' ? 'text-emerald-400' : 'text-slate-200'}">${statusLabel}</strong></p>
          ${veh.status === "Em Rota" ? `<p class="text-slate-400 font-sans">⚡ Velocidade: <strong class="text-slate-200">${veh.velocidade || 0} km/h</strong></p>` : ""}
        </div>
        <button 
          type="button" 
          class="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-1 px-1.5 rounded text-[9.5px] font-mono uppercase flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 text-center mt-1 popup-center-veh-btn"
          data-lat="${veh.lat}"
          data-lng="${veh.lng}"
        >
          🎯 Recentralizar GPS
        </button>
      </div>
    `;

    const existingMarker = currentMap.get(veh.id);
    if (existingMarker) {
      existingMarker.setLatLng([veh.lat, veh.lng]);
      existingMarker.setIcon(icon);
      existingMarker.setPopupContent(popupTemplate);
    } else {
      const marker = L.marker([veh.lat, veh.lng], { icon })
        .addTo(map)
        .bindPopup(popupTemplate);
      currentMap.set(veh.id, marker);
    }
  });
}
