interface MapIncompatibilityModalProps {
  incompatibilityAlert: {
    blocked: boolean;
    reason: string;
    vehicleName: string;
    originalRouteName: string;
    recalculating: boolean;
  } | null;
}

export function MapIncompatibilityModal({ incompatibilityAlert }: MapIncompatibilityModalProps) {
  if (!incompatibilityAlert || !incompatibilityAlert.blocked) {
    return null;
  }

  return (
    <div id="road-gabarito-block-modal" className="absolute inset-0 z-[100] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in font-sans">
      <div className="bg-slate-900 border-2 border-red-500/80 max-w-md w-full rounded-2xl p-6 shadow-2xl shadow-red-950/20 text-center space-y-4 pointer-events-auto">
        {/* Blinking Hazard Emblem */}
        <div className="w-16 h-16 mx-auto rounded-full bg-red-950/50 border border-red-500 flex items-center justify-center text-red-500 text-3xl animate-pulse">
          ⚠️
        </div>
        
        <div className="space-y-1.5">
          <span className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-widest block">Obstáculo Crítico Detectado</span>
          <h3 className="font-display font-black text-slate-100 text-base uppercase tracking-tight leading-none">
            BLOQUEIO DE VIADUTO / PESO!
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
            O trajeto original possui restrições físicas incompatíveis para o seu <span className="text-white font-extrabold">{incompatibilityAlert.vehicleName}</span>:
          </p>
        </div>

        {/* Incompatibility Detail container with high-contrast text */}
        <div className="bg-slate-950 p-4 rounded-xl border border-red-900/40 text-left">
          <p className="text-[11.5px] text-red-200 font-medium leading-relaxed">
            {incompatibilityAlert.reason}
          </p>
        </div>

        {/* Recalculating loader and synthetic countdown ticker */}
        {incompatibilityAlert.recalculating && (
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-center gap-2 text-xs font-mono text-amber-400 font-bold">
              <span className="w-2.5 h-2.5 rounded-full border border-amber-500/20 bg-amber-500 animate-ping" />
              <span>RECALCULANDO DESVIO SEGURO...</span>
            </div>
            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
              <div className="bg-gradient-to-r from-red-500 via-amber-500 to-teal-400 h-full rounded-full animate-pulse" />
            </div>
            <p className="text-[9px] text-slate-500 font-mono">
              Sua rota alternativa está sendo traçada para evitar vias urbanas estreitas e limites físicos.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
