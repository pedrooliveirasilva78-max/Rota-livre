import React, { useState } from "react";
import { 
  Megaphone, 
  MapPin, 
  Sparkles, 
  Filter, 
  Eye, 
  ArrowRight, 
  CheckCircle,
  ShieldAlert,
  Trash2,
  ThumbsDown,
  UserCheck,
  Award
} from "lucide-react";
import { Coordinate, MapIncident } from "../types";
import { getElapsedTimeLabel } from "../hooks/useIncidentManager";

interface ReportIncidentTabProps {
  incidents: MapIncident[];
  onAddIncident: (newInc: any) => void;
  onRemoveIncident?: (id: string) => void;
  userPosition: Coordinate;
  destinationCoords: Coordinate | null;
  onCenterOnMap: (coord: Coordinate) => void;
  onBackToMap: () => void;
  userReputation: "Bronze" | "Prata" | "Ouro";
  verifiedAlertsCount?: number;
  onVoteIncident?: (id: string) => void;
  onDownvoteIncident?: (id: string) => void;
  onSimulateUpvote?: () => void;
}

const SOLVED_HISTORY = [
  { id: "hist-1", title: "Cratera Tampada Km 23", category: "buraco", reporter: "Valdir PX", description: "Prefeitura e concessionária realizaram recapeamento asfáltico completo nesta faixa.", solvedAt: "Há 3 horas" },
  { id: "hist-2", title: "Fiação Baixa Elevada na Marginal", category: "rua_estreita", reporter: "Marcos Bitrem", description: "Equipe de telefonia elevou os cabos soltos para 5.50m de gabarito útil. Passagem segura.", solvedAt: "Ontem" },
  { id: "hist-3", title: "Acidente Desobstruído SP-330", category: "acidente", reporter: "Polícia Rodoviária", description: "Pista lavada de estilhaços e veículos rebocados. Fluxo rodando normalmente.", solvedAt: "Há 2 dias" },
];

export default function ReportIncidentTab({
  incidents,
  onAddIncident,
  onRemoveIncident,
  userPosition,
  destinationCoords,
  onCenterOnMap,
  onBackToMap,
  userReputation,
  verifiedAlertsCount = 0,
  onVoteIncident,
  onDownvoteIncident,
  onSimulateUpvote,
}: ReportIncidentTabProps) {
  const [reportText, setReportText] = useState("");
  const [reportLocationType, setReportLocationType] = useState<"current" | "destination">("current");
  const [activeFilter, setActiveFilter] = useState<"all" | "buraco" | "blitz" | "rua_estreita">("all");
  const [feedType, setFeedType] = useState<"active" | "history" | "ranking">("active");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  // Suggested report ideas
  const suggestions = [
    { label: "🕳️ Cratera na Faixa Direita", text: "Buraco muito profundo e largo atrapalhando caminhões na faixa da direita" },
    { label: "👮 Blitz Balança Ativa", text: "Blitz policial rodoviária com balança móvel ativa no quilômetro atual" },
    { label: "🌉 Viaduto com Gabarito Curto", text: "Fiação pendurada com risco de colisão e altura limite de apenas 4.2 metros" },
    { label: "⚠️ Pista Escorregadia / Óleo", text: "Vazamento de óleo na pista estendendo-se por quase 500 metros perigosos" }
  ];

  const handlePostReport = async () => {
    if (!reportText.trim()) return;
    setIsSubmitting(true);
    setSubmitError(null);

    // Calculate approximate coordinate depending on selection
    let reportLat = userPosition.lat + (Math.random() - 0.5) * 0.002;
    let reportLng = userPosition.lng + (Math.random() - 0.5) * 0.002;

    if (reportLocationType === "destination" && destinationCoords) {
      reportLat = destinationCoords.lat + (Math.random() - 0.5) * 0.002;
      reportLng = destinationCoords.lng + (Math.random() - 0.5) * 0.002;
    }

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      const token = sessionStorage.getItem("rota_livre_jwt");
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch("/api/analyze-report", {
        method: "POST",
        headers,
        body: JSON.stringify({
          text: reportText,
          position: { lat: reportLat, lng: reportLng }
        })
      });

      if (!response.ok) {
        throw new Error("Erro na comunicação com o serviço de análise IA.");
      }

      const result = await response.json();
      
      if (result.success && result.incident) {
        const newInc = {
          id: `user-inc-${Date.now()}`,
          lat: reportLat,
          lng: reportLng,
          category: result.incident.category || "buraco",
          title: result.incident.title || "Incidente Reportado",
          description: result.incident.description || reportText,
          isTruckComplaint: !!result.incident.isTruckComplaint,
          reporter: "Você",
          reporterLevel: userReputation,
          votes: 0,
          downvotes: 0,
          createdAt: Date.now()
        };

        onAddIncident(newInc);
        setReportText("");
        setShowSuccessToast(true);
        setTimeout(() => setShowSuccessToast(false), 5000);
      } else {
        throw new Error(result.message || "A inteligência artificial não conseguiu catalogar o alerta.");
      }
    } catch (err: any) {
      setSubmitError(err.message || "Erro de rede ao conectar com o analisador de incidentes.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredIncidents = incidents.filter((inc) => {
    if (activeFilter === "all") return true;
    return inc.category === activeFilter;
  });

  return (
    <div className="flex-1 flex flex-col lg:flex-row gap-6 h-full overflow-hidden">
      
      {/* Scrollable Form & Quick Actions container (Left side) */}
      <div className="flex-1 flex flex-col space-y-4 overflow-y-auto pr-1">
        
        {/* Quick entry box */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-black text-sm text-white uppercase tracking-wider">Reportar Ocorrência em Tempo Real</h2>
              <p className="text-[10px] text-slate-400">Classificação inteligente do relato executada por nossa IA</p>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[11px] font-mono text-slate-400 uppercase">O que você observou no caminho?  ✍️</label>
            <textarea
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              placeholder="Ex: Perto do cruzamento tem um buraco gigante que cabe um pneu inteiro, ou avistei blitz policial..."
              rows={3}
              className="w-full text-xs p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-all resize-none"
            />
          </div>

          {/* Quick Suggestions clickable tags */}
          <div className="space-y-1.5">
            <span className="text-[9px] font-mono text-slate-500 uppercase block">Ideias de relatos rápidos:</span>
            <div className="flex flex-wrap gap-1.5">
              {suggestions.map((sug, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setReportText(sug.text)}
                  className="bg-slate-950 hover:bg-slate-800 text-[10px] text-slate-400 hover:text-slate-200 py-1 px-2.5 rounded-lg border border-slate-800/80 transition-all cursor-pointer text-left"
                >
                  {sug.label}
                </button>
              ))}
            </div>
          </div>

          {/* Location placement setting */}
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-purple-400" />
              <span className="text-[11px] font-semibold text-slate-300">Vincular Local do Alerta:</span>
            </div>
            
            <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setReportLocationType("current")}
                className={`flex-1 sm:flex-none text-[10px] py-1 px-3.5 rounded-md font-medium transition-all whitespace-nowrap cursor-pointer ${
                  reportLocationType === "current" 
                    ? "bg-purple-600 text-white shadow" 
                    : "text-slate-400 hover:text-slate-300"
                }`}
              >
                Minha Posição Atual
              </button>
              <button
                type="button"
                disabled={!destinationCoords}
                onClick={() => setReportLocationType("destination")}
                className={`flex-1 sm:flex-none text-[10px] py-1 px-3.5 rounded-md font-medium transition-all whitespace-nowrap cursor-pointer ${
                  !destinationCoords ? "opacity-50 cursor-not-allowed" : ""
                } ${
                  reportLocationType === "destination" 
                    ? "bg-purple-600 text-white shadow" 
                    : "text-slate-400 hover:text-slate-300"
                }`}
              >
                Próximo ao Destino
              </button>
            </div>
          </div>

          {submitError && (
            <p className="text-[10px] font-mono text-red-400 bg-red-950/30 p-2 rounded-lg border border-red-900/40">
              ❌ {submitError}
            </p>
          )}

          {showSuccessToast && (
            <div className="bg-emerald-950/80 border border-emerald-900/50 p-2.5 rounded-xl flex items-center gap-2 text-xs text-emerald-300 animate-pulse">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>Relato registrado! Nossa Inteligência Artificial identificou a gravidade e o adicionou aos mapas ativos da frota.</span>
            </div>
          )}

          <button
            type="button"
            onClick={handlePostReport}
            disabled={isSubmitting || !reportText.trim()}
            className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-55 text-white py-3 rounded-xl font-bold font-display text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-900/35 border border-purple-500/40 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                <span>Análise de IA classificando ocorrência...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-purple-200" />
                <span>Enviar Relatório Inteligente</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Dynamic Incidents Feed list (Right side) */}
      <div className="w-full lg:w-[380px] bg-slate-900 border border-slate-800 rounded-2xl shadow-xl flex flex-col overflow-hidden h-[450px] lg:h-full">
        
        {/* Sidebar Header with 3 Sub-Tabs */}
        <div className="p-4 border-b border-slate-800 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-purple-400" />
              <h3 className="text-xs font-display font-black text-white uppercase tracking-wide">Comunidade e Reputação</h3>
            </div>
          </div>
          
          <div className="grid grid-cols-3 bg-slate-950 p-1 rounded-xl border border-slate-850">
            <button
              type="button"
              onClick={() => setFeedType("active")}
              className={`py-1.5 text-[9px] font-mono uppercase tracking-wider font-bold rounded-lg cursor-pointer transition-all ${
                feedType === "active" ? "bg-slate-800 text-purple-400 font-extrabold" : "text-slate-500 hover:text-slate-350"
              }`}
            >
              Ativos ({filteredIncidents.length})
            </button>
            <button
              type="button"
              onClick={() => setFeedType("history")}
              className={`py-1.5 text-[9px] font-mono uppercase tracking-wider font-bold rounded-lg cursor-pointer transition-all ${
                feedType === "history" ? "bg-slate-800 text-purple-400 font-extrabold" : "text-slate-500 hover:text-slate-350"
              }`}
            >
              Histórico
            </button>
            <button
              type="button"
              onClick={() => setFeedType("ranking")}
              className={`py-1.5 text-[9px] font-mono uppercase tracking-wider font-bold rounded-lg cursor-pointer transition-all ${
                feedType === "ranking" ? "bg-slate-800 text-purple-400 font-extrabold" : "text-slate-500 hover:text-slate-350"
              }`}
            >
              🏆 Ranking
            </button>
          </div>
        </div>

        {/* Tab 1: Active community reports map list */}
        {feedType === "active" && (
          <>
            {/* Categories togglers */}
            <div className="p-2 bg-slate-950/80 border-b border-slate-800/50 flex gap-1 overflow-x-auto scrollbar-none">
              <button
                type="button"
                onClick={() => setActiveFilter("all")}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                  activeFilter === "all" ? "bg-slate-800 text-white font-bold" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Todos
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter("buraco")}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                  activeFilter === "buraco" ? "bg-amber-600/20 text-amber-300 hover:bg-amber-500/20" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Buracos
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter("blitz")}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                  activeFilter === "blitz" ? "bg-blue-600/20 text-blue-300 hover:bg-blue-500/20" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Blitz
              </button>
              <button
                type="button"
                onClick={() => setActiveFilter("rua_estreita")}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                  activeFilter === "rua_estreita" ? "bg-rose-600/20 text-rose-300 hover:bg-rose-500/20" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                🚛 Gábarito / Limite
              </button>
            </div>

            {/* Incremental incidents list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/15">
              {filteredIncidents.length === 0 ? (
                <div className="text-center py-10 text-slate-500 space-y-2">
                  <ShieldAlert className="w-8 h-8 mx-auto text-slate-700 animate-pulse" />
                  <p className="text-[10px] font-mono">Sem alertas ativos relatados sob esta categoria.</p>
                </div>
              ) : (
                filteredIncidents.map((inc) => {
                  let catColor = "text-purple-400 bg-purple-950/30 border-purple-900/40";
                  let catLabel = "Geral";
                  if (inc.category === "buraco") {
                    catColor = "text-amber-400 bg-amber-950/30 border-amber-900/40";
                    catLabel = "Buraco";
                    inc.timestamp = inc.timestamp || getElapsedTimeLabel(inc.createdAt || Date.now());
                  } else if (inc.category === "blitz") {
                    catColor = "text-blue-400 bg-blue-950/30 border-blue-900/40";
                    catLabel = "Blitz";
                  } else if (inc.category === "rua_estreita") {
                    catColor = "text-rose-400 bg-rose-950/30 border-rose-900/40";
                    catLabel = "Caminhão / Gabarito";
                  } else if (inc.category === "acidente") {
                    catColor = "text-orange-400 bg-orange-950/30 border-orange-900/40";
                    catLabel = "Acidente";
                  } else if (inc.category === "trecho_perigoso") {
                    catColor = "text-red-400 bg-red-950/30 border-red-900/40 font-bold animate-pulse";
                    catLabel = "⚠️ Trecho Perigoso";
                  }

                  const isVoted = !!localStorage.getItem(`voted_inc_${inc.id}`);
                  const isSpammed = !!localStorage.getItem(`spam_inc_${inc.id}`);

                  return (
                    <div 
                      key={inc.id} 
                      className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3 space-y-2.5 hover:border-slate-700 transition-all text-left"
                    >
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`text-[8px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${catColor}`}>
                              {catLabel}
                            </span>
                            {inc.isTruckComplaint && (
                              <span className="text-[8px] font-mono font-bold uppercase bg-yellow-400 text-slate-950 px-1.5 py-0.5 rounded">
                                Queixa Caminoneiro 🚛
                              </span>
                            )}
                          </div>
                          <h4 className="font-display font-bold text-xs text-slate-100">{inc.title}</h4>
                        </div>

                        {onRemoveIncident && inc.reporter === "Você" && (
                          <button
                            type="button"
                            onClick={() => onRemoveIncident(inc.id)}
                            className="text-slate-500 hover:text-red-400 p-1 rounded transition-all cursor-pointer"
                            title="Remover meu relato"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <p className="text-[10px] text-slate-400 leading-relaxed font-normal">{inc.description}</p>

                      <div className="flex items-center justify-between text-[8px] font-mono text-slate-500 border-t border-slate-800/40 pt-2 flex-wrap gap-2">
                        <span className="flex items-center gap-1 flex-wrap">
                          Ref: {inc.timestamp || "Agora mesmo"} • Por: <strong className="text-slate-300">{inc.reporter || "Comunidade"}</strong> • Reputação: <strong className="text-purple-300 font-bold">{inc.reporterLevel === "Ouro" ? "👑 Confiável" : inc.reporterLevel === "Prata" ? "⭐ Ativo" : "🛡️ Colaborador"}</strong>
                        </span>

                        <div className="flex items-center gap-1.5">
                          {/* Confirm vote */}
                          <button
                            type="button"
                            onClick={() => {
                              if (isVoted) return;
                              localStorage.setItem(`voted_inc_${inc.id}`, "voted");
                              if (onVoteIncident) {
                                onVoteIncident(inc.id);
                              } else if (onSimulateUpvote) {
                                onSimulateUpvote();
                              }
                            }}
                            className={`text-[8px] font-bold px-2 py-0.5 rounded border transition-all cursor-pointer flex items-center gap-1 ${
                              isVoted 
                                ? "bg-emerald-950/40 border-emerald-800 text-emerald-400"
                                : "bg-slate-950 hover:bg-slate-800 border-slate-850 text-slate-300"
                            }`}
                            disabled={isVoted}
                          >
                            👍 {inc.votes > 0 ? inc.votes : ""} Confirmar Alerta
                          </button>

                          {/* Flag spam */}
                          <button
                            type="button"
                            onClick={() => {
                              if (isSpammed) return;
                              localStorage.setItem(`spam_inc_${inc.id}`, "spam");
                              if (onDownvoteIncident) {
                                onDownvoteIncident(inc.id);
                              }
                            }}
                            className={`text-[8px] font-bold p-1 rounded border transition-all cursor-pointer flex items-center justify-center ${
                              isSpammed 
                                ? "bg-red-950/40 border-red-800 text-red-400"
                                : "bg-slate-950 hover:bg-slate-850 border-slate-850 hover:text-red-400 text-slate-400"
                            }`}
                            title="Indicar Alerta Falso (Spam)"
                            disabled={isSpammed}
                          >
                            <ThumbsDown className="w-3 h-3" />
                          </button>

                          {/* Go to map */}
                          <button
                            type="button"
                            onClick={() => {
                              onCenterOnMap({ lat: inc.lat, lng: inc.lng });
                              onBackToMap();
                            }}
                            className="text-purple-400 hover:text-purple-200 font-bold flex items-center gap-0.5 transition-all cursor-pointer"
                          >
                            <Eye className="w-3 h-3" /> MAPA
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}

        {/* Tab 2: Historic of solved reports */}
        {feedType === "history" && (
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/15">
            <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1 block text-left">
              <h4 className="text-[10px] font-bold text-slate-300 uppercase font-mono flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-emerald-400" /> Histórico de Resoluções Coletivas
              </h4>
              <p className="text-[9px] text-slate-400 leading-normal">
                Sinalizações que foram limpas de forma colaborativa pelos motoristas de frota corporativa e patrulheiros autônomos nas últimas 24h.
              </p>
            </div>

            {SOLVED_HISTORY.map((hist) => (
              <div key={hist.id} className="bg-slate-900/60 border border-slate-850 rounded-xl p-3 space-y-1 block text-left">
                <div className="flex justify-between items-center">
                  <span className="text-[8px] font-mono text-emerald-400 bg-emerald-950/30 border border-emerald-900/40 px-1.5 py-0.5 rounded">
                    ✓ RESOLVIDO
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">{hist.solvedAt}</span>
                </div>
                <h5 className="font-display font-medium text-xs text-slate-200 mt-1">{hist.title}</h5>
                <p className="text-[9.5px] text-slate-400 font-normal">{hist.description}</p>
                <div className="text-[8.5px] text-slate-500 font-mono pt-1 text-right">
                  Verificado por: <strong>{hist.reporter}</strong>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Gamified Ranking structure */}
        {feedType === "ranking" && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/15">
            <div className="p-3 bg-purple-950/20 border border-purple-900/30 rounded-xl space-y-1 block text-left">
              <h4 className="text-[10px] font-bold text-purple-300 uppercase font-mono flex items-center gap-1">
                🏆 Quadro de Líderes (Brasil)
              </h4>
              <p className="text-[9px] text-slate-400 leading-normal">
                Confirmações verdadeiras dão XP. Motoristas e frotistas ativos ajudam a desviar de multas ou gabarito inadequado. Participe!
              </p>
            </div>

            <div className="space-y-2 block text-left">
              {[
                { pos: 1, name: "Valdir PX (Scania 450)", score: 142, badge: "Patrulheiro Elite", status: "🥇 " },
                { pos: 2, name: "Marcos Bitrem (Volvo FH)", score: 98, badge: "Motorista Confiável", status: "🥈 " },
                { pos: 3, name: "Você (Condutor)", score: verifiedAlertsCount * 12, badge: userReputation === "Ouro" ? "Patrulheiro Elite" : userReputation === "Prata" ? "Motorista Confiável" : "Colaborador Ativo", status: "🥉 ", highlight: true },
                { pos: 4, name: "Vanderlei Rondon", score: 43, badge: "Colaborador Ativo", status: "🏅 " },
                { pos: 5, name: "Carla Pneus", score: 29, badge: "Colaborador Ativo", status: "🏅 " },
              ].sort((a, b) => b.score - a.score).map((contributor, index) => (
                <div key={index} className={`p-2.5 rounded-xl border flex items-center justify-between transition-all ${
                  contributor.highlight 
                    ? "bg-purple-950/30 border-purple-650 shadow shadow-purple-900/10" 
                    : "bg-slate-900/60 border-slate-850"
                }`}>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[9px] text-slate-500 font-bold">{index + 1}º</span>
                    <span className={`text-[10.5px] font-bold ${contributor.highlight ? "text-purple-300 animate-pulse" : "text-slate-300"}`}>
                      {contributor.status}{contributor.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[7.5px] font-mono uppercase font-bold text-slate-500 block">{contributor.badge}</span>
                    <span className="text-[10px] font-mono font-bold text-purple-400">{contributor.score} XP</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
