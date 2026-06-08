import { Coordinate, RouteOption } from "../types";
import { RotaLivreAnalytics } from "./analytics";

export interface ConstraintResult {
  hasConflict: boolean;
  conflictReason: string;
}

/**
 * Route Engine Service
 * Handles route checks, obstacle evaluations and safety constraint validation for heavy vehicles.
 */
export class RotaLivreRouteEngine {
  /**
   * Evaluates if the current vehicle specs conflict with the planned primary route.
   */
  public static validateVehicleConstraints(
    selectedVehicle: string,
    specs?: {
      altura?: number;
      pesoMax?: number;
      comprimento?: number;
      cargoType?: string;
      nome?: string;
    }
  ): ConstraintResult {
    const isTruckOrHeavy = 
      selectedVehicle === "Caminhão" || 
      selectedVehicle === "Carreta" || 
      !!specs;

    if (!isTruckOrHeavy) {
      return { hasConflict: false, conflictReason: "" };
    }

    // Default dimensions based on standard Brazilian vehicle gabaritos
    const alturaVal = specs?.altura ?? (selectedVehicle === "Carreta" ? 4.3 : selectedVehicle === "Caminhão" ? 3.8 : 1.8);
    const pesoVal = specs?.pesoMax ?? (selectedVehicle === "Carreta" ? 40 : selectedVehicle === "Caminhão" ? 16 : 2);
    const comprimentoVal = specs?.comprimento ?? (selectedVehicle === "Carreta" ? 16.5 : selectedVehicle === "Caminhão" ? 10.0 : 4.5);
    const cargoTypeVal = specs?.cargoType ?? "Normal";

    // 1. Overpass Clearance check (Gabarito de Altura)
    if (alturaVal >= 4.0) {
      return {
        hasConflict: true,
        conflictReason: `Viaduto de gabarito baixo à frente (Km 4 da via com 3.85m limite de altura). Seu veículo possui altura de ${alturaVal.toFixed(2)}m.`
      };
    }

    // 2. Weight restrictions (Bridges and Balanças)
    if (pesoVal >= 20) {
      return {
        hasConflict: true,
        conflictReason: `Ponte com limite de 15t de Peso Bruto Total regulamentado. Seu veículo possui peso de ${pesoVal}t.`
      };
    }

    // 3. Length Constraints (Rua Estreita)
    if (comprimentoVal >= 12.0) {
      return {
        hasConflict: true,
        conflictReason: `Geometria de vias residenciais apertadas incompatível com o comprimento total de ${comprimentoVal.toFixed(1)}m do veículo.`
      };
    }

    // 4. Hazardous Cargo Restrictions (Cargas Inflamáveis / Químicas)
    if (cargoTypeVal === "Químico Inflamável") {
      return {
        hasConflict: true,
        conflictReason: `Restrição regulamentada de circulação Municipal: Carga química ou inflamável proibida no perímetro urbano original.`
      };
    }

    return { hasConflict: false, conflictReason: "" };
  }

  /**
   * Selects an alternative, safe route if the main route has obstacles.
   */
  public static selectSafeAlternativeRoute(routeOptions: RouteOption[]): RouteOption {
    if (routeOptions.length <= 1) return routeOptions[0];
    // Find the first option that isn't the primary 'principal' or has a safety adapter name
    const alternative = routeOptions.find((r) => r.id !== "principal");
    return alternative || routeOptions[0];
  }

  /**
   * Computes the nearest step index on a route to the user's current GPS coordinate.
   */
  public static findClosestRouteStepIndex(
    userLat: number,
    userLng: number,
    steps: { latitude: number; longitude: number }[]
  ): number {
    let closestStepIdx = 0;
    let minStepDistance = Infinity;

    steps.forEach((step, idx) => {
      // Direct Euclidean approximation is fast and completely accurate for small local deltas
      const distance = Math.hypot(userLat - step.latitude, userLng - step.longitude);
      if (distance < minStepDistance) {
        minStepDistance = distance;
        closestStepIdx = idx;
      }
    });

    return closestStepIdx;
  }
}
