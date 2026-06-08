export interface Coordinate {
  lat: number;
  lng: number;
}

// ---------------------------------------------------------
// Global Database: Offline Fallback Cities
// ---------------------------------------------------------
export const FALLBACK_CITIES = [
  { displayName: "Mogi Mirim, SP, Brasil", lat: -22.4335, lng: -46.9531, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Mogi Guaçu, SP, Brasil", lat: -22.3714, lng: -46.9406, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Mogi das Cruzes, SP, Brasil", lat: -23.5222, lng: -46.1884, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Campinas, SP, Brasil", lat: -22.9099, lng: -47.0626, type: "cidade", typeLabel: "Cidade" },
  { displayName: "São Paulo, SP, Brasil", lat: -23.5505, lng: -46.6333, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Sorocaba, SP, Brasil", lat: -23.5019, lng: -47.4526, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Santos, SP, Brasil", lat: -23.9608, lng: -46.3331, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Jundiaí, SP, Brasil", lat: -23.1857, lng: -46.8978, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Piracicaba, SP, Brasil", lat: -22.7386, lng: -47.6481, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Limeira, SP, Brasil", lat: -22.5644, lng: -47.4017, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Ribeirão Preto, SP, Brasil", lat: -21.1704, lng: -47.8103, type: "cidade", typeLabel: "Cidade" },
  { displayName: "São José dos Campos, SP, Brasil", lat: -23.1791, lng: -45.8872, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Rio de Janeiro, RJ, Brasil", lat: -22.9068, lng: -43.1729, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Belo Horizonte, MG, Brasil", lat: -19.9173, lng: -43.9345, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Curitiba, PR, Brasil", lat: -25.4290, lng: -49.2671, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Porto Alegre, RS, Brasil", lat: -30.0346, lng: -51.2177, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Salvador, BA, Brasil", lat: -12.9714, lng: -38.5014, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Brasília, DF, Brasil", lat: -15.7975, lng: -47.8919, type: "cidade", typeLabel: "Cidade" },
  { displayName: "Uberlândia, MG, Brasil", lat: -18.9186, lng: -48.2772, type: "cidade", typeLabel: "Cidade" },
  // Local major trucking routes fallback list
  { displayName: "Rodovia Castelo Branco, SP, Brasil", lat: -23.5134, lng: -47.1264, type: "rua", typeLabel: "Rodovia" },
  { displayName: "Rodovia dos Bandeirantes, SP, Brasil", lat: -22.9904, lng: -47.1601, type: "rua", typeLabel: "Rodovia" },
  { displayName: "Rodovia Dutra, SP, Brasil", lat: -23.2144, lng: -45.9084, type: "rua", typeLabel: "Rodovia" },
  { displayName: "Rodovia Fernão Dias, MG, Brasil", lat: -21.8012, lng: -45.8454, type: "rua", typeLabel: "Rodovia" },
  { displayName: "Rodovia Anhanguera, SP, Brasil", lat: -22.7512, lng: -47.3341, type: "rua", typeLabel: "Rodovia" },
];
