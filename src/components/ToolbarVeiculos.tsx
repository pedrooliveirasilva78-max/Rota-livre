import { Car, Bike, Truck, Bus, Disc } from "lucide-react";

interface ToolbarVeiculosProps {
  selectedVehicle: string;
  onChangeVehicle: (vehicle: string) => void;
  compact?: boolean;
}

export const VEICULOS = [
  { nome: "Carro", desc: "Passeio regular & rotas rápidas", icon: Car },
  { nome: "Moto", desc: "Tráfego ágil & corredores urbanos", icon: Bike },
  { nome: "Van", desc: "Carga leve & tráfego comercial", icon: Truck },
  { nome: "Ônibus", desc: "Faixas seletivas & rotas integradas", icon: Bus },
  { nome: "Caminhão", desc: "Evita viadutos baixos & balanças", icon: Truck },
  { nome: "Carreta", desc: "Rotas Classe A & limite de peso severo", icon: Disc },
];

export default function ToolbarVeiculos({
  selectedVehicle,
  onChangeVehicle,
  compact = false,
}: ToolbarVeiculosProps) {
  return (
    <div className={`w-full ${compact ? "p-0 bg-transparent border-none shadow-none" : "bg-slate-900/60 backdrop-blur-xl border border-slate-800/60 p-3 rounded-2xl shadow-xl shadow-slate-950/30"}`}>
      {!compact && (
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider font-mono">
            Perfil de Navegação IA
          </span>
          <span className="text-[10px] text-slate-400 font-mono">
            Selecione o veículo para ajustar restrições
          </span>
        </div>
      )}

      <div className="flex gap-2 leading-none overflow-x-auto pb-1.5 scrollbar-thin scrollbar-thumb-purple-800/40 scrollbar-track-transparent">
        {VEICULOS.map((vei) => {
          const isSelected = selectedVehicle === vei.nome;
          const IconComp = vei.icon;

          return (
            <button
              id={`veiculo-btn-${vei.nome.toLowerCase()}`}
              key={vei.nome}
              onClick={() => onChangeVehicle(vei.nome)}
              className={`flex-shrink-0 flex flex-col items-center justify-center p-2 sm:p-3 w-[74px] h-[74px] sm:w-[84px] sm:h-[84px] rounded-xl border text-center transition-all duration-300 relative group cursor-pointer ${
                isSelected
                  ? "bg-purple-600/60 backdrop-blur-md border border-purple-400/60 text-white shadow-lg shadow-purple-600/20 scale-102"
                  : "bg-slate-950/45 backdrop-blur-md border border-white/5 hover:border-purple-500/35 hover:bg-purple-950/20 text-slate-300"
              }`}
            >
              <div className="relative mb-2">
                <IconComp className={`w-5 h-5 ${isSelected ? "text-white" : "text-purple-400 group-hover:text-purple-300 transition-colors"}`} />
                {vei.nome === "Carreta" && (
                  <span className="absolute -top-1 -right-2 text-[8px] bg-amber-500 text-slate-950 font-bold px-0.5 rounded leading-none">
                    XL
                  </span>
                )}
                {vei.nome === "Caminhão" && (
                  <span className="absolute -top-1 -right-2 text-[8px] bg-amber-500 text-slate-950 font-bold px-0.5 rounded leading-none">
                    HG
                  </span>
                )}
              </div>
              
              <span className="text-[11px] font-bold font-display tracking-tight leading-3">
                {vei.nome}
              </span>
              
              <span className={`text-[8px] mt-1 truncate max-w-full block font-sans ${isSelected ? "text-purple-200" : "text-slate-500"}`}>
                {vei.nome === "Carreta" ? "Bitrem" : vei.nome === "Caminhão" ? "Pesado" : "Ecopass"}
              </span>

              {isSelected && (
                <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
