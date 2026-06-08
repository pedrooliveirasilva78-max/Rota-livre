import React from "react";
// @ts-ignore
import appLogoImg from "../assets/images/app_logo_1780687509011.png";

interface RotaLivreLogoProps {
  className?: string;
  showSlogan?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
  onlySymbol?: boolean;
}

export default function RotaLivreLogo({
  className = "",
  showSlogan = true,
  size = "md",
  onlySymbol = false,
}: RotaLivreLogoProps) {
  let scaleClass = "w-28";
  if (onlySymbol) {
    scaleClass = "w-full h-full flex items-center justify-center";
  } else {
    if (size === "sm") scaleClass = "w-16";
    if (size === "md") scaleClass = "w-36";
    if (size === "lg") scaleClass = "w-48";
    if (size === "xl") scaleClass = "w-64";
  }

  return (
    <div id="rota-livre-logo-container" className={`inline-flex flex-col items-center justify-center text-center select-none ${scaleClass} ${className}`}>
      {/* Official High-Resolution Logo Image Asset */}
      <img
        id="logo-image-asset"
        src={appLogoImg}
        alt="Rota Livre App Logo"
        referrerPolicy="no-referrer"
        className={`${onlySymbol ? "w-full h-full max-h-full" : "w-full h-auto"} object-contain rounded-2xl shadow-lg border border-purple-500/10 drop-shadow-[0_10px_15px_rgba(139,92,246,0.15)] animate-fade-in duration-700`}
      />

      {/* 3. Official Logo Typography (Styled beautifully in italic display fonts) */}
      {!onlySymbol && (
        <div id="logo-text-section" className="mt-4 leading-none select-none">
          <h2 className="text-xl sm:text-2xl italic font-black tracking-tight flex items-center justify-center gap-1.5 font-display drop-shadow">
            <span className="text-white uppercase">Rota</span>
            <span className="text-[#4cd137] uppercase">Livre</span>
          </h2>
          {showSlogan && (
            <p className="text-[7.5px] sm:text-[9.5px] font-mono font-bold tracking-widest text-slate-400 uppercase mt-2.5 whitespace-nowrap opacity-85 border-t border-b border-slate-800 py-1.5">
              VÁ POR QUALQUER CAMINHO. VÁ LIVRE.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
