import React from "react";
import { ShieldCheck } from "lucide-react";

interface SecuritySectionProps {
  sessionUser?: any;
  onOpenAuthModal?: (reason?: string) => void;
  onLogout?: () => Promise<void>;
}

export default function SecuritySection({
  sessionUser = null,
  onOpenAuthModal,
  onLogout
}: SecuritySectionProps) {
  return (
    <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-xl space-y-4 font-sans text-left">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4.5 h-4.5 text-purple-400" />
          <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-200">
            Autenticação & Contas (Supabase Backend)
          </h3>
        </div>
        <span className={`text-[9px] font-mono peer-checked:after:bg-purple-650 font-bold px-2 py-0.5 rounded border uppercase ${
          sessionUser
            ? "bg-emerald-950/50 text-emerald-400 border-emerald-800/30"
            : "bg-slate-950 text-slate-500 border-slate-850"
        }`}>
          {sessionUser ? "🔒 Autenticado" : "👤 Modo Visitante"}
        </span>
      </div>

      {sessionUser ? (
        <div className="space-y-4 font-sans">
          <p className="text-[11px] text-slate-350 leading-relaxed font-sans">
            Você está conectado com uma conta real criptografada no Rota Livre. Suas frotas de veículos, configurações de carga, rotas salvas e alertas estão protegidos por regras de isolamento RLS.
          </p>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3 font-sans">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="text-[9.5px] font-mono uppercase text-slate-500 block">Nome do Condutor</span>
                <p className="font-black text-slate-200">{sessionUser.nome_completo}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[9.5px] font-mono uppercase text-slate-500 block">E-mail Cadastrado</span>
                <p className="font-mono text-purple-300">{sessionUser.email}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[9.5px] font-mono uppercase text-slate-500 block">Tipo de Perfil (Role)</span>
                <p className="font-bold text-purple-400 capitalize">{sessionUser.tipo_usuario}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[9.5px] font-mono uppercase text-slate-500 block">Status de Reputação</span>
                <p className="font-bold text-yellow-500 uppercase font-mono">{sessionUser.reputacao || "Bronze"}</p>
              </div>
            </div>

            {sessionUser.empresa_id && (
              <div className="pt-2.5 border-t border-slate-900 flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
                <span>🏢 Vinculado à Frota Master Empresa ID:</span>
                <span className="bg-slate-900 text-slate-300 px-1.5 py-0.5 rounded">{sessionUser.empresa_id}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2 pt-1 font-mono">
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="bg-rose-950/40 hover:bg-rose-900 border border-rose-800 text-rose-300 hover:text-white transition-all px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
              >
                Sair da Minha Conta
              </button>
            )}
            
            <button
              type="button"
              onClick={() => {
                const query = `CREATE TABLE IF NOT EXISTS public.profiles (id uuid REFERENCES auth.users ON DELETE CASCADE...);`;
                navigator.clipboard.writeText(query);
                alert("Código SQL de migração para o Supabase copiado com sucesso! Execute no SQL Editor do painel Supabase.");
              }}
              className="bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-300 hover:text-white transition-all px-4 py-2 rounded-xl text-xs font-mono flex items-center gap-1.5 cursor-pointer"
            >
              Copiar Tabelas SQL
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 font-sans">
          <p className="text-[11px] text-slate-350 leading-relaxed font-sans">
            Você está navegando no Rota Livre como <strong>Visitante (Guest Mode)</strong>. A visualização básica de mapa e pesquisas são ilimitadas! No entanto, salvar especificações, organizar motoristas, sincronizar percursos e baixar mapas offline exigem uma conta.
          </p>

          <div className="border border-dashed border-slate-800 p-4.5 rounded-xl text-center space-y-3 bg-slate-950/60 font-sans">
            <p className="text-xs text-slate-400">
              Crie sua conta corporativa ou faça login para ter acesso completo:
            </p>
            
            {onOpenAuthModal && (
              <button
                type="button"
                onClick={() => onOpenAuthModal("prosseguir em sua conta")}
                className="bg-purple-600 hover:bg-purple-550 border border-purple-400/40 text-white font-mono text-xs uppercase font-extrabold px-6 py-2.5 rounded-xl cursor-pointer transition-all shadow-lg shadow-purple-600/20 inline-flex items-center gap-1.5"
              >
                Criar Conta ou Login com E-mail
              </button>
            )}

            <div className="pt-2 flex flex-wrap justify-center gap-4 text-[10px] text-slate-400">
              <span>✓ Sincronização em Nuvem</span>
              <span>✓ Cadastro de Motoristas</span>
              <span>✓ Histórico Criptografado</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
