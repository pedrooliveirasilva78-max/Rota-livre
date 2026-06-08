export interface Coordinate {
  lat: number;
  lng: number;
}

export interface RouteStep {
  instruction: string;
  distance: string;
  estimatedTime: string;
  latitude: number;
  longitude: number;
}

export interface RouteOption {
  id: string;
  name: string;
  distance: string;
  duration: string;
  safetyAlerts: string[];
  recommendations: string[];
  steps: RouteStep[];
  coordinates: Coordinate[];
}

export interface RouteIaResponse {
  success: boolean;
  message: string;
  alternativeRoutes: RouteOption[];
}

export interface VehicleType {
  nome: string;
  iconName: string; // Lucide icon name mapping (e.g. "Car", "Bike", "Truck", "Bus")
  desc: string;
}

export interface FleetVehicle {
  id: string;
  nome: string;
  placa: string;
  tipo: string;
  pesoMax: number; // in tons
  cargoType: string; // e.g., "Normal", "Químico Inflamável", "Alimentos"
  ano: string;
  altura?: number; // in meters
  comprimento?: number; // in meters
  tipoCaminhao?: string; // e.g., "Toco", "Truque", "Bi-trem", "Carreta", "Rodotrem"
  // Dynamic Enterprise Telemetry fields
  lat?: number;
  lng?: number;
  status?: "Parado" | "Em Rota" | "Manutenção" | "Disponível";
  velocidade?: number;
  assignedDriverId?: string | null;
}

export interface FleetDriver {
  id: string;
  name: string;
  username: string;
  passwordHash: string; // default logins
  isActive: boolean;
  assignedVehicleId: string | null;
  status: "Disponível" | "Em Rota" | "Parado" | "Descanso";
  telefone?: string;
  cnh?: string;
}

export interface FleetPlan {
  id: "frota-10" | "frota-30" | "frota-50" | "frota-100";
  name: string;
  limit: number;
  price: string;
  desc: string;
}

export interface FleetActivityLog {
  id: string;
  timestamp: string;
  vehicleName: string;
  driverName: string;
  action: string;
  type: "info" | "warning" | "success" | "alert";
}

export interface MapIncident {
  id: string;
  lat: number;
  lng: number;
  category: "buraco" | "blitz" | "rua_estreita" | "acidente" | "outros" | "radar" | "trecho_perigoso" | "problema_estrada";
  title: string;
  description: string;
  isTruckComplaint: boolean;
  reporter?: string;
  reporterLevel?: "Bronze" | "Prata" | "Ouro";
  timestamp: string;
  votes?: number;
  createdAt?: number;
  isConfirmedByMe?: boolean;
}

