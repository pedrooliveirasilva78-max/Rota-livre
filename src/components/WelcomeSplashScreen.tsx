import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Compass, 
  MapPin, 
  ShieldAlert, 
  WifiOff, 
  UserCheck, 
  Play, 
  FileText, 
  Check, 
  ChevronRight, 
  HelpCircle,
  Truck
} from "lucide-react";
import RotaLivreLogo from "./RotaLivreLogo";

interface WelcomeSplashScreenProps {
  onComplete: (selectedVehicle: string, initialSpecs?: { altura: number; pesoMax: number }) => void;
  onRequestGps: () => void;
  gpsStatus: string;
}

export default function WelcomeSplashScreen({
  onComplete,
  onRequestGps,
  gpsStatus
}: WelcomeSplashScreenProps) {
  const [loadingPercent, setLoadingPercent] = useState(0);
  const [currentStep, setCurrentStep] = useState<"loading" | "onboarding" | "terms">("loading");
  const [sliderIndex, setSliderIndex] = useState(0);
  const [localVehicle, setLocalVehicle] = useState("Caminhão");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [customAltura, setCustomAltura] = useState(3.8);
  const [customPeso, setCustomPeso] = useState(16);
  const [showLegalText, setShowLegalText] = useState<"none" | "terms" | "privacy">("none");

  // Mimic a loading phase for resources and high-resolution layout assets
  useEffect(() => {
    if (currentStep !== "loading") return;

    const interval = setInterval(() => {
      setLoadingPercent((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setCurrentStep("onboarding");
          }, 350);
          return 100;
        }
        return prev + Math.floor(Math.random() * 15) + 5;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [currentStep]);

  const slides = [
    {
      title: "Planejamento Baseado em Dimensões",
      description: "Esqueça surpresas desagradáveis sob viadutos. Insira a altura e o peso de sua carreta. A inteligência de traçado desvia automaticamente de pontes com limites baixos ou restrições severas de peso por eixo.",
      icon: Truck,
      color: "text-purple-400"
    },
    {
      title: "Consenso da Estrada & PX em Tempo Real",
      description: "Receba alertas constantes gerados de forma colaborativa por outros caminhoneiros nas proximidades, como buracos perigosos, blitz, fiações pendentes ou bloqueios. Confirme ocorrências para acumular reputação.",
      icon: ShieldAlert,
      color: "text-amber-400"
    },
    {
      title: "Navegação por Voz & Off-line",
      description: "Baixe a malha de rotas regionais de forma preventiva. O GPS continua recalculando o trajeto seguro e tocando instruções de áudio-guia com síntese de voz natural mesmo em zonas rurais fora de rede celular.",
      icon: WifiOff,
      color: "text-blue-400"
    }
  ];

  const handleNextSlide = () => {
    if (sliderIndex < slides.length - 1) {
      setSliderIndex(sliderIndex + 1);
    } else {
      setCurrentStep("terms");
    }
  };

  const handleStartApp = () => {
    if (acceptedTerms) {
      onComplete(localVehicle, {
        altura: customAltura,
        pesoMax: customPeso
      });
    }
  };

  // Render Loading phase
  if (currentStep === "loading") {
    return (
      <div id="splash-loading-screen" className="fixed inset-0 z-[9999] bg-[#020617] flex flex-col items-center justify-center p-6 text-center select-none font-sans">
        <div className="space-y-8 max-w-sm flex flex-col items-center">
          <RotaLivreLogo size="lg" showSlogan={false} className="animate-pulse" />
          
          <div className="space-y-3.5 w-full max-w-[240px]">
            <div className="w-full bg-slate-900 border border-slate-800/80 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full rounded transition-all duration-100"
                style={{ width: `${loadingPercent}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 tracking-wider">
              <span className="uppercase font-bold text-slate-400">Processando GPS IA...</span>
              <span>{loadingPercent}%</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render Active Onboarding Slides Setup
  if (currentStep === "onboarding") {
    const slide = slides[sliderIndex];
    const IconComp = slide.icon;

    return (
      <div id="welcome-onboarding-screen" className="fixed inset-0 z-[9999] bg-[#020617]/95 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto font-sans">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="bg-slate-900 border border-slate-800/80 max-w-xl w-full rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative text-left"
        >
          
          {/* Progress dots at top right */}
          <div className="absolute top-6 right-6 flex gap-1.5">
            {slides.map((_, i) => (
              <div 
                key={i} 
                className={`h-1.5 rounded-full transition-all duration-350 ${i === sliderIndex ? "w-6 bg-purple-500" : "w-1.5 bg-slate-700"}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-900/40 border border-purple-800/50 flex items-center justify-center text-purple-400">
              <Compass className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-purple-400 font-extrabold uppercase tracking-wide">Tutorial de Introdução</span>
              <h3 className="font-display font-black text-sm text-slate-100 uppercase tracking-tight">O que é o Rota Livre?</h3>
            </div>
          </div>

          {/* Active slide layout with clean animation transitions */}
          <div className="overflow-hidden min-h-[110px] relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={sliderIndex}
                initial={{ opacity: 0, x: 25 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -25 }}
                transition={{ duration: 0.28, ease: "easeInOut" }}
                className="bg-slate-950 p-6 rounded-2xl border border-slate-850 gap-4 flex flex-col md:flex-row items-start w-full"
              >
                <div className={`p-4 rounded-xl bg-slate-900 border border-slate-800 shrink-0 ${slide.color}`}>
                  <IconComp className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-sm font-black font-display text-slate-100 uppercase tracking-tight">{slide.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">{slide.description}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Quick Setup vehicle type choice during onboarding with soft micro-entrance */}
          {sliderIndex === 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="space-y-4 border-t border-slate-850 pt-4"
            >
              <label className="block text-[10.5px] font-bold text-purple-400 uppercase tracking-wider font-mono">
                Selecione seu perfil inicial de caminhão / veículo:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: "Caminhão", l: "Caminhão Toco/Truck (Gabarito Reduzido)", defaultH: 3.8, defaultW: 16 },
                  { id: "Carreta", l: "Vulcão Bitrem / Carreta Standard (XL)", defaultH: 4.3, defaultW: 42 },
                  { id: "Van", l: "Van Urbana de Carga Comercial/Leve", defaultH: 2.2, defaultW: 4 },
                  { id: "Carro", l: "Veículo de Passeio Convencional", defaultH: 1.6, defaultW: 1.8 }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setLocalVehicle(item.id);
                      setCustomAltura(item.defaultH);
                      setCustomPeso(item.defaultW);
                    }}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all duration-300 ${
                      localVehicle === item.id 
                        ? "bg-purple-900/35 border-purple-500 text-purple-300 font-bold shadow-lg shadow-purple-950/40" 
                        : "bg-slate-950 hover:bg-slate-900 text-slate-400 border-slate-850 hover:text-slate-200"
                    }`}
                  >
                    <p className="text-[11px] leading-tight block">{item.id}</p>
                    <span className="text-[8px] font-normal leading-none opacity-60 block mt-0.5">{item.l}</span>
                  </button>
                ))}
              </div>

              {/* Dynamic Dimension Inputs for truck profiles */}
              {(localVehicle === "Caminhão" || localVehicle === "Carreta") && (
                <div className="bg-purple-950/20 border border-purple-900/40 rounded-2xl p-3.5 space-y-3.5 animate-fade-in">
                  <p className="text-[10px] font-mono font-bold text-purple-300 uppercase tracking-widest flex items-center justify-between">
                    <span>📐 Limites do Gabarito Inteligente</span>
                    <span className="bg-purple-900 text-[8px] font-extrabold text-white px-2 py-0.5 rounded-full">Personalizável</span>
                  </p>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="space-y-1 text-left">
                      <div className="flex justify-between items-center text-[10px] font-mono text-slate-300">
                        <span>Altura Máxima</span>
                        <strong className="text-purple-400">{customAltura.toFixed(2)}m</strong>
                      </div>
                      <input 
                        type="range" 
                        min="2.5" 
                        max="5.0" 
                        step="0.1" 
                        value={customAltura}
                        onChange={(e) => setCustomAltura(parseFloat(e.target.value))}
                        className="w-full accent-purple-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                      />
                      <span className="text-[8px] text-slate-500 block leading-tight">Evita viadutos e passarelas baixas</span>
                    </div>

                    <div className="space-y-1 text-left">
                      <div className="flex justify-between items-center text-[10px] font-mono text-slate-300">
                        <span>Peso Máximo (PBT)</span>
                        <strong className="text-purple-400">{customPeso}t</strong>
                      </div>
                      <input 
                        type="range" 
                        min="3" 
                        max="60" 
                        step="1" 
                        value={customPeso}
                        onChange={(e) => setCustomPeso(parseInt(e.target.value, 10))}
                        className="w-full accent-purple-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                      />
                      <span className="text-[8px] text-slate-500 block leading-tight">Evitas pontes frágeis e balanças obrigatórias</span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Interactive GPS access trigger slide overlay */}
          {sliderIndex === 2 && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="bg-slate-950 p-4 rounded-xl border border-slate-850 flex flex-col sm:flex-row items-center justify-between gap-3 font-sans"
            >
              <div className="text-left">
                <p className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-purple-400" /> Ativar Localização GPS
                </p>
                <p className="text-[9px] text-slate-400 mt-1 max-w-sm">
                  O Rota Livre necessita do GPS em alta precisão para rastrear o veículo, calcular os desvios de pontes e disparar os alertas de áudio por voz.
                </p>
              </div>
              <button
                onClick={onRequestGps}
                className={`py-1.5 px-3 rounded-lg text-[10px] font-bold transition-all uppercase cursor-pointer ${
                  gpsStatus === "concedido" 
                    ? "bg-emerald-950/40 border border-emerald-500/50 text-emerald-400 font-extrabold cursor-default" 
                    : "bg-purple-600 hover:bg-purple-500 text-white border border-purple-400/40 font-black animate-pulse"
                }`}
              >
                {gpsStatus === "concedido" ? "✓ Permitido" : "Permitir"}
              </button>
            </motion.div>
          )}

          <div className="flex items-center justify-between border-t border-slate-850 pt-4 flex-wrap gap-2.5">
            <span className="text-[10px] font-mono text-slate-500">
              Passo {sliderIndex + 1} de {slides.length}
            </span>
            
            <button
              onClick={handleNextSlide}
              className="bg-purple-600 hover:bg-purple-500 text-white font-mono font-bold text-[10px] uppercase px-5 py-2.5 rounded-xl border border-purple-400/30 cursor-pointer transition-all flex items-center gap-1.5 shadow-md shadow-purple-950/20 active:scale-95"
            >
              <span>{sliderIndex < slides.length - 1 ? "Continuar" : "Termos de Uso"}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

        </motion.div>
      </div>
    );
  }

  // Legal Term of Use and Privacy slide setup before entering app
  return (
    <div id="legal-terms-disclosure-screen" className="fixed inset-0 z-[9999] bg-[#020617]/95 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="bg-slate-900 border border-slate-800/80 max-w-xl w-full rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl relative text-left"
      >
        
        <div className="text-center space-y-2">
          <RotaLivreLogo showSlogan={false} size="sm" />
          <h2 className="text-base font-black font-display text-white tracking-tight uppercase mt-2">Segurança Beta & Termos Regulamentados</h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto text-center leading-relaxed">
            Como um GPS voltado ao transporte rodoviário de cargas pesadas, precisamos formalizar nossa responsabilidade civil e segurança de direção nas estradas brasileiras.
          </p>
        </div>

        {/* Contract rules boxes scrollpane */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 max-h-48 overflow-y-auto scrollbar-thin text-[10.5px] text-slate-400 space-y-3 leading-relaxed">
          <p className="font-bold text-slate-300">
            TERMOS DE USO E RESPONSABILIDADE CIVIL - ROTA LIVRE (VERSÃO BETA DE MERCADO 2026)
          </p>
          <p>
            1. <strong>Finalidade Auxiliar de Navegação:</strong> O Rota Livre é um assistente de direção inteligente baseado em algoritmo heurístico e IA generativa (Gemini). Ele fornece traçados sugeridos para desvio de obstáculos de altura (viadutos), balança de peso, gargalos por comprimento e mercadorias químicas especiais.
          </p>
          <p>
            2. <strong>Soberania das Placas de Sinalização Real:</strong> A aplicação não substitui, sob hipótese alguma, as placas regulamentares do trânsito brasileiro, alertas de balança estaduais (DER/DNIT) ou ordens policiais. O motorista é integralmente responsável pelo veículo, devendo cumprir as regras in loco.
          </p>
          <p>
            3. <strong>Sincronização Crowdsourced Offline:</strong> Os dados de ocorrência informados por outros motoristas (blitz, fiações caídas, buracos) possuem fins exclusivamente informativos. Nós não garantimos fidedignidade absoluta das coordenadas inseridas de forma dinâmica por terceiros.
          </p>
          <p className="font-bold text-slate-300">
            POLÍTICA DE PRIVACIDADE E PROTEÇÃO DE GEOLOCALIZAÇÃO (LGPD)
          </p>
          <p>
            4. <strong>Coleta de Localização e Dados Cadastrais:</strong> Coletamos geolocalização em segundo plano somente enquanto o motorista estiver ativamente no Modo de Navegação da Rota Inteligente. Seus dados são totalmente criptografados e nenhuma informação pessoal é comercializada com seguradoras ou órgãos fiscalizadores.
          </p>
        </div>

        {/* Interactive Contract acceptance checkbox */}
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850/60 hover:border-purple-500/30 transition-all">
          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input 
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-1 w-4 h-4 text-purple-600 border-slate-800 bg-slate-950 rounded focus:ring-purple-500 focus:ring-offset-slate-900 focus:ring-1"
            />
            <div className="text-[11px]">
              <span className="font-bold text-slate-200">Declaro que li e compreendi integralmente os Termos</span>
              <p className="text-slate-450 mt-0.5">
                Aceito as regras de circulação, soberania de sinalizações em vias físicas, e a coleta segura de GPS.
              </p>
            </div>
          </label>
        </div>

        <div className="flex gap-2 w-full pt-1">
          <button
            type="button"
            onClick={() => {
              setSliderIndex(0);
              setCurrentStep("onboarding");
            }}
            className="flex-1 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-400 py-3 rounded-xl text-xs font-mono transition-all font-bold cursor-pointer uppercase"
          >
            Voltar
          </button>
          
          <button
            onClick={handleStartApp}
            disabled={!acceptedTerms}
            className={`flex-1 font-mono text-xs uppercase font-extrabold py-3 rounded-xl border transition-all flex items-center justify-center gap-1.5 shadow ${
              acceptedTerms 
                ? "bg-purple-600 hover:bg-purple-500 text-white border-purple-400/30 cursor-pointer active:scale-95 animate-pulse" 
                : "bg-slate-900 text-slate-600 border-slate-850 cursor-not-allowed"
            }`}
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Iniciar Rota Livre</span>
          </button>
        </div>

      </motion.div>
    </div>
  );
}
