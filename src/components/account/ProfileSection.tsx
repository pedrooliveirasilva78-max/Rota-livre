import React, { useState } from "react";
import { User, Truck, CheckCircle, Settings } from "lucide-react";

interface ProfileSectionProps {
  userName: string;
  onUpdateUserName: (name: string) => void;
  userReputation: "Bronze" | "Prata" | "Ouro";
  verifiedAlertsCount: number;
  fleetCount: number;
}

export default function ProfileSection({
  userName,
  onUpdateUserName,
  userReputation,
  verifiedAlertsCount,
  fleetCount
}: ProfileSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState(userName);
  const [showSavingSuccess, setShowSavingSuccess] = useState(false);

  const handleSaveName = () => {
    onUpdateUserName(tempName);
    setIsEditing(false);
    setShowSavingSuccess(true);
    setTimeout(() => setShowSavingSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* 1. Profile card summary */}
      <div className="bg-gradient-to-r from-purple-900/40 to-slate-900 border border-purple-800/40 p-6 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center gap-5 relative overflow-hidden text-left">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative">
          <div className="w-20 h-20 bg-purple-600 rounded-full border-4 border-slate-950 flex items-center justify-center text-white shadow-lg shadow-purple-600/30">
            <User className="w-10 h-10" />
          </div>
          <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-950 animate-pulse" />
        </div>

        <div className="flex-1 text-center sm:text-left min-w-0 font-sans">
          <div className="flex items-center justify-center sm:justify-start gap-2 mb-1 flex-wrap">
            <h2 className="font-display font-bold text-lg text-slate-100 truncate">
              {userName}
            </h2>
            <span className={`text-[10px] px-2 py-0.5 rounded font-black uppercase tracking-wider border flex items-center gap-1 ${
              userReputation === "Ouro" 
                ? "bg-amber-500/10 border-amber-400 text-amber-300 shadow shadow-amber-950" 
                : userReputation === "Prata" 
                  ? "bg-slate-400/10 border-slate-300 text-slate-200" 
                  : "bg-orange-800/10 border-orange-700/60 text-orange-400"
            }`}>
              🎖️ Condutor {userReputation}
            </span>
          </div>
          <p className="text-[12px] text-slate-400 font-mono">
            ID de Conta: IA-789-GPSPRO
          </p>
          <div className="flex items-center justify-center sm:justify-start gap-4 mt-3 text-xs text-slate-400">
            <div className="flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-purple-400" />
              <span>Frota: <strong>{fleetCount}</strong> veículos</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Validações: <strong>{verifiedAlertsCount}</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Personalization forms */}
      <div className="bg-slate-900 border border-slate-800/80 p-5 rounded-2xl shadow-xl space-y-4 text-left">
        <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
          <Settings className="w-4 h-4 text-purple-400" />
          <h3 className="font-display font-bold text-xs uppercase tracking-wider text-slate-200">
            Ajustes do Perfil
          </h3>
        </div>

        <div className="space-y-2">
          <label className="block text-[11px] font-bold text-slate-400 tracking-wider font-mono">
            NOME DO OPERADOR / CONDUTOR
          </label>
          {isEditing ? (
            <div className="flex gap-2">
              <input
                id="profile-name-input"
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                className="flex-1 bg-slate-950 border border-purple-500/50 rounded-lg px-3 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500 text-slate-100"
              />
              <button
                id="profile-save-btn"
                onClick={handleSaveName}
                className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-4 py-1.5 rounded-lg text-xs cursor-pointer transition-all"
              >
                Salvar
              </button>
              <button
                onClick={() => {
                  setTempName(userName);
                  setIsEditing(false);
                }}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg text-xs cursor-pointer transition-all"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <div className="flex justify-between items-center p-2.5 bg-slate-950/50 rounded-xl border border-slate-800/60 font-sans">
              <span className="text-slate-200 text-xs font-medium">{userName}</span>
              <button
                id="profile-edit-btn"
                onClick={() => setIsEditing(true)}
                className="text-purple-400 hover:text-purple-300 text-xs font-bold font-mono cursor-pointer"
              >
                Alterar
              </button>
            </div>
          )}
          {showSavingSuccess && (
            <p className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1 font-mono">
              <CheckCircle className="w-3 h-3" /> Alterações de condutor salvas com sucesso!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
