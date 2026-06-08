import React from "react";
import { Map as MapIcon } from "lucide-react";
import AccountTab from "../AccountTab";

interface PremiumRoutesProps {
  isVisible: boolean;
  onBackToMap: () => void;
  userName: string;
  onUpdateUserName: (name: string) => void;
  userReputation: any;
  verifiedAlertsCount: number;
  setVerifiedAlertsCount: React.Dispatch<React.SetStateAction<number>>;
  setCommunityToast: (toast: string | null) => void;
  isVoiceActive: boolean;
  setIsVoiceActive: (active: boolean) => void;
  isOfflineMode: boolean;
  checkAuthGate: (feature: string, actionReason: string) => boolean;
  setIsOfflineMode: (mode: boolean) => void;
  fleetCount: number;
  isMapDownloaded: boolean;
  isDownloadingMap: boolean;
  downloadProgress: number;
  downloadOfflineMap: () => void;
  removeDownloadedMap: () => void;
  savedRoutes: any[];
  travelHistory: any[];
  deleteSavedRoute: (id: string) => void;
  downloadedRegionIds: string[];
  activeDownloadingRegionId: string | null;
  downloadOfflineMapRegionByDetails: (id: string) => void;
  removeDownloadedRegionMap: (id: string) => void;
  clearAllOfflineCaches: any;
  approxStorageUsage: string;
  pendingSyncIncidents: number;
  sessionUser: any;
  onOpenAuthModal: (reason: string) => void;
  handleLogout: () => void;
}

export function PremiumRoutes({
  isVisible,
  onBackToMap,
  userName,
  onUpdateUserName,
  userReputation,
  verifiedAlertsCount,
  setVerifiedAlertsCount,
  setCommunityToast,
  isVoiceActive,
  setIsVoiceActive,
  isOfflineMode,
  checkAuthGate,
  setIsOfflineMode,
  fleetCount,
  isMapDownloaded,
  isDownloadingMap,
  downloadProgress,
  downloadOfflineMap,
  removeDownloadedMap,
  savedRoutes,
  travelHistory,
  deleteSavedRoute,
  downloadedRegionIds,
  activeDownloadingRegionId,
  downloadOfflineMapRegionByDetails,
  removeDownloadedRegionMap,
  clearAllOfflineCaches,
  approxStorageUsage,
  pendingSyncIncidents,
  sessionUser,
  onOpenAuthModal,
  handleLogout,
}: PremiumRoutesProps) {
  if (!isVisible) return null;

  return (
    <div className="flex-1 p-6 overflow-hidden">
      <div className="max-w-4xl mx-auto h-full flex flex-col">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 bg-slate-900/40 p-5 rounded-2xl border border-slate-800/40">
          <div>
            <h1 className="font-display font-black text-2xl tracking-tight text-white mb-1 uppercase">
              ⚙ Configurações de Viagem
            </h1>
            <p className="text-slate-400 text-xs text-left font-medium">Controle as preferências do seu áudio-guia e sensor de GPS</p>
          </div>
          <button
            onClick={onBackToMap}
            className="self-start sm:self-auto flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white border border-purple-400/50 transition-all font-bold px-4 py-2.5 rounded-xl text-xs font-mono uppercase tracking-wider cursor-pointer"
          >
            <MapIcon className="w-4 h-4" /> Voltar ao Mapa
          </button>
        </div>

        <AccountTab
          userName={userName}
          onUpdateUserName={onUpdateUserName}
          userReputation={userReputation as "Bronze" | "Prata" | "Ouro"}
          verifiedAlertsCount={verifiedAlertsCount}
          onSimulateUpvote={() => {
            setVerifiedAlertsCount((c) => c + 1);
            setCommunityToast("🚚 Outros motoristas nas proximidades confirmaram seu alerta de trânsito! +1 Indicação Verdadeira.");
          }}
          isVoiceActive={isVoiceActive}
          onToggleVoice={setIsVoiceActive}
          isHighAccuracy={true}
          onToggleHighAccuracy={() => {}}
          isOfflineMode={isOfflineMode}
          onToggleOffline={(val) => {
            if (val && !checkAuthGate("modo offline", "ativar o modo de navegação 100% offline")) return;
            setIsOfflineMode(val);
          }}
          fleetCount={fleetCount}
          onBackToMap={onBackToMap}
          isMapDownloaded={isMapDownloaded}
          isDownloadingMap={isDownloadingMap}
          downloadProgress={downloadProgress}
          downloadOfflineMap={() => checkAuthGate("offline", "baixar mapas regionais de suporte offline") && downloadOfflineMap()}
          removeDownloadedMap={removeDownloadedMap}
          savedRoutes={savedRoutes}
          travelHistory={travelHistory}
          deleteSavedRoute={deleteSavedRoute}
          downloadedRegionIds={downloadedRegionIds}
          activeDownloadingRegionId={activeDownloadingRegionId}
          downloadOfflineMapRegionByDetails={(id) => checkAuthGate("offline", "baixar mapas regionais de suporte offline") && downloadOfflineMapRegionByDetails(id)}
          removeDownloadedRegionMap={removeDownloadedRegionMap}
          clearAllOfflineCaches={clearAllOfflineCaches}
          approxStorageUsage={approxStorageUsage}
          pendingSyncIncidents={pendingSyncIncidents}
          sessionUser={sessionUser}
          onOpenAuthModal={onOpenAuthModal}
          onLogout={handleLogout as any}
        />
      </div>
    </div>
  );
}
