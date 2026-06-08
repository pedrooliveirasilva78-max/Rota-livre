import React from "react";
import { Map as MapIcon } from "lucide-react";
import ReportIncidentTab from "../ReportIncidentTab";

interface PublicRoutesProps {
  isVisible: boolean;
  onBackToMap: () => void;
  incidents: any[];
  checkAuthGate: (feature: string, actionReason: string) => boolean;
  setIncidents: React.Dispatch<React.SetStateAction<any[]>>;
  setVerifiedAlertsCount: React.Dispatch<React.SetStateAction<number>>;
  setCommunityToast: (toast: string | null) => void;
  origin: any;
  setOrigin: (coord: any) => void;
  destinationCoords: any;
  userReputation: any;
  verifiedAlertsCount: number;
  handleVoteIncident: (id: string) => void;
  handleDownvoteIncident: (id: string) => void;
}

export function PublicRoutes({
  isVisible,
  onBackToMap,
  incidents,
  checkAuthGate,
  setIncidents,
  setVerifiedAlertsCount,
  setCommunityToast,
  origin,
  setOrigin,
  destinationCoords,
  userReputation,
  verifiedAlertsCount,
  handleVoteIncident,
  handleDownvoteIncident,
}: PublicRoutesProps) {
  if (!isVisible) return null;

  return (
    <div className="flex-1 p-4 md:p-6 overflow-hidden flex flex-col">
      <div className="max-w-6xl mx-auto h-full flex flex-col overflow-hidden w-full">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 bg-slate-900/40 p-5 rounded-2xl border border-slate-800/40 flex-shrink-0">
          <div>
            <h1 className="font-display font-black text-xl tracking-tight text-white mb-1 uppercase">
              🚨 Central de Alertas e Ocorrências
            </h1>
            <p className="text-slate-400 text-xs text-left font-medium">Comunique buracos na pista, pedágios, barreiras e reduza riscos mecânicos</p>
          </div>
          <button
            onClick={onBackToMap}
            className="self-start sm:self-auto flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white border border-purple-400/50 transition-all font-bold px-4 py-2.5 rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer"
          >
            <MapIcon className="w-4 h-4" /> Voltar ao Mapa
          </button>
        </div>

        <div className="flex-1 overflow-hidden">
          <ReportIncidentTab
            incidents={incidents}
            onAddIncident={(newInc) => {
              if (!checkAuthGate("relatar incidente", "publicar alertas em tempo real e relatórios na comunidade de motoristas")) return;
              setIncidents((prev) => [newInc, ...prev]);
              setTimeout(() => {
                setVerifiedAlertsCount((c) => c + 1);
                setCommunityToast(`🚚 Outro motorista rodando próximo confirmou seu alerta de "${newInc.title}"! +1 Indicação Verdadeira.`);
              }, 2500);
            }}
            onRemoveIncident={(id) => setIncidents((prev) => prev.filter((i) => i.id !== id))}
            userPosition={origin}
            destinationCoords={destinationCoords}
            onCenterOnMap={setOrigin}
            onBackToMap={onBackToMap}
            userReputation={userReputation as "Bronze" | "Prata" | "Ouro"}
            verifiedAlertsCount={verifiedAlertsCount}
            onVoteIncident={handleVoteIncident}
            onDownvoteIncident={handleDownvoteIncident}
            onSimulateUpvote={() => {
              setVerifiedAlertsCount((c) => c + 1);
              setCommunityToast("⚡ Você validou um relato com sucesso de outro condutor nas proximidades! +1 Indicação Verdadeira.");
            }}
          />
        </div>
      </div>
    </div>
  );
}
