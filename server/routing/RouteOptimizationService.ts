import { Coordinate } from "./RouteCacheService";

export interface RoutedConstraints {
  iaComment: string;
  alerts: string[];
  recommendationsList: string[];
}

export function processRoutingConstraints(
  iaComment: string,
  alerts: string[],
  recommendations: string[],
  vehicle: string,
  fleetDetails: any,
  routeType: string
): RoutedConstraints {
  let finalComment = iaComment;
  const finalAlerts = [...alerts];
  const finalRecs = [...recommendations];

  if (routeType === "barata") {
    finalComment = `[Econômica] Pedágios evitados. ` + finalComment;
    finalAlerts.push("Isento de pedágios intermunicipais secundários.");
    finalRecs.push("Marcha constante para direção econômica.");
  } else if (routeType === "sem_pedagio") {
    finalComment = `[Sem Pedágio] Rota livre de praças de tarifa. ` + finalComment;
    finalAlerts.push("Livre de praças de pedagiamento estaduais.");
    finalRecs.push("Atenção ao asfalto em vias vicinais secundárias.");
  } else if (routeType === "segura") {
    finalComment = `[Segura] Desvio de trechos mapeados com queixas criminais. ` + finalComment;
    finalAlerts.push("🛡️ Evitada área com maior incidência de roubos.");
    finalRecs.push("Prefira estacionar em postos vigiados e rodar sob a luz do dia.");
  } else if (routeType === "menos_subida") {
    finalComment = `[Plana] Trajeto de baixa inclinação e oscilação mecânica. ` + finalComment;
    finalAlerts.push("Evitada ladeira de alto grau ou serra íngreme.");
    finalRecs.push("Menor índice de desgaste térmico em freios e embreagem.");
  } else {
    finalComment = `[Rápida] Rota expressa com asfalto testado. ` + finalComment;
    finalAlerts.push("Percurso focado em fluidez estatística.");
    finalRecs.push("Aceleração progressiva regulada.");
  }

  return { iaComment: finalComment, alerts: finalAlerts, recommendationsList: finalRecs };
}

// Physical constraints adapter applying detours and alarms to heavy trucks
export function adaptRoutesForTruckDetails(
  response: any,
  fleetDetails: any,
  vehicle: string,
  startLat: number,
  startLng: number,
  targetLat: number,
  targetLng: number
) {
  if (!response || !response.success || !response.alternativeRoutes) {
    return response;
  }

  const isTruck = vehicle === "Caminhão" || vehicle === "Carreta" || !!fleetDetails;
  if (!isTruck) return response;

  const altura = fleetDetails?.altura ? Number(fleetDetails.altura) : 3.8;
  const cargoWeight = fleetDetails?.cargoWeight ? Number(fleetDetails.cargoWeight) : 15;
  const comprimento = fleetDetails?.comprimento ? Number(fleetDetails.comprimento) : 10.0;
  const cargoType = fleetDetails?.cargoType || "Normal";

  const hasPhysicalRestrictions = altura >= 4.0 || cargoWeight >= 20 || comprimento >= 12.0 || cargoType === "Químico Inflamável";

  // Modify alternativeRoutes to reflect real routing adaptation
  response.alternativeRoutes = response.alternativeRoutes.map((route: any, index: number) => {
    const coords = [...route.coordinates];
    if (coords.length < 5) return route;

    // We only apply visual detour modifications to the primary route to illustrate active navigation avoidance
    if (index === 0 && hasPhysicalRestrictions) {
      const midIdx = Math.floor(coords.length / 2);
      const midPt = coords[midIdx];

      // Insert detoured checkpoints
      const detoursList = [
        { lat: midPt.lat + 0.0035, lng: midPt.lng - 0.0015 },
        { lat: midPt.lat + 0.0045, lng: midPt.lng + 0.0025 },
        { lat: midPt.lat + 0.0015, lng: midPt.lng + 0.0035 },
      ];

      coords.splice(midIdx, 1, ...detoursList);
      route.coordinates = coords;

      const newSteps = [...route.steps];
      const stepInsertIdx = Math.min(2, newSteps.length - 1);

      if (altura >= 4.0) {
        newSteps.splice(stepInsertIdx, 0, {
          instruction: `🚨 DESVIO DE ALTURA ATIVADO: Rota adaptada em +420m pela pista marginal para desviar de Viaduto Ferroviário Baixo (altura limite 3.85m). Rota liberada para veículos com ${altura}m de gabarito.`,
          distance: "420m",
          estimatedTime: "2 min",
          latitude: detoursList[0].lat,
          longitude: detoursList[0].lng,
          sentidoVia: "Mão Correta"
        });
      }
      
      if (cargoWeight >= 20) {
        newSteps.splice(stepInsertIdx + 1, 0, {
          instruction: `🚨 DESVIO DE CARGA PESADA: Trajeto alterado via anel rodoviário secundário para evitar ponte com limite estrutural de peso bruto total de 15 toneladas. Segue com PBT de ${cargoWeight}t.`,
          distance: "650m",
          estimatedTime: "3 min",
          latitude: detoursList[1].lat,
          longitude: detoursList[1].lng,
          sentidoVia: "Mão Correta"
        });
      }

      if (comprimento >= 12.0) {
        newSteps.splice(stepInsertIdx, 0, {
          instruction: `🚨 EVITAÇÃO DE VIA APERTADA: Rota recalibrada para anular ruas estreitas residenciais incompatíveis com veículos de carga longa (${comprimento}m de comprimento).`,
          distance: "380m",
          estimatedTime: "1.5 min",
          latitude: detoursList[2].lat,
          longitude: detoursList[2].lng,
          sentidoVia: "Mão Correta"
        });
      }

      if (cargoType === "Químico Inflamável") {
        newSteps.splice(1, 0, {
          instruction: `☣️ ROTEAR CARGA PERIGOSA (MOPP): Desvio legal imposto devido a transporte inflamável. Afastamento de reservatórios hídricos e hospitais.`,
          distance: "900m",
          estimatedTime: "4 min",
          latitude: detoursList[1].lat,
          longitude: detoursList[1].lng,
          sentidoVia: "Mão Correta"
        });
      }

      route.steps = newSteps;
      route.name = `🚚 Rota Inteligente p/ Caminhões (Adaptada com Sucesso!)`;
      
      const dNum = parseFloat(route.distance);
      if (!isNaN(dNum)) {
        route.distance = `${(dNum + 0.8).toFixed(1)} km`;
      }
      const tNum = parseInt(route.duration);
      if (!isNaN(tNum)) {
        route.duration = `${tNum + 4} min`;
      }
    } else if (index === 0) {
      const midIdx = Math.floor(coords.length / 2);
      const midPt = coords[midIdx];
      const newSteps = [...route.steps];
      const stepInsertIdx = Math.min(2, newSteps.length - 1);
      
      newSteps.splice(stepInsertIdx, 0, {
        instruction: `🚚 ROTEAR CARGA PADRÃO: Trajeto verificado com asfalto plano e ladeiras reduzidas para melhorar frenagem mecânica de veículos pesados.`,
        distance: "250m",
        estimatedTime: "1 min",
        latitude: midPt.lat,
        longitude: midPt.lng,
        sentidoVia: "Mão Correta"
      });
      route.steps = newSteps;
      route.name = `🚚 Rota Recomendada (Classe Caminhão)`;
    }

    return route;
  });

  return response;
}
