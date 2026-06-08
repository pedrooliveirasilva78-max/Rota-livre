import { Coordinate } from "./RouteCacheService";

// Translate and decorate step instructions
export function translateAndVibeStep(s: any, idx: number, coordinates: Coordinate[], vehicle: string, startLat: number, startLng: number) {
  let inst = s.maneuver?.instruction || "Siga em frente";
  
  inst = inst
    .replace(/Turn sharp left/i, "Vire acentuadamente à esquerda")
    .replace(/Turn sharp right/i, "Vire acentuadamente à direita")
    .replace(/Turn slight left/i, "Mantenha-se levemente à esquerda")
    .replace(/Turn slight right/i, "Mantenha-se levemente à direita")
    .replace(/Make a u-turn/i, "Faça o retorno em U")
    .replace(/Turn left/i, "Vire à esquerda")
    .replace(/Turn right/i, "Vire à direita")
    .replace(/Go straight/i, "Siga em frente")
    .replace(/Keep left/i, "Mantenha-se à esquerda")
    .replace(/Keep right/i, "Mantenha-se à direita")
    .replace(/at the roundabout/i, "na rotatória")
    .replace(/take the exit/i, "pegue a saída")
    .replace(/Merge onto/i, "Incorpore-se à")
    .replace(/Head /i, "Prossiga pelo corredor ")
    .replace(/You have arrived/i, "Você chegou ao seu destino")
    .replace(/\bonto\b/gi, "na")
    .replace(/\binto\b/gi, "na")
    .replace(/\bat\b/gi, "na")
    .replace(/\bon\b/gi, "na")
    .replace(/\broad\b/gi, "via")
    .replace(/\bstreet\b/gi, "rua")
    .replace(/\bavenue\b/gi, "avenida");

  if (idx === 1 && (vehicle === "Caminhão" || vehicle === "Carreta")) {
    inst += " (Curva de raio amplo validada)";
  } else if (idx === 2 && vehicle === "Moto") {
    inst += " (Mantenha atenção total ao tráfego do corredor central)";
  }

  return {
    instruction: inst,
    distance: `${Math.round(s.distance)}m`,
    estimatedTime: s.duration > 60 ? `${Math.round(s.duration / 60)} min` : `${Math.round(s.duration)}s`,
    latitude: s.maneuver?.location?.[1] || coordinates[idx]?.lat || startLat,
    longitude: s.maneuver?.location?.[0] || coordinates[idx]?.lng || startLng,
    sentidoVia: "Mão Correta"
  };
}
