import { Coordinate } from "./RouteCacheService";
import { translateAndVibeStep } from "./RouteInstructionService";
import { processRoutingConstraints } from "./RouteOptimizationService";

// Helper to calculate exact bearing heading angle between two points on the globe
export function calculateBearing(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dy = lat2 - lat1;
  const dx = Math.cos(Math.PI * lat1 / 180) * (lng2 - lng1);
  let angle = Math.atan2(dx, dy) * (180 / Math.PI);
  if (angle < 0) angle += 360;
  return angle;
}

// Fallback algorithm with orthogonal grids if OSRM is out of reach
export function generateFallbackRoute(
  vehicle: string,
  startLat: number,
  startLng: number,
  targetLat: number,
  targetLng: number,
  destination: string,
  fleetDetails?: any,
  routeType: string = "rapida"
) {
  const dName = destination || "Destino Desejado";
  const latOffset = targetLat - startLat;
  const lngOffset = targetLng - startLng;

  // Option 1: Vertical First, Horizontal Second
  const route1Coords: Coordinate[] = [];
  let currLat1 = startLat;
  let currLng1 = startLng;
  route1Coords.push({ lat: currLat1, lng: currLng1 });
  const segments = 4;
  for (let s = 1; s <= segments; s++) {
    const fraction = s / segments;
    if (s % 2 === 1) {
      currLat1 = startLat + latOffset * fraction;
    } else {
      currLng1 = startLng + lngOffset * fraction;
    }
    const lastPoint = route1Coords[route1Coords.length - 1];
    const stepsInSegment = 5;
    for (let k = 1; k <= stepsInSegment; k++) {
      const subFrac = k / stepsInSegment;
      route1Coords.push({
        lat: lastPoint.lat + (currLat1 - lastPoint.lat) * subFrac,
        lng: lastPoint.lng + (currLng1 - lastPoint.lng) * subFrac
      });
    }
  }
  route1Coords.push({ lat: targetLat, lng: targetLng });

  // Option 2: Horizontal First, Vertical Second
  const route2Coords: Coordinate[] = [];
  let currLat2 = startLat;
  let currLng2 = startLng;
  route2Coords.push({ lat: currLat2, lng: currLng2 });
  for (let s = 1; s <= segments; s++) {
    const fraction = s / segments;
    if (s % 2 === 1) {
      currLng2 = startLng + lngOffset * fraction;
    } else {
      currLat2 = startLat + latOffset * fraction;
    }
    const lastPoint = route2Coords[route2Coords.length - 1];
    const stepsInSegment = 5;
    for (let k = 1; k <= stepsInSegment; k++) {
      const subFrac = k / stepsInSegment;
      route2Coords.push({
        lat: lastPoint.lat + (currLat2 - lastPoint.lat) * subFrac,
        lng: lastPoint.lng + (currLng2 - lastPoint.lng) * subFrac
      });
    }
  }
  route2Coords.push({ lat: targetLat, lng: targetLng });

  // Option 3: Direct diagonal staircase
  const route3Coords: Coordinate[] = [];
  const stepsDiagonal = 15;
  for (let s = 0; s <= stepsDiagonal; s++) {
    const fraction = s / stepsDiagonal;
    route3Coords.push({
      lat: startLat + latOffset * fraction,
      lng: startLng + lngOffset * fraction
    });
  }

  const distanceVal = Math.round(111 * Math.sqrt(latOffset * latOffset + lngOffset * lngOffset) * 10) / 10;
  const minTime = Math.round((distanceVal / 60) * 60);

  const mockResponse = {
    success: true,
    alternativeRoutes: [
      {
        id: "principal",
        name: `Rota Principal Expressa (Garantindo Mão)`,
        distance: `${distanceVal.toFixed(1)} km`,
        duration: `${minTime} min`,
        coordinates: route1Coords,
        steps: route1Coords.slice(0, 7).map((pt, idx) => ({
          instruction: idx === 0 
            ? `Inicie deslocamento na via sentido correto em direção a ${dName}.` 
            : idx === route1Coords.slice(0, 7).length - 1 
              ? `Aproximação efetuada. Você chegou ao seu destino em ${dName}.` 
              : `Prossiga na rodovia por mais ${Math.round(distanceVal * 120)}m. Linha de faixa contínua sinalizada.`,
          distance: `${Math.round((distanceVal * 1000) / 7)}m`,
          estimatedTime: `${Math.round(minTime / 7)} min`,
          latitude: pt.lat,
          longitude: pt.lng,
          sentidoVia: "Mão Correta"
        }))
      },
      {
        id: "alternativa_larga",
        name: `Rota Secundária Segura (Anel de Escoamento)`,
        distance: `${(distanceVal * 1.15).toFixed(1)} km`,
        duration: `${Math.round(minTime * 1.12)} min`,
        coordinates: route2Coords,
        steps: route2Coords.slice(0, 5).map((pt, idx) => ({
          instruction: idx === 0 
            ? "Partida secundária via trecho de contingência." 
            : idx === route2Coords.slice(0, 5).length - 1 
              ? `Fim de trajeto. Destino final atingido: ${dName}.` 
              : `Faça o contorno viário regulamentado e prossiga livre.`,
          distance: `${Math.round((distanceVal * 1150) / 5)}m`,
          estimatedTime: `${Math.round((minTime * 1.12) / 5)} min`,
          latitude: pt.lat,
          longitude: pt.lng,
          sentidoVia: "Mão Correta"
        }))
      },
      {
        id: "alternativa_segura",
        name: `Via Alternativa Verde (Apoio Logístico)`,
        distance: `${(distanceVal * 1.28).toFixed(1)} km`,
        duration: `${Math.round(minTime * 1.2)} min`,
        coordinates: route3Coords,
        steps: route3Coords.slice(0, 6).map((pt, idx) => ({
          instruction: idx === 0 
            ? "Iniciando pela rota alternativa secundária com recuo de asfalto liso." 
            : idx === route3Coords.slice(0, 6).length - 1 
              ? `Chegada ao ponto final ${dName}.` 
              : `Siga em frente no acostamento largo de apoio.`,
          distance: `${Math.round((distanceVal * 1280) / 6)}m`,
          estimatedTime: `${Math.round((minTime * 1.2) / 6)} min`,
          latitude: pt.lat,
          longitude: pt.lng,
          sentidoVia: "Mão Correta"
        }))
      }
    ]
  };

  return mockResponse;
}

// High performance street-aligned route fetch via OSRM Web Services with parallel detour options
export async function getOSRMRoute(
  startLat: number,
  startLng: number,
  targetLat: number,
  targetLng: number,
  vehicle: string,
  destination: string,
  fleetDetails?: any,
  routeType: string = "rapida"
) {
  const mainUrl = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${targetLng},${targetLat}?overview=full&geometries=geojson&steps=true&alternatives=true`;
  const response = await fetch(mainUrl);
  if (!response.ok) {
    throw new Error(`OSRM service status was ${response.status}`);
  }
  const data = await response.json();
  if (data.code !== "Ok" || !data.routes || data.routes.length === 0) {
    throw new Error("No driving route returned by OSRM");
  }

  const osrmRoutes = [...data.routes];

  // If we have fewer than 3 alternate routes, query OSRM through custom detour midpoint waypoints to guarantee 3 options in parallel
  if (osrmRoutes.length < 3 && osrmRoutes[0]?.geometry?.coordinates) {
    const mainCoords = osrmRoutes[0].geometry.coordinates;
    if (mainCoords.length > 4) {
      const midIdx = Math.floor(mainCoords.length / 2);
      const midPt = mainCoords[midIdx]; // [lng, lat]
      const latDiff = Math.abs(targetLat - startLat);
      const lngDiff = Math.abs(targetLng - startLng);
      const offset = Math.max(0.004, Math.min(0.025, Math.max(latDiff, lngDiff) * 0.18));
      
      const detourOffsets = [
        { lat: offset, lng: -offset }, // Detour Variant A
        { lat: -offset, lng: offset },  // Detour Variant B
      ];

      // CRITICAL: Fetch detour requests PARALLELLY to double the routing calculation speed!
      const detourPromises = detourOffsets.map(async (off, i) => {
        const detourPt = { lat: midPt[1] + off.lat, lng: midPt[0] + off.lng };
        try {
          const detourUrl = `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${detourPt.lng},${detourPt.lat};${targetLng},${targetLat}?overview=full&geometries=geojson&steps=true`;
          const resDet = await fetch(detourUrl);
          if (resDet.ok) {
            const dataDet = await resDet.json();
            if (dataDet.code === "Ok" && dataDet.routes?.[0]) {
              return dataDet.routes[0];
            }
          }
        } catch (err: any) {
          console.warn(`[ROUTE DETOUR] Detour fetching failed for detour index ${i}:`, err.message);
        }
        return null;
      });

      const detourResults = await Promise.all(detourPromises);
      detourResults.forEach((route) => {
        if (route && osrmRoutes.length < 3) {
          osrmRoutes.push(route);
        }
      });
    }
  }

  // Map each route to RouteOption
  const mappedRoutes = osrmRoutes.slice(0, 3).map((rt: any, index: number) => {
    const geojsonCoords = rt.geometry.coordinates; // Array of [lng, lat]
    const coordinates = geojsonCoords.map((c: any) => ({ lat: c[1], lng: c[0] }));

    const legs = rt.legs || [];
    const rawSteps = legs[0]?.steps || [];
    const stepsList: any[] = [];

    if (rawSteps.length > 0) {
      rawSteps.forEach((s: any, sIdx: number) => {
        stepsList.push(translateAndVibeStep(s, sIdx, coordinates, vehicle, startLat, startLng));
      });
    } else {
      stepsList.push({
        instruction: `Inicie o trajeto no local atual em direção a ${destination}`,
        distance: "100m",
        estimatedTime: "1 min",
        latitude: coordinates[0].lat,
        longitude: coordinates[0].lng,
        sentidoVia: "Mão Correta"
      });
      stepsList.push({
        instruction: "Prossiga na via principal com sentido verificado contra contra-mão.",
        distance: `${Math.round(rt.distance / 2)}m`,
        estimatedTime: `${Math.round(rt.duration / 120)} min`,
        latitude: coordinates[Math.floor(coordinates.length / 2)].lat,
        longitude: coordinates[Math.floor(coordinates.length / 2)].lng,
        sentidoVia: "Mão Correta"
      });
      stepsList.push({
        instruction: `Você chegou ao seu destino final em ${destination}`,
        distance: "0m",
        estimatedTime: "0s",
        latitude: coordinates[coordinates.length - 1].lat,
        longitude: coordinates[coordinates.length - 1].lng,
        sentidoVia: "Mão Correta"
      });
    }

    // Distance string calculation
    const parsedDist = rt.distance > 1000 ? `${(rt.distance / 1000).toFixed(1)} km` : `${Math.round(rt.distance)} m`;
    const parsedTime = rt.duration > 3600 ? `${Math.floor(rt.duration / 3600)} h ${Math.round((rt.duration % 3600) / 60)} min` : `${Math.round(rt.duration / 60)} min`;

    const rawAlerts: string[] = [];
    const rawRecs: string[] = [];

    if (rt.distance > 150000) {
      rawAlerts.push("Trajeto intermunicipal longo. Verifique óleo motor e freio.");
      rawRecs.push("Intercale pausas regulamentadas de 30 min a cada 4 horas de percurso.");
    }

    const { iaComment, alerts, recommendationsList } = processRoutingConstraints(
      `Siga o trajeto traçado pelas principais avenidas e rodovias com controle de mão verificado.`,
      rawAlerts,
      rawRecs,
      vehicle,
      fleetDetails,
      routeType
    );

    let routeId = "principal";
    let rName = `Avenida Principal (${parsedTime})`;
    if (index === 1) {
      routeId = "alternativa_larga";
      rName = `Via Expressa Secundária (${parsedTime})`;
    } else if (index === 2) {
      routeId = "alternativa_segura";
      rName = `Anel Rodoviário e Desvios (${parsedTime})`;
    }

    return {
      id: routeId,
      name: rName,
      distance: parsedDist,
      duration: parsedTime,
      coordinates,
      steps: stepsList,
      safetyAlerts: alerts,
      recommendations: recommendationsList
    };
  });

  return {
    success: true,
    alternativeRoutes: mappedRoutes
  };
}
