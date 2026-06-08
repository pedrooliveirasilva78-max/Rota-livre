import React from "react";
import { Lock, Map } from "lucide-react";
import { SavedRouteItem, TravelHistoryItem } from "../hooks/useOfflineManager";

// Import modular segments
import ProfileSection from "./account/ProfileSection";
import SubscriptionSection from "./account/SubscriptionSection";
import SecuritySection from "./account/SecuritySection";
import SettingsSection from "./account/SettingsSection";

interface AccountTabProps {
  userName: string;
  onUpdateUserName: (name: string) => void;
  userReputation: "Bronze" | "Prata" | "Ouro";
  verifiedAlertsCount: number;
  onSimulateUpvote?: () => void;
  isVoiceActive: boolean;
  onToggleVoice: (active: boolean) => void;
  isHighAccuracy: boolean;
  onToggleHighAccuracy: (active: boolean) => void;
  isOfflineMode: boolean;
  onToggleOffline: (active: boolean) => void;
  fleetCount: number;
  onBackToMap?: () => void;
  
  // High fidelity Offline Props:
  isMapDownloaded: boolean;
  isDownloadingMap: boolean;
  downloadProgress: number;
  downloadOfflineMap: () => void;
  removeDownloadedMap: () => void;
  savedRoutes: SavedRouteItem[];
  travelHistory: TravelHistoryItem[];
  deleteSavedRoute: (id: string) => void;

  // New multi region params
  downloadedRegionIds?: string[];
  activeDownloadingRegionId?: string | null;
  downloadOfflineMapRegionByDetails?: (id: string) => void;
  removeDownloadedRegionMap?: (id: string) => void;
  clearAllOfflineCaches?: () => void;
  approxStorageUsage?: string | number;
  pendingSyncIncidents?: any;

  // Supabase Auth Integration
  sessionUser?: any; // SupabaseProfile | null
  onOpenAuthModal?: (reason?: string) => void;
  onLogout?: () => Promise<void>;
}

export default function AccountTab({
  userName,
  onUpdateUserName,
  userReputation,
  verifiedAlertsCount,
  onSimulateUpvote,
  isVoiceActive,
  onToggleVoice,
  isHighAccuracy,
  onToggleHighAccuracy,
  isOfflineMode,
  onToggleOffline,
  fleetCount,
  onBackToMap,
  isMapDownloaded,
  isDownloadingMap,
  downloadProgress,
  downloadOfflineMap,
  removeDownloadedMap,
  savedRoutes,
  travelHistory,
  deleteSavedRoute,
  downloadedRegionIds = [],
  activeDownloadingRegionId = null,
  downloadOfflineMapRegionByDetails,
  removeDownloadedRegionMap,
  clearAllOfflineCaches,
  approxStorageUsage = 0,
  pendingSyncIncidents = [],
  sessionUser = null,
  onOpenAuthModal,
  onLogout,
}: AccountTabProps) {
  return (
    <div className="w-full max-w-2xl mx-auto space-y-6 p-4 overflow-y-auto max-h-[85vh] scrollbar-thin">
      
      {/* SECTION A: PROFILE OVERVIEW */}
      <ProfileSection
        userName={userName}
        onUpdateUserName={onUpdateUserName}
        userReputation={userReputation}
        verifiedAlertsCount={verifiedAlertsCount}
        fleetCount={fleetCount}
      />

      {/* SECTION B: SUBSCRIPTION (REPUTATION CLIMBS) */}
      <SubscriptionSection
        userReputation={userReputation}
        verifiedAlertsCount={verifiedAlertsCount}
        onSimulateUpvote={onSimulateUpvote}
      />

      {/* SECTION C: SECURITY STATS & SUPABASE SSO */}
      <SecuritySection
        sessionUser={sessionUser}
        onOpenAuthModal={onOpenAuthModal}
        onLogout={onLogout}
      />

      {/* SECTION D: MAP DOWNLOADS AND GPS NAVIGATION */}
      <SettingsSection
        isVoiceActive={isVoiceActive}
        onToggleVoice={onToggleVoice}
        isHighAccuracy={isHighAccuracy}
        onToggleHighAccuracy={onToggleHighAccuracy}
        isOfflineMode={isOfflineMode}
        onToggleOffline={onToggleOffline}
        isMapDownloaded={isMapDownloaded}
        isDownloadingMap={isDownloadingMap}
        downloadProgress={downloadProgress}
        downloadOfflineMap={downloadOfflineMap}
        removeDownloadedMap={removeDownloadedMap}
        savedRoutes={savedRoutes}
        travelHistory={travelHistory}
        deleteSavedRoute={deleteSavedRoute}
        downloadedRegionIds={downloadedRegionIds}
        activeDownloadingRegionId={activeDownloadingRegionId}
        downloadOfflineMapRegionByDetails={downloadOfflineMapRegionByDetails}
        removeDownloadedRegionMap={removeDownloadedRegionMap}
        clearAllOfflineCaches={clearAllOfflineCaches}
        approxStorageUsage={approxStorageUsage}
        pendingSyncIncidents={pendingSyncIncidents}
      />

      {/* FOOTER NAVIGATION CONTROL */}
      {onBackToMap && (
        <button
          onClick={onBackToMap}
          className="w-full bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 hover:text-white border border-purple-500/30 hover:border-purple-400 transition-all font-bold py-3.5 px-4 rounded-xl text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-purple-950/20"
        >
          <Map className="w-4 h-4" /> Voltar para o Mapa Interativo
        </button>
      )}

      {/* 4. Credentials explanation as per guidelines */}
      <div className="bg-slate-950 border border-slate-900 rounded-xl p-4 flex gap-3 text-slate-500 text-[11px] leading-relaxed select-none text-left">
        <Lock className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-slate-400 font-display">Segurança de Senhas & Chaves de API</span>
          <p className="mt-0.5">
            Sua chave do Gemini API e tokens de conexão estão configurados com segurança em nosso servidor back-end. Você pode gerenciá-los diretamente através do painel de segredos da plataforma.
          </p>
        </div>
      </div>

    </div>
  );
}
