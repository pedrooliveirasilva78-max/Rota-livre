import React, { useState } from "react";
import { 
  X, 
  Mail, 
  Lock, 
  User, 
  Briefcase, 
  ShieldCheck, 
  Sparkles,
  ArrowRight,
  Info
} from "lucide-react";
import { supabaseAuthService, SupabaseProfile } from "../services/supabase";

interface SupabaseAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionReason: string;
  onAuthComplete: (user: SupabaseProfile) => void;
}

export default function SupabaseAuthModal({
  isOpen,
  onClose,
  actionReason,
  onAuthComplete,
}: SupabaseAuthModalProps) {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login");
  const [isRecovering, setIsRecovering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [userRole, setUserRole] = useState<"comum" | "premium" | "administrador de frota" | "motorista de frota">("administrador de frota");
  
  // Validation, loading, error states
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);

    try {
      if (isRecovering) {
        // Password recovery flow
        const response = await supabaseAuthService.requestPasswordRecovery(email);
        if (!response.error) {
          setSuccessMessage("Solicitação enviada com sucesso! Verifique seu e-mail para redefinir sua senha.");
        } else {
          setErrorMessage(response.error);
        }
        setIsLoading(false);
        return;
      }

      if (activeTab === "login") {
        const response = await supabaseAuthService.login(email, password);
        if (!response.error && response.user) {
          setSuccessMessage("Autenticado com sucesso! Sincronizando dados via Supabase...");
          
          // Store token in sessionStorage for API route-ia / analyze-report calls
          const token = response.token || `localjwt-cryptographic-token-for-${response.user.email}`;
          sessionStorage.setItem("rota_livre_jwt", token);

          setTimeout(() => {
            onAuthComplete(response.user!);
            onClose();
          }, 1000);
        } else {
          setErrorMessage(response.error || "Credenciais inválidas. Tente novamente.");
        }
      } else {
        // Registering a new account
        if (!fullName.trim()) {
          setErrorMessage("Nome completo é obrigatório.");
          setIsLoading(false);
          return;
        }
        
        const response = await supabaseAuthService.signUp(
          email,
          password,
          fullName,
          userRole
        );

        if (!response.error && response.user) {
          setSuccessMessage(`Cadastro realizado com sucesso como ${userRole}!`);
          
          // Store token in sessionStorage for subsequent backend API authorization
          const token = response.token || `localjwt-cryptographic-token-for-${response.user.email}`;
          sessionStorage.setItem("rota_livre_jwt", token);

          setTimeout(() => {
            onAuthComplete(response.user!);
            onClose();
          }, 1000);
        } else {
          setErrorMessage(response.error || "Ocorreu um erro ao criar conta.");
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Falha técnica na conexão com Supabase.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in font-sans">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl shadow-purple-950/20 relative flex flex-col">
        
        {/* Header decoration */}
        <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 p-6 text-left border-b border-slate-800/80 relative">
          <div className="absolute right-4 top-4">
            <button
              onClick={onClose}
              className="p-1.5 rounded-full bg-slate-950/50 hover:bg-slate-950 text-slate-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1.5 pr-8">
            <div className="flex items-center gap-1.5 text-yellow-500">
              <Sparkles className="w-4.5 h-4.5 animate-pulse" />
              <span className="text-[9.5px] font-bold font-mono tracking-widest uppercase text-yellow-400">Portal Cadastral</span>
            </div>
            <h2 className="text-lg font-black text-white font-display">
              {isRecovering ? "Recuperação de Acesso" : "Acesso Integrado Rota Livre"}
            </h2>
            
            {actionReason && !isRecovering && (
              <div className="mt-2.5 bg-purple-950/40 border border-purple-800/30 rounded-xl p-2.5 flex items-start gap-2">
                <Info className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
                <p className="text-[10px] text-purple-200 leading-normal">
                  Para <strong>{actionReason}</strong>, entre ou crie sua conta segura para garantir conformidade e persistência de dados.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Tab switcher - Hidden during recovery */}
        {!isRecovering && (
          <div className="grid grid-cols-2 bg-slate-950/50 p-1 border-b border-slate-850">
            <button
              type="button"
              onClick={() => { setActiveTab("login"); setErrorMessage(null); }}
              className={`py-2 text-xs font-mono uppercase tracking-wider font-bold rounded-2xl cursor-pointer transition-all ${
                activeTab === "login"
                  ? "bg-slate-900 text-purple-400 border border-slate-800"
                  : "text-slate-500 hover:text-slate-350"
              }`}
            >
              Entrar (Login)
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab("register"); setErrorMessage(null); }}
              className={`py-2 text-xs font-mono uppercase tracking-wider font-bold rounded-2xl cursor-pointer transition-all ${
                activeTab === "register"
                  ? "bg-slate-900 text-purple-400 border border-slate-800"
                  : "text-slate-500 hover:text-slate-350"
              }`}
            >
              Criar Conta
            </button>
          </div>
        )}

        {/* Content & Inputs */}
        <form onSubmit={handleAuthSubmit} className="p-6 space-y-4 text-left">
          {errorMessage && (
            <div className="p-3 bg-red-950/40 border border-red-900/40 rounded-xl flex items-start gap-2">
              <span className="text-red-400 text-xs">⚠️</span>
              <p className="text-[10px] font-mono text-red-300 leading-normal">{errorMessage}</p>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-emerald-950/50 border border-emerald-900/40 rounded-xl flex items-start gap-2">
              <span className="text-emerald-400 text-xs">✔️</span>
              <p className="text-[10px] font-mono text-emerald-300 leading-normal">{successMessage}</p>
            </div>
          )}

          {isRecovering ? (
            <div className="space-y-3">
              <p className="text-[10.5px] text-slate-400 font-mono leading-relaxed">
                Insira o e-mail cadastrado. Enviaremos um link de autenticação temporário via Supabase para você restabelecer suas credenciais com segurança.
              </p>
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Endereço de E-mail</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="seu.email@provedor.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 hover:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-purple-600 transition-all"
                  />
                </div>
              </div>
            </div>
          ) : (
            <>
              {activeTab === "register" && (
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Nome Completo</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      placeholder="Ex: Pedro Oliveira"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 hover:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-purple-600 transition-all"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Endereço de E-mail</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="Ex: seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 hover:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-purple-600 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Senha de Acesso</label>
                  {activeTab === "login" && (
                    <button
                      type="button"
                      onClick={() => { setIsRecovering(true); setErrorMessage(null); setSuccessMessage(null); }}
                      className="text-[9.5px] font-mono text-purple-400 hover:text-purple-300 transition-all cursor-pointer"
                    >
                      Esqueceu a senha?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 hover:border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-slate-200 focus:outline-none focus:border-purple-600 transition-all"
                  />
                </div>
              </div>

              {/* Quick login helper section for development when not recovering and tab is login */}
              {!isRecovering && activeTab === "login" && (
                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-850/80 space-y-2 mt-4 text-left select-none">
                  <div className="flex items-center gap-1">
                    <span className="text-[9px] uppercase font-mono text-purple-400 font-bold block">
                      ⚡ Atalho de Login de Teste (Sem Cadastro)
                    </span>
                  </div>
                  <p className="text-[8.5px] text-slate-400 leading-normal font-sans">
                    Como você está usando o motor local de simulação do Rota Livre, clique em uma das contas de teste abaixo para preencher os campos automaticamente:
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEmail("admin@rotalivre.com");
                        setPassword("admin123");
                      }}
                      className="bg-slate-900/80 hover:bg-slate-850/95 p-2 rounded-xl text-left border border-slate-800 hover:border-purple-900/55 transition-all cursor-pointer"
                    >
                      <span className="text-[10px] font-bold text-slate-200 block">📊 Adm da Frota</span>
                      <span className="text-[8px] font-mono text-slate-500">Senha: admin123</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEmail("motorista@rotalivre.com");
                        setPassword("rota123");
                      }}
                      className="bg-slate-900/80 hover:bg-slate-850/95 p-2 rounded-xl text-left border border-slate-800 hover:border-purple-900/55 transition-all cursor-pointer"
                    >
                      <span className="text-[10px] font-bold text-slate-200 block">🚚 Motorista Rota</span>
                      <span className="text-[8px] font-mono text-slate-500">Senha: rota123</span>
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "register" && (
                <div className="space-y-1 pt-1">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">Nível de Conta (Role)</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: "comum", label: "Comum (Física)", desc: "Acesso grátis" },
                      { value: "premium", label: "Premium (Solo)", desc: "Navegação elite" },
                      { value: "administrador de frota", label: "Adm Frota", desc: "Painel corporativo" },
                      { value: "motorista de frota", label: "Motorista", desc: "Apenas viagens" },
                    ].map((roleOpt) => {
                      const isSel = userRole === roleOpt.value;
                      return (
                        <button
                          key={roleOpt.value}
                          type="button"
                          onClick={() => setUserRole(roleOpt.value as any)}
                          className={`p-2 rounded-xl border text-left flex flex-col justify-between cursor-pointer transition-all ${
                            isSel
                              ? "bg-purple-950/25 border-purple-600 shadow shadow-purple-950"
                              : "bg-slate-950 hover:bg-slate-905 border-slate-850 hover:border-slate-800"
                          }`}
                        >
                          <span className={`text-[10.5px] font-bold ${isSel ? "text-purple-300" : "text-slate-350"}`}>
                            {roleOpt.label}
                          </span>
                          <span className="text-[8.5px] text-slate-500 font-mono">{roleOpt.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          <div className="pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-purple-600 hover:bg-purple-550 disabled:bg-slate-800 text-white font-mono font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-purple-600/25 cursor-pointer"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processando...
                </>
              ) : (
                <>
                  {isRecovering ? "Enviar E-mail de Recuperação" : activeTab === "login" ? "Conectar Agora" : "Registrar Nova Conta"}{" "}
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>

            {isRecovering && (
              <button
                type="button"
                onClick={() => { setIsRecovering(false); setErrorMessage(null); setSuccessMessage(null); }}
                className="w-full mt-3 bg-transparent border border-slate-800 hover:bg-slate-850 text-slate-400 font-mono py-2 rounded-xl text-[10.5px] transition-all cursor-pointer"
              >
                Voltar para o Login
              </button>
            )}
          </div>
        </form>

        {/* Footer info lock indicator */}
        <div className="bg-slate-950 px-6 py-4.5 border-t border-slate-850 text-[10px] text-slate-500 font-mono text-center flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-slate-500" />
          <span>Segurança SSL / Supabase Row-Level Policy Isolado</span>
        </div>
      </div>
    </div>
  );
}
