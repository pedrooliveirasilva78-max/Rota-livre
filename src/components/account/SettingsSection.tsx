import React, { useState, useEffect } from "react";
import DiagnosticConsole from "../DiagnosticConsole";
import { 
  Map, 
  Volume2, 
  ShieldCheck, 
  WifiOff, 
  Globe, 
  Navigation, 
  Trash2, 
  History, 
  BarChart3, 
  Cpu 
} from "lucide-react";
import { SavedRouteItem, TravelHistoryItem } from "../../hooks/useOfflineManager";
import { RotaLivreAnalytics, SystemLog, UsageStatistics } from "../../services/analytics";

interface SettingsSectionProps {
  isVoiceActive: boolean;
  onToggleVoice: (active: boolean) => void;
  isHighAccuracy: boolean;
  onToggleHighAccuracy: (active: boolean) => void;
  isOfflineMode: boolean;
  onToggleOffline: (active: boolean) => void;
  
  // Offline Props:
  isMapDownloaded: boolean;
  isDownloadingMap: boolean;
  downloadProgress: number;
  downloadOfflineMap: () => void;
  removeDownloadedMap: () => void;
  savedRoutes: SavedRouteItem[];
  travelHistory: TravelHistoryItem[];
  deleteSavedRoute: (id: string) => void;

  downloadedRegionIds?: string[];
  activeDownloadingRegionId?: string | null;
  downloadOfflineMapRegionByDetails?: (id: string) => void;
  removeDownloadedRegionMap?: (id: string) => void;
  clearAllOfflineCaches?: () => void;
  approxStorageUsage?: string | number;
  pendingSyncIncidents?: any;
}

export default function SettingsSection({
  isVoiceActive,
  onToggleVoice,
  isHighAccuracy,
  onToggleHighAccuracy,
  isOfflineMode,
  onToggleOffline,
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
  pendingSyncIncidents = []
}: SettingsSectionProps) {
  const pendingCount = Array.isArray(pendingSyncIncidents) 
    ? pendingSyncIncidents.length 
    : typeof pendingSyncIncidents === "number" 
      ? pendingSyncIncidents 
      : 0;

  const formattedStorage = typeof approxStorageUsage === "number"
    ? `${approxStorageUsage.toFixed(2)} MB`
    : typeof approxStorageUsage === "string"
      ? (approxStorageUsage.toLowerCase().includes("mb") ? approxStorageUsage : `${approxStorageUsage} MB`)
      : "0.00 MB";

  // Telemetry real time states
  const [stats, setStats] = useState<UsageStatistics>(() => RotaLivreAnalytics.getStats());
  const [logs, setLogs] = useState<SystemLog[]>(() => RotaLivreAnalytics.retrieveAllLogs());
  const [usageSeconds, setUsageSeconds] = useState<number>(() => RotaLivreAnalytics.getCumulativeTime());

  useEffect(() => {
    const interval = setInterval(() => {
      setStats(RotaLivreAnalytics.getStats());
      setLogs(RotaLivreAnalytics.retrieveAllLogs());
      setUsageSeconds(RotaLivreAnalytics.getCumulativeTime());
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const handleClearTelemetryLogs = () => {
    RotaLivreAnalytics.clearLogs();
    setLogs([]);
    setStats(RotaLivreAnalytics.getStats());
  };

  const handleResetTelemetryStats = () => {
    RotaLivreAnalytics.resetStats();
    setStats(RotaLivreAnalytics.getStats());
    setUsageSeconds(0);
    setLogs(RotaLivreAnalytics.retrieveAllLogs());
  };

  const handleSimulateCriticalError = () => {
    RotaLivreAnalytics.logEvent(
      "crash",
      "critical",
      "Exceção não tratada capturada por RotaLivreCrashTracker",
      "TypeError: Cannot read properties of undefined (reading 'geolocation_satellite_array') at renderMapEngine inside canvas.ts:140"
    );
    setLogs(RotaLivreAnalytics.retrieveAllLogs());
    setStats(RotaLivreAnalytics.getStats());
  };

  const formatDuration = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h > 0 ? h + "h " : ""}${m}m ${s}s`;
  };

  const availableRegions = [
    { id: "reg-sp", name: "São Paulo - Região Metropolitana", description: "Bairros centrais, marginais Pinheiros/Tietê e anel viário Rodoanel.", tileCount: 45, estSizeMB: 2.4 },
    { id: "reg-dutra", name: "Eixo Rodoviário Rodovia Dutra (SP-RJ)", description: "Cobre do Vale do Paraíba até os acessos do Rio de Janeiro.", tileCount: 88, estSizeMB: 5.2 },
    { id: "reg-bh", name: "Belo Horizonte / Anel Rodoviário", description: "Região metropolitana de BH, Contagem, Betim e acessos da Fernão Dias.", tileCount: 35, estSizeMB: 1.8 }
  ];

  return (
    <div className="space-y-6 font-sans text-left">
      {/* 3. Toggle Control Settings Column */}
      <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-xl space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
          <Map className="w-4 h-4 text-purple-400" />
          <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-200">
            Parâmetros do GPS IA
          </h3>
        </div>

        <div className="space-y-3.5 divide-y divide-slate-800">
          {/* Toggle 1: Voice Guidance */}
          <div className="flex items-center justify-between py-1 font-sans">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-purple-400" /> Áudio-Guia por IA Ativo
              </span>
              <p className="text-[10px] text-slate-500 max-w-[280px]">
                O GPS fala comandos de voz e avisos de pontes usando síntese adaptada.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                id="voice-toggle"
                type="checkbox"
                checked={isVoiceActive}
                onChange={(e) => onToggleVoice(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600 peer-checked:after:bg-white" />
            </label>
          </div>

          {/* Toggle 2: High Accuracy Location */}
          <div className="flex items-center justify-between pt-3 font-sans">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-purple-400" /> Sensor GPS Alta Precisão
              </span>
              <p className="text-[10px] text-slate-500 max-w-[280px]">
                Utiliza a API Geolocation real do navegador para focar na posição atual.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isHighAccuracy}
                onChange={(e) => onToggleHighAccuracy(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600 peer-checked:after:bg-white" />
            </label>
          </div>

          {/* Toggle 3: Simulated Offline Mode */}
          <div className="flex items-center justify-between pt-3 font-sans">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                <WifiOff className="w-4 h-4 text-purple-400" /> Modo de Navegação Offline Ativo
              </span>
              <p className="text-[10px] text-slate-500 max-w-[280px]">
                Navega instantaneamente sem dados de internet usando mapas baixados e rotas cacheadas.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                id="offline-mode-toggle"
                type="checkbox"
                checked={isOfflineMode}
                onChange={(e) => onToggleOffline(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600 peer-checked:after:bg-white" />
            </label>
          </div>
        </div>
      </div>

      {/* Cartographic Offline Map & Synchronize Base */}
      <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-purple-400" />
            <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-200">
              Gerenciar Cartografia Offline
            </h3>
          </div>
          <div className="text-right flex flex-col items-end font-mono">
            <span className="text-[9px] leading-none text-slate-400">Armazenamento Alocado</span>
            <span className="text-xs font-bold text-purple-400 mt-1">{formattedStorage} / 50 MB</span>
          </div>
        </div>

        {pendingCount > 0 && (
          <div className="bg-amber-955/20 border border-amber-900/40 p-3 rounded-xl flex items-center justify-between gap-2.5">
            <div className="text-left font-sans">
              <p className="text-[11px] font-bold text-amber-300">📡 Reportes Pendentes de Sincronização</p>
              <p className="text-[9.5px] text-slate-400 mt-0.5">Você inseriu {pendingCount} ocorrências e alertas de IA enquanto estava offline.</p>
            </div>
            {isOfflineMode ? (
              <span className="text-[8.5px] font-mono font-bold text-amber-400 border border-amber-800/50 px-2 py-1 rounded bg-amber-950/30">Aguardando Rede</span>
            ) : (
              <button 
                onClick={clearAllOfflineCaches} 
                className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-black text-[9px] font-mono px-2.5 py-1.5 rounded-lg cursor-pointer transition-all uppercase"
              >
                Sincronizar
              </button>
            )}
          </div>
        )}

        <div className="space-y-3 pt-1">
          <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
            Baixe e armazene localmente bancos de dados geográficos da malha rodoviária. Quando estiver off-line, o GPS continuará funcionando normalmente com esses trajetos pré-carregados.
          </p>

          <div className="space-y-2.5">
            {availableRegions.map((region) => {
              const isDownloaded = downloadedRegionIds.includes(region.id);
              const isThisDownloading = activeDownloadingRegionId === region.id;

              return (
                <div key={region.id} className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left font-sans">
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <span>{region.name}</span>
                      {isDownloaded && <span className="bg-emerald-950/50 text-emerald-400 border border-emerald-800/60 font-mono text-[7px] font-black uppercase px-1 rounded">Mundo Local</span>}
                    </p>
                    <p className="text-[10px] text-slate-400 leading-normal mt-1">{region.description}</p>
                    <p className="text-[9px] text-slate-500 font-mono mt-1">{region.tileCount} tiles mapeados • {region.estSizeMB} MB estimativo</p>
                  </div>

                  <div className="flex-shrink-0 self-center">
                    {isThisDownloading ? (
                      <div className="flex flex-col items-end gap-1.5 font-mono w-28">
                        <div className="flex justify-between w-full text-[9px] text-purple-400">
                          <span>Baixando...</span>
                          <span>{downloadProgress}%</span>
                        </div>
                        <div className="w-full bg-slate-850 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-purple-500 h-full rounded transition-all duration-100" style={{ width: `${downloadProgress}%` }}></div>
                        </div>
                      </div>
                    ) : isDownloaded ? (
                      <button
                        onClick={() => removeDownloadedRegionMap && removeDownloadedRegionMap(region.id)}
                        className="bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-red-400 border border-slate-800 hover:border-red-950/40 px-3 py-1.5 rounded-lg text-[10px] font-mono cursor-pointer transition-all flex items-center gap-1"
                        title="Liberar espaço de armazenamento"
                      >
                        Deletar
                      </button>
                    ) : (
                      <button
                        onClick={() => downloadOfflineMapRegionByDetails && downloadOfflineMapRegionByDetails(region.id)}
                        disabled={isDownloadingMap}
                        className={`font-bold font-mono text-[10px] uppercase px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1 cursor-pointer ${
                          isDownloadingMap 
                            ? "bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed" 
                            : "bg-purple-600 hover:bg-purple-500 text-white border-purple-400/30"
                        }`}
                      >
                        Baixar
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {downloadedRegionIds.length > 0 && clearAllOfflineCaches && (
            <button 
              onClick={clearAllOfflineCaches}
              className="w-full bg-slate-950 hover:bg-red-950/20 text-slate-500 hover:text-red-400 border border-slate-850 hover:border-red-950/40 py-2 rounded-lg text-[10px] font-mono transition-all font-bold cursor-pointer uppercase tracking-wider"
            >
              🔄 Limpar Todos os Mapas e Memória Cache
            </button>
          )}
        </div>

        {/* Saved Routes */}
        <div className="space-y-2.5 pt-3 border-t border-slate-850 text-left font-sans">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
            Rotas Armazenadas em Cache ({savedRoutes.length})
          </label>
          
          {savedRoutes.length === 0 ? (
            <div className="text-center p-3.5 bg-slate-950/30 rounded-xl border border-slate-855 text-slate-500 text-[11px] font-mono">
              Nenhuma rota pesquisada foi arquivada ainda. Busque destinos online para salvá-los automaticamente.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto scrollbar-thin">
              {savedRoutes.map((route) => (
                <div 
                  key={route.id}
                  className="bg-slate-950 p-2.5 rounded-lg border border-slate-850 flex items-center justify-between text-xs"
                >
                  <div className="min-w-0 pr-2 text-left">
                    <p className="font-semibold text-slate-200 truncate flex items-center gap-1">
                      <Navigation className="w-3 h-3 text-purple-400" /> {route.destination}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                      {route.routes[0]?.distance || "0km"} • {route.routes[0]?.duration || "0m"} • {route.routes[0]?.steps?.length || 0} passos salvos
                    </p>
                  </div>
                  <button
                    onClick={() => deleteSavedRoute(route.id)}
                    className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-955/20 rounded cursor-pointer transition-all self-center"
                    title="Excluir do cache"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Travel Log / History */}
        <div className="space-y-2.5 pt-2 text-left font-sans">
          <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1">
            <History className="w-3.5 h-3.5 text-purple-400" /> Histórico Recente de Entregas
          </label>

          <div className="bg-slate-950 rounded-xl border border-slate-850 divide-y divide-slate-900 overflow-hidden max-h-44 overflow-y-auto scrollbar-thin">
            {travelHistory.map((history) => (
              <div key={history.id} className="p-3 text-xs flex items-center justify-between text-left">
                <div>
                  <p className="font-semibold text-slate-200">{history.destination}</p>
                  <p className="text-[9px] text-slate-500 font-mono mt-0.5 flex items-center gap-2">
                    <span>Veículo: <strong>{history.vehicle}</strong></span>
                    <span>•</span>
                    <span>{history.date}</span>
                  </p>
                </div>
                <div className="text-right font-mono">
                  <p className="text-purple-400 font-semibold">{history.distance}</p>
                  <p className="text-[9px] text-slate-550">{history.duration}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Observability & Real-Time Analytics Dashboard */}
      <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-purple-400" />
            <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-200">
              Observabilidade de Operação & Telemetria
            </h3>
          </div>
          <span className="bg-purple-950/40 text-purple-300 border border-purple-800/50 font-mono text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
            <Cpu className="w-2.5 h-2.5 animate-pulse text-purple-400" />
            Status: Saudável
          </span>
        </div>

        <p className="text-[11px] text-slate-400 leading-normal font-sans">
          Painel de métricas ativas de Beta para auditar o comportamento do motor síncrono da IA, desvios calculados e logs estruturados de telemetria.
        </p>

        {/* Dynamic Analytics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-sans">
          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-850/60 text-left font-mono">
            <span className="text-[8.5px] text-slate-500 uppercase tracking-wider block">Tempo de Uso</span>
            <span className="text-sm font-black text-purple-300 mt-1 block truncate">
              {formatDuration(usageSeconds)}
            </span>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-850/60 text-left font-mono">
            <span className="text-[8.5px] text-slate-500 uppercase tracking-wider block">Sucesso Navegação</span>
            <span className="text-sm font-black text-emerald-400 mt-1 block">
              {stats.routeStats.completed} <span className="text-[9px] text-slate-550 font-normal">de {stats.routeStats.calculated}</span>
            </span>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-850/60 text-left font-mono">
            <span className="text-[8.5px] text-slate-500 uppercase tracking-wider block">Desvios / Abandonos</span>
            <span className="text-sm font-black text-amber-500 mt-1 block">
              {stats.routeStats.abandoned} <span className="text-[9px] text-slate-550 font-normal">cancelas</span>
            </span>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-850/60 text-left font-mono">
            <span className="text-[8.5px] text-slate-550 uppercase tracking-wider block">Erros Georeferência</span>
            <span className={`text-sm font-black mt-1 block ${stats.gpsErrors > 0 ? "text-rose-400" : "text-slate-500"}`}>
              {stats.gpsErrors} <span className="text-[9px] text-slate-550 font-normal">alertas</span>
            </span>
          </div>
        </div>

        <DiagnosticConsole
          stats={stats}
          logs={logs}
          onClearLogs={handleClearTelemetryLogs}
          onResetStats={handleResetTelemetryStats}
          onSimulateError={handleSimulateCriticalError}
        />
      </div>
    </div>
  );
}
