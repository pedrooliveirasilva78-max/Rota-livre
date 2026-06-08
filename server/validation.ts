import { z } from "zod";

export const coordinateSchema = z.object({
  lat: z.number().min(-90, "Latitude fora do limite geográfico.").max(90, "Latitude fora do limite geográfico."),
  lng: z.number().min(-180, "Longitude fora de limites.").max(180, "Longitude fora de limites."),
});

export const suggestAddressSchema = z.object({
  q: z.string().min(2, "Termo de busca muito curto (mínimo 2 letras).").max(120, "Termo de busca excedeu tamanho seguro."),
  startLat: z.coerce.number().min(-90).max(90).optional().nullable(),
  startLng: z.coerce.number().min(-180).max(180).optional().nullable()
});

export const fleetDetailsSchema = z.object({
  nome: z.string().max(80).optional(),
  cargoWeight: z.number().min(0).max(150).optional(),
  cargoType: z.string().max(80).optional(),
  placa: z.string().max(15).optional(),
  altura: z.number().min(0).max(10).optional(),
  comprimento: z.number().min(0).max(40).optional(),
  tipoCaminhao: z.string().max(80).optional(),
}).nullable().optional();

export const routeIaSchema = z.object({
  origin: coordinateSchema,
  destination: z.string().min(2, "Nome do destino muito curto.").max(180, "Nome do destino longo demais para processamento."),
  vehicle: z.string().max(80),
  fleetDetails: fleetDetailsSchema,
  destinationCoords: coordinateSchema.nullable().optional(),
  routeType: z.enum(["rapida", "eco", "segura"]).optional().default("rapida")
});

export const analyzeReportSchema = z.object({
  text: z.string().min(3, "Texto de ocorrência muito curto.").max(380, "Texto de ocorrência longo demais."),
  position: coordinateSchema
});
