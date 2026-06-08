import { useState, useEffect, useRef } from "react";
import { Coordinate, RouteOption } from "../types";
import { speakText, RotaLivreVoiceEngine } from "../services/voiceNavigation";
import { getDistanceInMeters } from "../utils/geoUtils";
import { RotaLivreAnalytics } from "../services/analytics";

interface UseGpsTrackerProps {
  isNavigating: boolean;
  activeRoute: RouteOption | undefined;
  isVoiceActive: boolean;
  selectedVehicle: string;
  destinationTxt: string;
  routeFilteredIncidents: any[];
  setOrigin: (coord: Coordinate) => void;
  addTravelHistory: (dest: string, route: RouteOption, veh: string) => void;
}

export function useGpsTracker({
  isNavigating,
  activeRoute,
  isVoiceActive,
  selectedVehicle,
  destinationTxt,
  routeFilteredIncidents,
  setOrigin,
  addTravelHistory,
}: UseGpsTrackerProps) {
  const [realSpeed, setRealSpeed] = useState(0);
  const [currentCoordIndex, setCurrentCoordIndex] = useState(0);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [showArrivalModal, setShowArrivalModal] = useState(false);

  // Voice Guidance Alarms state tracker to prevent redundant synthesis
  const warnedVoiceRef = useRef<Set<string>>(new Set());
  const lastPositionRef = useRef<{ lat: number; lng: number; timestamp: number } | null>(null);
  const watchIdRef = useRef<number | null>(null);

  // Reset speech warning flags whenever route changes or navigation restarts
  useEffect(() => {
    warnedVoiceRef.current.clear();
    setCurrentCoordIndex(0);
    setActiveStepIndex(0);
  }, [activeRoute?.id, isNavigating]);

  // Real-time navigation and real high-accuracy movement tracker
  useEffect(() => {
    if (isNavigating && activeRoute && activeRoute.coordinates.length > 0) {
      console.log("[NAVIGATION ENGINE] Active real-time GPS tracking initialized...");
      
      const coords = activeRoute.coordinates;
      const steps = activeRoute.steps;
      
      setRealSpeed(0);
      lastPositionRef.current = null;

      if (!navigator.geolocation) {
        console.warn("Geolocation API is not supported in this browser environment.");
        return;
      }

      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude, accuracy, speed: nativeSpeed } = position.coords;
          const timestamp = position.timestamp;

          // Accuracy filter: ignore readings with extreme error margin (> 45 meters) to stop jumps/drift
          if (accuracy && accuracy > 45) {
            console.warn(`[GPS FILTER] Discarding poor accuracy coordinate (${accuracy.toFixed(1)}m > 45m limit)`);
            RotaLivreAnalytics.logEvent("gps", "warning", `Precisão fraca descartada: ${accuracy.toFixed(1)}m`);
            return;
          }

          const liveCoord = { lat: latitude, lng: longitude };
          
          let calculatedSpeedKmH = 0;
          const lastPos = lastPositionRef.current;
          let isMoving = false;

          if (lastPos) {
            const distanceMeters = getDistanceInMeters(lastPos.lat, lastPos.lng, liveCoord.lat, liveCoord.lng);
            const dtSeconds = (timestamp - lastPos.timestamp) / 1000;

            if (dtSeconds > 0.5) {
              // High accuracy threshold: ignore micro-drifts less than 8.0 meters to neutralize static jitter
              if (distanceMeters >= 8.0) {
                const rawSpeedMS = distanceMeters / dtSeconds;
                const rawSpeedKmH = rawSpeedMS * 3.6;

                if (rawSpeedKmH >= 3.5 && rawSpeedKmH < 140) {
                  calculatedSpeedKmH = Math.round(rawSpeedKmH);
                  isMoving = true;
                }
              }
            }
          } else {
            // First reading ever: initialize references cleanly
            lastPositionRef.current = { lat: latitude, lng: longitude, timestamp };
            setOrigin(liveCoord);
            setRealSpeed(0);
            return;
          }

          // Use hardware velocity sensor as secondary confirmation
          if (nativeSpeed !== null && nativeSpeed !== undefined) {
            const nativeSpeedKmH = Math.round(nativeSpeed * 3.6);
            if (nativeSpeedKmH >= 3.5) {
              isMoving = true;
              if (calculatedSpeedKmH > 0) {
                calculatedSpeedKmH = Math.round(calculatedSpeedKmH * 0.5 + nativeSpeedKmH * 0.5);
              } else {
                calculatedSpeedKmH = nativeSpeedKmH;
              }
            } else if (nativeSpeedKmH === 0) {
              // Native hardware explicitly reports 0 speed: trust the receiver and lock position!
              isMoving = false;
              calculatedSpeedKmH = 0;
            }
          }

          if (!isMoving) {
            // Static Lock: zero speed and freeze geographic inputs to prevent route ghost-crawling
            setRealSpeed(0);
            return;
          }

          // Apply state update
          setRealSpeed(calculatedSpeedKmH);

          // Update tracking reference only for validated motion cycles
          lastPositionRef.current = { lat: latitude, lng: longitude, timestamp };

          // Update origin to live tracking coordinates
          setOrigin(liveCoord);

          // Locate closest index along the route layout within a sequential forward window
          // to completely neutralize jumping, skipping, or static drift teleporting.
          let closestCoordIdx = currentCoordIndex;
          let minCoordDistance = getDistanceInMeters(
            liveCoord.lat,
            liveCoord.lng,
            coords[currentCoordIndex]?.lat || liveCoord.lat,
            coords[currentCoordIndex]?.lng || liveCoord.lng
          );

          // We check our current position and look ahead up to 15 coordinates from our current position
          // to allow smooth progression, but prevent global index jumps.
          const maxLookahead = 15;
          const searchEndIdx = Math.min(coords.length, currentCoordIndex + maxLookahead);

          for (let i = currentCoordIndex; i < searchEndIdx; i++) {
            const dist = getDistanceInMeters(liveCoord.lat, liveCoord.lng, coords[i].lat, coords[i].lng);
            if (dist < minCoordDistance) {
              minCoordDistance = dist;
              closestCoordIdx = i;
            }
          }

          setCurrentCoordIndex(closestCoordIdx);

          // Determine closest step index to visually match instruction step, looking ahead only
          // up to 2 steps from our current active index to prevent skipping entire route legs.
          let closestStepIdx = activeStepIndex;
          let minStepDistance = getDistanceInMeters(
            liveCoord.lat,
            liveCoord.lng,
            steps[activeStepIndex]?.latitude || liveCoord.lat,
            steps[activeStepIndex]?.longitude || liveCoord.lng
          );

          const lookaheadSteps = 2;
          const searchEndStepIdx = Math.min(steps.length, activeStepIndex + lookaheadSteps);

          for (let i = activeStepIndex; i < searchEndStepIdx; i++) {
            const dist = getDistanceInMeters(liveCoord.lat, liveCoord.lng, steps[i].latitude, steps[i].longitude);
            if (dist < minStepDistance) {
              minStepDistance = dist;
              closestStepIdx = i;
            }
          }

          if (closestStepIdx !== activeStepIndex) {
            setActiveStepIndex(closestStepIdx);
          }

          // Voice Guidance Alarms checks
          steps.forEach((step, idx) => {
            if (idx < closestStepIdx) return;

            const distToStep = getDistanceInMeters(liveCoord.lat, liveCoord.lng, step.latitude, step.longitude);
            const instr = step.instruction.toLowerCase();
            const isStraight = 
              instr.includes("siga em frente") || 
              instr.includes("prossiga em frente") || 
              instr.includes("mantenha-se") || 
              instr.includes("straight");

            if (!isStraight) {
              // Warning 400m before maneuver
              if (distToStep >= 250 && distToStep <= 500) {
                const key = `step-400m-${idx}-${activeRoute.id}`;
                if (!warnedVoiceRef.current.has(key)) {
                  warnedVoiceRef.current.add(key);
                  speakText(`A quatrocentos metros, ${step.instruction}`, isVoiceActive);
                }
              }
              
              // Direct maneuver warning on top of point
              if (distToStep >= 10 && distToStep <= 80) {
                const key = `step-now-${idx}-${activeRoute.id}`;
                if (!warnedVoiceRef.current.has(key)) {
                  warnedVoiceRef.current.add(key);
                  speakText(`Agora, ${step.instruction}`, isVoiceActive);
                }
              }
            }
          });

          // Proximity threat alerts (radar / speed limit)
          routeFilteredIncidents.forEach((inc) => {
            if (inc.category === "radar") {
              const distToRadar = getDistanceInMeters(liveCoord.lat, liveCoord.lng, inc.lat, inc.lng);
              if (distToRadar >= 150 && distToRadar <= 380) {
                const key = `radar-warning-${inc.id}`;
                if (!warnedVoiceRef.current.has(key)) {
                  warnedVoiceRef.current.add(key);
                  RotaLivreVoiceEngine.announceRadarSpeedTrap(isVoiceActive);
                }
              }
            }
          });

          // Check for arrival sequence
          const finalCoord = coords[coords.length - 1];
          const distToFinish = getDistanceInMeters(liveCoord.lat, liveCoord.lng, finalCoord.lat, finalCoord.lng);

          if (distToFinish <= 20 || closestCoordIdx === coords.length - 1) {
            setRealSpeed(0);
            setActiveStepIndex(steps.length - 1);
            setShowArrivalModal(true);
            
            RotaLivreAnalytics.trackRouteCompleted(destinationTxt);
            addTravelHistory(destinationTxt, activeRoute, selectedVehicle);
          }
        },
        (err) => {
          console.warn("[GPS WATCH ERROR] Geolocation watch error: ", err.message);
          RotaLivreAnalytics.trackGpsError(err.message);
        },
        { 
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 1000 
        }
      );

      watchIdRef.current = watchId;

      return () => {
        if (watchIdRef.current !== null) {
          navigator.geolocation.clearWatch(watchIdRef.current);
          watchIdRef.current = null;
        }
      };
    } else {
      setRealSpeed(0);
    }
  }, [isNavigating, activeRoute, activeStepIndex, isVoiceActive, selectedVehicle, destinationTxt, routeFilteredIncidents]);

  return {
    realSpeed,
    setRealSpeed,
    currentCoordIndex,
    setCurrentCoordIndex,
    activeStepIndex,
    setActiveStepIndex,
    showArrivalModal,
    setShowArrivalModal,
  };
}
