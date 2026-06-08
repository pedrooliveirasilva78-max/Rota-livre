import React, { useState, useEffect } from "react";
import { Terminal, RefreshCw } from "lucide-react";
import { RotaLivreAnalytics, SystemLog, UsageStatistics } from "../services/analytics";

interface DiagnosticConsoleProps {
  stats: UsageStatistics;
  logs: SystemLog[];
  onClearLogs: () => void;
  onResetStats: () => void;
  onSimulateError: () => void;
}

export default function DiagnosticConsole({
  stats,
  logs,
  onClearLogs,
  onResetStats,
  onSimulateError,
}: DiagnosticConsoleProps) {
  const [activeLogFilter, setActiveLogFilter] = useState<string>("all");
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const screenViewsObj = (stats.screenViews || {}) as Record<string, number>;
  const screensList: [string, number][] = Object.entries(screenViewsObj).sort((a, b) => b[1] - a[1]);
  const totalViews: number = Object.values(screenViewsObj).reduce((sum, val) => sum + val, 0) || 1;

  const filteredLogs = logs.filter((log) => {
    if (activeLogFilter === "all") return true;
    if (activeLogFilter === "errors") return log.level === "error" || log.level === "critical" || log.category === "crash";
    return log.category === activeLogFilter;
  });

  return (
    <div className="space-y-4">
      {/* Most Visited Screens Bar Chart (Telas Mais Usadas) */}
      <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850/60 space-y-2.5 text-left">
        <p className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-wider">
          📊 Abstração de Demanda por Tela (Nível de Acesso)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {screensList.map(([screen, clicks]) => {
            const perc = Math.max(8, Math.round((clicks / totalViews) * 105));
            const clampedPerc = Math.min(100, perc);
            return (
              <div key={screen} className="space-y-1">
                <div className="flex justify-between text-[9.5px] font-mono text-slate-400 leading-none">
                  <span>{screen}</span>
                  <strong>{clicks} visualizações ({clampedPerc}%)</strong>
                </div>
                <div className="w-full bg-slate-900/60 h-2 rounded-full overflow-hidden border border-slate-850">
                  <div 
                    className="bg-gradient-to-r from-purple-600 to-purple-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${clampedPerc}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Diagnostic Logs Stream Console */}
      <div className="bg-slate-950 border border-slate-850 rounded-xl overflow-hidden flex flex-col h-64 text-left font-sans select-none">
        {/* Console Header Filters */}
        <div className="bg-slate-950 border-b border-slate-850 px-3 py-2 flex items-center justify-between flex-wrap gap-2 text-xs">
          <span className="text-slate-300 font-mono font-bold flex items-center gap-1">
            <Terminal className="w-3 h-3 text-purple-400" /> console_subscriber.sh
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { id: "all", label: "Tudo" },
              { id: "navigation", label: "Rotas" },
              { id: "gps", label: "GPS" },
              { id: "errors", label: "Erros" }
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setActiveLogFilter(btn.id)}
                className={`px-2 py-0.5 rounded font-mono text-[9px] cursor-pointer transition-all ${
                  activeLogFilter === btn.id
                    ? "bg-purple-900/40 text-purple-300 border border-purple-800/65"
                    : "text-slate-500 hover:text-slate-300 border border-transparent"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* Console Logs Lists */}
        <div className="flex-1 overflow-y-auto p-2.5 font-mono text-[9.5px] leading-relaxed space-y-1.5 max-h-[178px] scrollbar-thin">
          {filteredLogs.length === 0 ? (
            <div className="text-slate-600 text-center py-6">
              ~ console output buffer empty or no log matching filters ~
            </div>
          ) : (
            filteredLogs.map((log) => {
              const isCritical = log.level === "critical" || log.category === "crash";
              const isWarning = log.level === "warning";
              
              return (
                <div key={log.id} className="border-b border-slate-900 pb-1 flex flex-col">
                  <div className="flex items-start gap-1 justify-between select-text">
                    <div className="flex items-start gap-1 flex-1">
                      <span className="text-slate-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                      <span className={`font-black uppercase text-[8.5px] px-1 rounded flex-shrink-0 ${
                        isCritical
                          ? "bg-rose-950/85 text-rose-400 border border-rose-900/60"
                          : isWarning
                            ? "bg-amber-950/85 text-amber-400 border border-amber-900/60"
                            : "bg-slate-900 text-slate-300 border border-slate-850"
                      }`}>
                        {log.category}:{log.level}
                      </span>
                      <span className={isCritical ? "text-rose-300 font-semibold text-[9.5px]" : "text-slate-300"}>
                        {log.message}
                      </span>
                    </div>
                    {log.details && (
                      <button
                        type="button"
                        onClick={() => setExpandedLogId(expandedLogId === log.id ? null : log.id)}
                        className="text-[9px] font-mono text-purple-400/80 hover:text-purple-300 underline pl-1.5 cursor-pointer"
                      >
                        {expandedLogId === log.id ? "Recolher" : "Detalhes"}
                      </button>
                    )}
                  </div>
                  {expandedLogId === log.id && log.details && (
                    <pre className="bg-slate-900/80 border border-slate-850 p-2 rounded text-[8.5px] text-slate-400 mt-1.5 overflow-x-auto whitespace-pre-wrap select-text leading-tight font-sans">
                      {log.details}
                    </pre>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Console diagnostics control action strip */}
        <div className="bg-slate-950 border-t border-slate-850 p-2 flex items-center justify-between flex-wrap gap-1.5 text-[9.5px]">
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={onSimulateError}
              className="bg-red-950/50 hover:bg-red-950/80 text-rose-300 hover:text-rose-200 border border-red-900/60 px-2.5 py-1.5 rounded cursor-pointer font-mono font-bold transition-all uppercase"
              title="Gera um evento simulado de crash para debugar telemetria do app"
            >
              ⚠️ Pigar Falha de Teste
            </button>
            <button
              type="button"
              onClick={onResetStats}
              className="bg-slate-900 hover:bg-slate-850 text-slate-400 border border-slate-800 px-2.5 py-1.5 rounded cursor-pointer font-mono transition-all uppercase"
            >
              Resetar Stats
            </button>
          </div>
          <button
            type="button"
            onClick={onClearLogs}
            className="text-purple-400 hover:text-purple-300 font-mono flex items-center gap-1 cursor-pointer hover:underline"
          >
            <RefreshCw className="w-2.5 h-2.5" /> Limpar Histórico Log
          </button>
        </div>
      </div>
    </div>
  );
}
