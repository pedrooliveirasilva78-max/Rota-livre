// -------------------------------------------------------------
// Rota Livre - Decoupled Routing Core Service Proxy Orchestrator
// -------------------------------------------------------------

export { FALLBACK_CITIES } from "./routing/RouteCacheService";
export type { Coordinate } from "./routing/RouteCacheService";

export { translateAndVibeStep } from "./routing/RouteInstructionService";

export { processRoutingConstraints, adaptRoutesForTruckDetails } from "./routing/RouteOptimizationService";
export type { RoutedConstraints } from "./routing/RouteOptimizationService";

export { calculateBearing, generateFallbackRoute, getOSRMRoute } from "./routing/RouteCalculationService";
export { geocodeAddress } from "./routing/RouteValidationService";
