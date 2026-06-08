import { Coordinate, RouteOption } from "../types";

/**
 * High-fidelity API client for Rota Livre routing and geocoding operations.
 * Binds seamlessly with backend intelligence endpoints.
 */
export class RotaLivreRouteApi {
  // Ultra-fast in-memory cache to guarantee immediate responsiveness for identical operations
  private static routeCache = new Map<string, any>();
  private static suggestionCache = new Map<string, any>();

  /**
   * Safe address suggestion lookups based on partial typing and current position anchor.
   */
  public static async fetchAddressSuggestions(
    query: string,
    currentOrigin: Coordinate
  ): Promise<{ displayName: string; lat: number; lng: number; type: string; typeLabel: string; }[]> {
    const cacheKey = `${query.toLowerCase().trim()}_${currentOrigin.lat.toFixed(4)}_${currentOrigin.lng.toFixed(4)}`;
    if (this.suggestionCache.has(cacheKey)) {
      return this.suggestionCache.get(cacheKey);
    }

    const url = `/api/suggest-address?q=${encodeURIComponent(query)}&startLat=${currentOrigin.lat}&startLng=${currentOrigin.lng}`;
    
    const headers: Record<string, string> = {};
    const token = sessionStorage.getItem("rota_livre_jwt");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(url, { headers });
    if (!res.ok) {
      throw new Error("Erro ao consultar sugestões de logradouros.");
    }
    const data = await res.json();
    this.suggestionCache.set(cacheKey, data);
    return data;
  }

  /**
   * Binds with the AI route calculator endpoint to draft optimized trajectories based on truck parameters.
   */
  public static async calculateIaRoute(params: {
    origin: Coordinate;
    destination: string;
    vehicle: string;
    destinationCoords: Coordinate | null;
    routeType: string;
    fleetDetails?: {
      nome: string;
      cargoWeight: number;
      cargoType: string;
      placa: string;
      altura?: number;
      comprimento?: number;
      tipoCaminhao?: string;
    } | null;
  }): Promise<{ success: boolean; message: string; alternativeRoutes: RouteOption[] }> {
    const cacheKey = JSON.stringify({
      origin: { lat: params.origin.lat.toFixed(4), lng: params.origin.lng.toFixed(4) },
      destination: params.destination.trim().toLowerCase(),
      vehicle: params.vehicle,
      destinationCoords: params.destinationCoords ? { lat: params.destinationCoords.lat.toFixed(4), lng: params.destinationCoords.lng.toFixed(4) } : null,
      routeType: params.routeType,
      fleetDetails: params.fleetDetails ? { placa: params.fleetDetails.placa } : null,
    });

    if (this.routeCache.has(cacheKey)) {
      console.log("[ROUTE API CACHE] Delivering dynamic route instantly from memory cache to avoid round-trip latency.");
      return this.routeCache.get(cacheKey);
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const token = sessionStorage.getItem("rota_livre_jwt");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch("/api/route-ia", {
      method: "POST",
      headers,
      body: JSON.stringify({
        origin: params.origin,
        destination: params.destination,
        vehicle: params.vehicle,
        destinationCoords: params.destinationCoords,
        routeType: params.routeType,
        fleetDetails: params.fleetDetails,
      }),
    });

    if (!response.ok) {
      throw new Error("Falha de rede ou resposta inválida ao traçar rota inteligente.");
    }

    const data = await response.json();
    if (data && data.success) {
      this.routeCache.set(cacheKey, data);
    }
    return data;
  }
}
