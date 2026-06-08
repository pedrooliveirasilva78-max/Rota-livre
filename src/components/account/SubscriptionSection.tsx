import React from "react";
import { ShieldCheck } from "lucide-react";

interface SubscriptionSectionProps {
  userReputation: "Bronze" | "Prata" | "Ouro";
  verifiedAlertsCount: number;
  onSimulateUpvote?: () => void;
}

export default function SubscriptionSection({
  userReputation,
  verifiedAlertsCount,
  onSimulateUpvote
}: SubscriptionSectionProps) {
  const pointsToSilver = Math.max(0, 4 - verifiedAlertsCount);
  const pointsToGold = Math.max(0, 10 - verifiedAlertsCount);
  const progressPercent = Math.min(100, (verifiedAlertsCount / 10) * 100);

  return (
    <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-xl space-y-4 font-sans text-left">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-purple-400" />
          <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-200">
            Selo de Reputação do Condutor
          </h3>
        </div>
        <span className="text-[10px] font-mono font-bold text-purple-400 bg-purple-950/55 px-2.5 py-1 rounded-lg border border-purple-800/50">
          Nível Gerido por Validação IA ⚙️
        </span>
      </div>

      <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
        Nossa comunidade de estradas valida alertas reportados em tempo real de forma colaborativa. Sua reputação é calculada de forma <strong>automatizada</strong> baseada em suas **Indicações Verdadeiras** (alertas válidos adicionados por você ou alertas que você confirmou enquanto dirigia).
      </p>

      {/* Level metrics progress bar */}
      <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-2.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400">Progresso Geral: <strong>{verifiedAlertsCount} indicações</strong></span>
          <span className="text-purple-400 font-bold">{progressPercent.toFixed(0)}%</span>
        </div>
        <div className="w-full bg-slate-850 h-3 rounded-full overflow-hidden border border-slate-800 relative">
          <div 
            className="bg-gradient-to-r from-purple-600 via-purple-500 to-amber-500 h-full rounded-full transition-all duration-500" 
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[9px] font-mono text-slate-500">
          <span>🥉 Bronze (0-3)</span>
          <span>🥈 Prata (4-9)</span>
          <span>🥇 Ouro (10+)</span>
        </div>

        {verifiedAlertsCount < 10 ? (
          <p className="text-[10px] text-purple-300 font-mono leading-relaxed pt-1 flex items-center gap-1">
            ✨ {pointsToSilver > 0 ? (
              <span>Mais <strong>{pointsToSilver}</strong> indicações verdadeiras para atingir o nível <strong>Prata</strong>!</span>
            ) : (
              <span>Nível Prata garantido! Mais <strong>{pointsToGold}</strong> para o nível <strong>Ouro</strong>!</span>
            )}
          </p>
        ) : (
          <p className="text-[10px] text-amber-300 font-mono leading-relaxed pt-1 font-bold animate-pulse">
            🎉 Parabéns! Você atingiu o nível máximo profissional [🥇 Nível Ouro]!
          </p>
        )}

        {onSimulateUpvote && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onSimulateUpvote}
              className="bg-purple-600 hover:bg-purple-550 text-white font-bold font-mono text-[9px] uppercase px-3 py-1.5 rounded-lg border border-purple-400/40 cursor-pointer transition-all flex items-center gap-1 mx-auto"
              title="Gere relatos/votos fictícios de condutores nas proximidades para simular subida de reputação"
            >
              👍 Simular Indicação Verdadeira (+1 Confirmação)
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          {
            level: "Bronze",
            color: "bg-orange-850/10 text-orange-400 border-orange-800/40",
            badge: "🥉 Nível Bronze",
            reqText: "Ativo iniciando carreira",
            desc: "Seus alertas passam por validação visual de outros motoristas próximos."
          },
          {
            level: "Prata",
            color: "bg-slate-400/10 text-slate-200 border-slate-600/60",
            badge: "🥈 Nível Prata",
            reqText: "Mínimo de 4 Indicações",
            desc: "Colaborador confiável. Seus alertas ganham prioridade e aviso sonoro otimizado."
          },
          {
            level: "Ouro",
            color: "bg-amber-500/10 text-amber-300 border-amber-500/60 shadow shadow-amber-955",
            badge: "🥇 Nível Ouro",
            reqText: "Mínimo de 10 Indicações",
            desc: "Motorista Herói do Asfalto. Alertas com peso máximo de confiança e selo de veracidade."
          }
        ].map((item) => {
          const hasMilestone = 
            item.level === "Bronze" || 
            (item.level === "Prata" && verifiedAlertsCount >= 4) ||
            (item.level === "Ouro" && verifiedAlertsCount >= 10);
            
          const isActualLevel = userReputation === item.level;

          return (
            <div
              key={item.level}
              className={`p-3.5 rounded-xl border flex flex-col justify-between transition-all select-none relative overflow-hidden ${
                isActualLevel 
                  ? `${item.color} ring-2 ring-purple-600 shadow-md shadow-purple-950/20` 
                  : hasMilestone 
                    ? "bg-slate-950 text-slate-300 border-slate-700/60" 
                    : "bg-slate-950/60 border-slate-900 text-slate-600"
              }`}
            >
              {!hasMilestone && (
                <div className="absolute right-2 top-2 bg-slate-900 border border-slate-850 p-1 rounded-md text-slate-500">
                  <span className="text-[10px]">🔒 Locked</span>
                </div>
              )}

              <div>
                <div className="mb-1.5 flex flex-col text-left">
                  <span className="text-xs font-bold leading-none">{item.badge}</span>
                  <span className="text-[8px] font-mono text-slate-400 mt-1 uppercase">{item.reqText}</span>
                </div>
                <p className="text-[10px] font-normal leading-relaxed text-left">{item.desc}</p>
              </div>

              <div className="mt-3.5 flex items-center justify-between border-t border-slate-900 pt-2 text-[9px] font-mono uppercase">
                {isActualLevel ? (
                  <span className="text-purple-400 font-bold flex items-center gap-1">✔️ Seu Nível Atual</span>
                ) : hasMilestone ? (
                  <span className="text-emerald-500 font-semibold">✔️ Desbloqueado</span>
                ) : (
                  <span className="text-slate-500">🔒 Bloqueado</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
