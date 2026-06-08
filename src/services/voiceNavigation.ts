/**
 * Handles text-to-speech voice suggestions safely with active muted check.
 */
export function speakText(text: string, isVoiceActive: boolean): void {
  if (!isVoiceActive) return;
  try {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "pt-BR";
      utterance.rate = 1.05; // Slightly faster standard rate for natural speech flow
      utterance.volume = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  } catch (e) {
    console.warn("Speech synthesis error or blocked by context:", e);
  }
}

/**
 * High-fidelity Voice Guidance engine. Establishes professional, premium co-pilot dialogs.
 */
export class RotaLivreVoiceEngine {
  /**
   * Triggers startup briefing.
   */
  public static announceNavigationStart(vehicleName: string, isVoiceActive: boolean): void {
    speakText(
      `Iniciando navegação inteligente por GPS para seu veículo de tipo ${vehicleName}. Siga o trajeto destacado em roxo conforme você se deslocar.`,
      isVoiceActive
    );
  }

  /**
   * Speaks navigation pause cues.
   */
  public static announceNavigationPaused(isVoiceActive: boolean): void {
    speakText("Navegação temporariamente pausada.", isVoiceActive);
  }

  /**
   * Speaks safe destination arrival victory theme.
   */
  public static announceArrival(isVoiceActive: boolean): void {
    speakText("Você chegou com segurança ao seu destino final! Rota concluída com sucesso.", isVoiceActive);
  }

  /**
   * Whispers GPS sensor tracking glitches.
   */
  public static announceGpsWarning(isVoiceActive: boolean): void {
    speakText("Precisão do GPS reduzida. Siga na via principal.", isVoiceActive);
  }

  /**
   * Speaks deviation warning right before AI recalculations begin.
   */
  public static announceDeviationRerouting(isVoiceActive: boolean): void {
    speakText("Atenção, desvio de rota detectado. Recalculando trajeto inteligente de imediato.", isVoiceActive);
  }

  /**
   * Declares truck clearance conflicts or physical constraints ahead.
   */
  public static announceVehicleConflict(isVoiceActive: boolean): void {
    speakText(
      "Alerta de Segurança Rota Livre: Veículo incompatível com o trajeto original. Trecho bloqueado! Recalculando desvio homologado automaticamente...",
      isVoiceActive
    );
  }

  /**
   * Confirms alternative route engagement.
   */
  public static announceAlternativeActivated(isVoiceActive: boolean): void {
    speakText("Recalculado com sucesso! Nova rota segura ativada.", isVoiceActive);
  }

  /**
   * Speeds camera/radar proximities warnings.
   */
  public static announceRadarSpeedTrap(isVoiceActive: boolean): void {
    speakText("Atenção: aproximando-se de radar de velocidade. Respeite o limite regulamentado na via.", isVoiceActive);
  }
}
