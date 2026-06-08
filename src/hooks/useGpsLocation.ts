import { useState, useEffect } from "react";
import { Coordinate } from "../types";

export function useGpsLocation() {
  const [origin, setOrigin] = useState<Coordinate>({ lat: -23.5505, lng: -46.6333 }); // default SP center
  const [gpsPermissionStatus, setGpsPermissionStatus] = useState<"checando" | "concedido" | "negado" | "solicitando">("checando");

  // Robust method to request explicit high accuracy device location and center instantly
  const solicitarLocalizacao = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsPermissionStatus("negado");
      return;
    }

    setGpsPermissionStatus("solicitando");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const livePos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setOrigin(livePos);
        setGpsPermissionStatus("concedido");
        console.log("[GPS LOCALIZACAO] Real-time device coordinates updated immediately:", livePos);
      },
      (err) => {
        console.warn("[GPS LOCALIZACAO] Disallowed or failed retrieval:", err.message);
        setGpsPermissionStatus("negado");
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  // Immediate location verification and authorization query on application mount
  useEffect(() => {
    if (typeof navigator !== "undefined" && (navigator as any).permissions) {
      (navigator as any).permissions.query({ name: "geolocation" })
        .then((result: any) => {
          if (result.state === "granted") {
            setGpsPermissionStatus("concedido");
            solicitarLocalizacao();
          } else {
            solicitarLocalizacao();
          }
          result.onchange = () => {
            if (result.state === "granted") {
              solicitarLocalizacao();
            }
          };
        })
        .catch(() => {
          solicitarLocalizacao();
        });
    } else {
      solicitarLocalizacao();
    }
  }, []);

  return {
    origin,
    setOrigin,
    gpsPermissionStatus,
    setGpsPermissionStatus,
    solicitarLocalizacao,
  };
}
