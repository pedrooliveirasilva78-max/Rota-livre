import { Router, Request, Response } from "express";
import { 
  FALLBACK_CITIES, 
  geocodeAddress, 
  getOSRMRoute, 
  generateFallbackRoute, 
  adaptRoutesForTruckDetails 
} from "../routingCore";
import { suggestAddressSchema, routeIaSchema } from "../validation";

export const fleetRouter = Router();

interface CacheEntry {
  data: any;
  timestamp: number;
}

const suggestionsMemoryCache = new Map<string, CacheEntry>();
const routesMemoryCache = new Map<string, CacheEntry>();
const CACHE_TTL = 1000 * 60 * 30; // 30 minutes cache TTL

fleetRouter.get("/suggest-address", async (req: Request, res: Response): Promise<void> => {
  const parseResult = suggestAddressSchema.safeParse(req.query);
  if (!parseResult.success) {
    res.status(400).json({
      success: false,
      message: "Entrada inválida.",
      errors: parseResult.error.issues.map(iss => iss.message)
    });
    return;
  }

  const { q, startLat, startLng } = parseResult.data;
  const searchNormalized = q.toLowerCase().trim();

  const cacheKey = `${searchNormalized}_${startLat || 0}_${startLng || 0}`;
  const now = Date.now();
  const cached = suggestionsMemoryCache.get(cacheKey);
  if (cached && now - cached.timestamp < CACHE_TTL) {
    console.log(`[SUGGESTIONS API] Cache hit for "${searchNormalized}" (0ms latency)`);
    res.json(cached.data);
    return;
  }

  const getFallbackSuggestions = () => {
    const matched = FALLBACK_CITIES.filter((item) => {
      const nameNorm = item.displayName.toLowerCase();
      return nameNorm.includes(searchNormalized) || searchNormalized.split(/\s+/).every(word => nameNorm.includes(word));
    });

    const ranked = matched.map((item) => {
      let score = 0;
      if (startLat !== undefined && startLng !== undefined && startLat !== null && startLng !== null) {
        const dLat = item.lat - startLat;
        const dLng = item.lng - startLng;
        const dist = Math.sqrt(dLat * dLat + dLng * dLng);
        const proximityBonus = Math.max(0, 1000 - dist * 300);
        score += proximityBonus;
      }
      return { ...item, score };
    });

    ranked.sort((a, b) => b.score - a.score);
    return ranked.map(({ score, ...rest }) => rest);
  };

  try {
    let url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=12&addressdetails=1&countrycodes=br`;
    
    const isStreetQuery = q.toLowerCase().startsWith("rua") || 
                          q.toLowerCase().includes(" rua") || 
                          q.toLowerCase().startsWith("av") || 
                          q.toLowerCase().includes(" avenida") || 
                          q.toLowerCase().startsWith("estrada") || 
                          q.toLowerCase().startsWith("rodovia") ||
                          q.toLowerCase().startsWith("av.");

    if (startLat !== undefined && startLng !== undefined && startLat !== null && startLng !== null) {
      const delta = isStreetQuery ? 0.4 : 4.0;
      const left = startLng - delta;
      const right = startLng + delta;
      const top = startLat + delta;
      const bottom = startLat - delta;
      url += `&viewbox=${left},${top},${right},${bottom}`;
    }

    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 4000);

    const apiRes = await fetch(url, {
      headers: {
        "User-Agent": "Rota-Livre-Premium-GPS-IA/1.2"
      },
      signal: controller.signal
    });
    clearTimeout(id);

    if (apiRes.ok) {
      const data = await apiRes.json();
      if (Array.isArray(data) && data.length > 0) {
        const mapped = data.map((item: any) => {
          const lat = parseFloat(item.lat);
          const lng = parseFloat(item.lon);
          const cls = (item.class || "").toLowerCase();
          const typ = (item.type || "").toLowerCase();
          const name = item.display_name || "";
          
          let suggestionType = "local";
          let typeLabel = "Local";

          if (cls === "boundary" || typ === "administrative" || typ === "city" || typ === "town" || typ === "municipality" || typ === "village") {
            suggestionType = "cidade";
            typeLabel = "Cidade";
          } else if (cls === "highway" || typ === "road" || name.toLowerCase().startsWith("rua") || name.toLowerCase().startsWith("avenida") || name.toLowerCase().startsWith("rodovia") || name.toLowerCase().startsWith("av.") || name.toLowerCase().startsWith("estrada")) {
            suggestionType = "rua";
            typeLabel = "Rua";
          } else if (cls === "amenity" || cls === "shop" || cls === "tourism" || cls === "office" || cls === "leisure") {
            suggestionType = "local";
            typeLabel = "Estabelecimento";
          }

          const parts = name.split(",");
          let cleanName = name;
          if (parts.length > 4) {
            cleanName = parts.slice(0, 4).join(",");
          }

          return {
            displayName: cleanName.trim(),
            lat,
            lng,
            type: suggestionType,
            typeLabel
          };
        });

        const ranked = mapped.map((item) => {
          let score = 0;
          
          if (isStreetQuery) {
            if (item.type === "rua") {
              score += 1500;
            } else if (item.type === "cidade") {
              score -= 500;
            }
          } else {
            if (item.type === "cidade") {
              score += 1500;
            } else if (item.type === "rua") {
              score += 100;
            }
          }

          if (startLat !== undefined && startLng !== undefined && startLat !== null && startLng !== null) {
            const dLat = item.lat - startLat;
            const dLng = item.lng - startLng;
            const dist = Math.sqrt(dLat * dLat + dLng * dLng);
            const proximityBonus = Math.max(0, 500 - dist * 150);
            score += proximityBonus;
          }

          return { ...item, score };
        });

        ranked.sort((a, b) => b.score - a.score);

        const finalResults = ranked.map(({ score, ...rest }) => rest);

        suggestionsMemoryCache.set(cacheKey, { data: finalResults, timestamp: now });
        res.json(finalResults);
        return;
      }
    }
  } catch (err: any) {
    console.warn("[SUGGESTIONS API] OSM Nominatim fetch failed, using fallback database:", err.message);
  }

  const fallbackRes = getFallbackSuggestions();
  suggestionsMemoryCache.set(cacheKey, { data: fallbackRes, timestamp: now });
  res.json(fallbackRes);
});

fleetRouter.post("/route-ia", async (req: Request, res: Response): Promise<void> => {
  const parseResult = routeIaSchema.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({
      success: false,
      message: "Dados de traçado de rota inválidos.",
      errors: parseResult.error.issues.map(iss => iss.message)
    });
    return;
  }

  const { origin, destination, vehicle, fleetDetails, destinationCoords, routeType } = parseResult.data;

  const latR = Math.round(origin.lat * 10000) / 10000;
  const lngR = Math.round(origin.lng * 10000) / 10000;
  const destR = destinationCoords ? `${Math.round(destinationCoords.lat * 10000) / 10000}_${Math.round(destinationCoords.lng * 10000) / 10000}` : "";
  const routeCacheKey = `${latR}_${lngR}_${destination}_${vehicle}_${routeType || "rapida"}_${destR}_${JSON.stringify(fleetDetails || {})}`;

  const now = Date.now();
  const cachedRoute = routesMemoryCache.get(routeCacheKey);
  if (cachedRoute && now - cachedRoute.timestamp < CACHE_TTL) {
    console.log(`[ROUTE IA API] Cache hit for "${destination}" (0ms latency, lightning fast!)`);
    res.json(cachedRoute.data);
    return;
  }

  const startLat = origin.lat;
  const startLng = origin.lng;
  const dName = destination;
  const queryRouteType = routeType || "rapida";

  let targetLat: number;
  let targetLng: number;

  if (destinationCoords && typeof destinationCoords.lat === "number" && typeof destinationCoords.lng === "number") {
    targetLat = destinationCoords.lat;
    targetLng = destinationCoords.lng;
    console.log(`[ROUTE IA] Using precise client-clicked target coordinates: ${targetLat}, ${targetLng}`);
  } else {
    const resolved = await geocodeAddress(dName, startLat, startLng);
    if (resolved) {
      targetLat = resolved.lat;
      targetLng = resolved.lng;
      console.log(`[ROUTE IA] Resolved text destination "${dName}" via Geocoder to: ${targetLat}, ${targetLng}`);
    } else {
      let hash = 0;
      for (let i = 0; i < dName.length; i++) {
        hash = dName.charCodeAt(i) + ((hash << 5) - hash);
      }
      const latOffset = 0.02 + (Math.abs(hash % 100) / 100) * 0.03;
      const lngOffset = 0.02 + (Math.abs((hash >> 8) % 100) / 100) * 0.03;
      targetLat = startLat + (hash % 2 === 0 ? latOffset : -latOffset);
      targetLng = startLng + ((hash >> 4) % 2 === 0 ? lngOffset : -lngOffset);
      console.log(`[ROUTE IA] Deterministically resolved text destination "${dName}" to target: ${targetLat}, ${targetLng}`);
    }
  }

  console.log(`[ROUTE IA] Calculating single route for vehicle: ${vehicle} and routeType: ${queryRouteType}`);

  try {
    const osrmRoute = await getOSRMRoute(startLat, startLng, targetLat, targetLng, vehicle, dName, fleetDetails, queryRouteType);
    const adapted = adaptRoutesForTruckDetails(osrmRoute, fleetDetails, vehicle, startLat, startLng, targetLat, targetLng);
    routesMemoryCache.set(routeCacheKey, { data: adapted, timestamp: now });
    res.json(adapted);
    return;
  } catch (osrmError: any) {
    console.warn("[ROUTE IA] OSRM router failed, using perfect structural fallback routing.", osrmError.message);
  }

  const mockResponse = generateFallbackRoute(vehicle, startLat, startLng, targetLat, targetLng, dName, fleetDetails, queryRouteType);
  const adapted = adaptRoutesForTruckDetails(mockResponse, fleetDetails, vehicle, startLat, startLng, targetLat, targetLng);
  routesMemoryCache.set(routeCacheKey, { data: adapted, timestamp: now });
  res.json(adapted);
});
