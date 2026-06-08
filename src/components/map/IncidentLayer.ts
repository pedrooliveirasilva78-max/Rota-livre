import React from "react";
import L from "leaflet";
import { MapIncident } from "../../types";

export function updateIncidentLayer(
  map: L.Map | null,
  incidents: MapIncident[],
  onVoteIncident: ((id: string) => void) | undefined,
  onRemoveIncident: ((id: string) => void) | undefined,
  incidentMarkersMapRef: React.MutableRefObject<Map<string, L.Marker>>
) {
  if (!map) return;

  const currentMap = incidentMarkersMapRef.current;
  const newIds = new Set(incidents.map(i => i.id));

  for (const [id, marker] of currentMap.entries()) {
    if (!newIds.has(id)) {
      marker.remove();
      currentMap.delete(id);
    }
  }

  incidents.forEach((inc) => {
    let colorClass = "bg-slate-600 border-slate-400";
    let iconMarkup = "⚠️";

    if (inc.category === "buraco") {
      colorClass = "bg-amber-500 border-amber-300";
      iconMarkup = "🕳️";
    } else if (inc.category === "blitz") {
      colorClass = "bg-sky-500 border-sky-300";
      iconMarkup = "👮";
    } else if (inc.category === "rua_estreita") {
      colorClass = "bg-rose-500 border-rose-300";
      iconMarkup = "🛑";
    } else if (inc.category === "radar") {
      colorClass = "bg-yellow-500 border-yellow-300";
      iconMarkup = "📸";
    } else if (inc.category === "acidente") {
      colorClass = "bg-red-600 border-red-400";
      iconMarkup = "💥";
    } else if (inc.category === "trecho_perigoso") {
      colorClass = "bg-purple-600 border-purple-400";
      iconMarkup = "☠️";
    } else if (inc.category === "problema_estrada") {
      colorClass = "bg-orange-500 border-orange-400";
      iconMarkup = "🚧";
    }

    const isMe = inc.isConfirmedByMe;
    const truckBadge = inc.isTruckComplaint 
      ? `<span class="absolute -top-1 -right-1 bg-amber-400 border border-slate-950 text-slate-900 font-extrabold text-[6px] px-1 rounded uppercase tracking-wider font-sans">TRK</span>`
      : "";

    const html = `
      <div class="relative flex items-center justify-center popup-anchor font-sans">
        <div class="absolute w-8 h-8 rounded-full ${colorClass.split(" ")[0]}/20 animate-ping" style="animation-duration: 3.5s"></div>
        <div class="w-6.5 h-6.5 rounded-full ${colorClass} border border-slate-900 flex items-center justify-center text-xs shadow shadow-black relative text-white">
          ${iconMarkup}
          ${truckBadge}
        </div>
      </div>
    `;

    const icon = L.divIcon({
      html,
      className: "bg-transparent border-none",
      iconSize: [26, 26],
      iconAnchor: [13, 13],
    });

    const reporterBadge = inc.reporterLevel 
      ? `<span class="text-[8px] font-bold text-indigo-400 ml-1 font-sans">🎖️ ${inc.reporterLevel}</span>`
      : "";

    const popupTemplate = `
      <div class="text-xs text-slate-100 font-sans p-1 max-w-[240px]">
        <div class="font-bold border-b border-slate-800 pb-1 mb-1.5 flex items-center gap-1.5 justify-between">
          <span class="text-slate-200 font-sans">${inc.title}</span>
          <span class="text-[8px] bg-slate-850 px-1 py-0.5 rounded text-amber-500 font-mono uppercase">${inc.category}</span>
        </div>
        <p class="text-[10.5px] text-slate-350 leading-relaxed mb-2 font-sans">${inc.description}</p>
        <div class="flex items-center justify-between text-[8px] font-mono text-slate-500 border-t border-slate-850/80 pt-1.5 mb-2 font-sans">
          <span>PX: <strong class="font-sans">${inc.reporter || "Condutor"}</strong>${reporterBadge}</span>
          <span>${inc.timestamp}</span>
        </div>
        <div class="flex gap-2 justify-end border-t border-slate-850/60 pt-2 font-mono">
          <button 
            data-id="${inc.id}" 
            class="popup-confirm-btn flex items-center gap-1 bg-purple-600 hover:bg-purple-500 text-white text-[9px] font-black px-2.5 py-1 rounded cursor-pointer transition-all ${isMe ? 'opacity-50 cursor-not-allowed' : ''}" 
            ${isMe ? "disabled" : ""}
          >
            👍 ${isMe ? "CONFIRMADO" : "CORRETO (" + (inc.votes || 0) + ")"}
          </button>
          <button 
            data-id="${inc.id}" 
            class="popup-resolve-btn flex items-center gap-1 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-red-400 text-[9px] font-black px-2.5 py-1 rounded border border-slate-800 cursor-pointer"
          >
            ❌ RESOLVIDO
          </button>
        </div>
      </div>
    `;

    const existingMarker = currentMap.get(inc.id);
    if (existingMarker) {
      existingMarker.setLatLng([inc.lat, inc.lng]);
      existingMarker.setIcon(icon);
      existingMarker.setPopupContent(popupTemplate);
    } else {
      const marker = L.marker([inc.lat, inc.lng], { icon })
        .addTo(map)
        .bindPopup(popupTemplate);
      currentMap.set(inc.id, marker);
    }
  });
}
