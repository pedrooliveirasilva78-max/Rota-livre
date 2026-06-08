import React, { useState, useEffect } from "react";
import WelcomeSplashScreen from "../WelcomeSplashScreen";
import { RotaLivreAnalytics } from "../../services/analytics";

interface AppBootstrapProps {
  children: React.ReactNode;
  gpsPermissionStatus: string;
  solicitarLocalizacao: () => void;
  setSelectedVehicle: (vehName: string) => void;
  setFleetList: any;
  currentTabIndex: number;
}

export function AppBootstrap({
  children,
  gpsPermissionStatus,
  solicitarLocalizacao,
  setSelectedVehicle,
  setFleetList,
  currentTabIndex,
}: AppBootstrapProps) {
  const [showSplash, setShowSplash] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("gps_ia_splash_dismissed") !== "true";
    }
    return true;
  });

  // Track active page screen telemetry
  useEffect(() => {
    if (showSplash) return;
    const screens = ["Mapa", "Ajustes", "Frota", "Alertas"];
    const name = screens[currentTabIndex] || "Mapa";
    RotaLivreAnalytics.trackScreenView(name);
  }, [currentTabIndex, showSplash]);

  // Track cumulative runtime engagement statistics
  useEffect(() => {
    const timer = setInterval(() => {
      RotaLivreAnalytics.addUsageTime(1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (showSplash) {
    return (
      <WelcomeSplashScreen
        onComplete={(initialVehicle, initialSpecs) => {
          setSelectedVehicle(initialVehicle);
          if (initialSpecs) {
            setFleetList((prev: any) =>
              prev.map((item: any) => {
                if (item.tipo === initialVehicle) {
                  return {
                    ...item,
                    altura: initialSpecs.altura,
                    pesoMax: initialSpecs.pesoMax,
                  };
                }
                return item;
              })
            );
          }
          localStorage.setItem("gps_ia_splash_dismissed", "true");
          setShowSplash(false);
        }}
        onRequestGps={solicitarLocalizacao}
        gpsStatus={gpsPermissionStatus}
      />
    );
  }

  return <>{children}</>;
}
