/**
 * Premium Observability & Robust Crash-Tracking System for Rota Livre
 * Captures user engagement, screen navigation, routing dropouts, GPS errors, and API crashes.
 */

export interface SystemLog {
  id: string;
  category: "navigation" | "gps" | "api" | "ui" | "crash";
  level: "info" | "warning" | "error" | "critical";
  message: string;
  timestamp: string;
  details?: string;
}

export interface UsageStatistics {
  screenViews: { [screenName: string]: number };
  routeStats: {
    calculated: number;
    completed: number;
    abandoned: number;
  };
  gpsErrors: number;
  criticalCrashes: number;
}

const LOCAL_STORAGE_LOGS_KEY = "rota_livre_system_logs";
const LOCAL_STORAGE_STATS_KEY = "rota_livre_usage_stats";
const LOCAL_STORAGE_TIME_KEY = "rota_livre_cumulative_usage_seconds";

// Pre-populate some rich historical logs for visual appeal during product demo
const DEMO_LOGS: SystemLog[] = [
  {
    id: "log-demo-1",
    category: "ui",
    level: "info",
    message: "Onboarding inicial concluído pelo usuário.",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    details: "Perfil de veículo padrão 'Caminhão' configurado."
  },
  {
    id: "log-demo-2",
    category: "navigation",
    level: "info",
    message: "Rota rápida 'São Paulo Centro' calculada com sucesso com assistência da IA.",
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    details: "Tempo de execução da rota: 145ms. Veículo atendido: Caminhão XL."
  },
  {
    id: "log-demo-3",
    category: "gps",
    level: "warning",
    message: "Flutuação moderada detectada no feixe de GPS.",
    timestamp: new Date(Date.now() - 1200000).toISOString(),
    details: "Precisão do sensor momentaneamente reduzida para 14 metros."
  }
];

const DEFAULT_STATS: UsageStatistics = {
  screenViews: {
    "Mapa": 6,
    "Frota": 2,
    "Alertas": 3,
    "Ajustes": 4
  },
  routeStats: {
    calculated: 3,
    completed: 2,
    abandoned: 1
  },
  gpsErrors: 1,
  criticalCrashes: 0
};

export class RotaLivreAnalytics {
  private static getLogs(): SystemLog[] {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_LOGS_KEY);
      if (!stored) {
        localStorage.setItem(LOCAL_STORAGE_LOGS_KEY, JSON.stringify(DEMO_LOGS));
        return DEMO_LOGS;
      }
      return JSON.parse(stored);
    } catch {
      return DEMO_LOGS;
    }
  }

  private static saveLogs(logs: SystemLog[]): void {
    try {
      localStorage.setItem(LOCAL_STORAGE_LOGS_KEY, JSON.stringify(logs.slice(0, 100))); // Cap at 100 entries for efficiency
    } catch (e) {
      console.warn("Storage write failed for logs:", e);
    }
  }

  public static getStats(): UsageStatistics {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_STATS_KEY);
      if (!stored) {
        localStorage.setItem(LOCAL_STORAGE_STATS_KEY, JSON.stringify(DEFAULT_STATS));
        return DEFAULT_STATS;
      }
      return JSON.parse(stored);
    } catch {
      return DEFAULT_STATS;
    }
  }

  private static saveStats(stats: UsageStatistics): void {
    try {
      localStorage.setItem(LOCAL_STORAGE_STATS_KEY, JSON.stringify(stats));
    } catch (e) {
      console.warn("Storage write failed for stats:", e);
    }
  }

  // Record a structured logs entry
  public static logEvent(
    category: SystemLog["category"],
    level: SystemLog["level"],
    message: string,
    details?: string
  ): void {
    const logs = this.getLogs();
    const newLog: SystemLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      category,
      level,
      message,
      timestamp: new Date().toISOString(),
      details
    };
    logs.unshift(newLog);
    this.saveLogs(logs);

    // Dynamic stats adjust
    if (level === "critical" || level === "error") {
      const stats = this.getStats();
      stats.criticalCrashes++;
      this.saveStats(stats);
    }
  }

  // Record screen/tab views
  public static trackScreenView(screenName: string): void {
    const stats = this.getStats();
    if (!stats.screenViews) stats.screenViews = {};
    stats.screenViews[screenName] = (stats.screenViews[screenName] || 0) + 1;
    this.saveStats(stats);
    this.logEvent("ui", "info", `Foco na tela: ${screenName}`);
  }

  // Record routing metrics (e.g. calculated, completed, abandoned)
  public static trackRouteCalculated(dest: string): void {
    const stats = this.getStats();
    stats.routeStats.calculated++;
    this.saveStats(stats);
    this.logEvent("navigation", "info", `Nova rota calculada para o destino.`, `Destino: ${dest}`);
  }

  public static trackRouteCompleted(dest: string): void {
    const stats = this.getStats();
    stats.routeStats.completed++;
    this.saveStats(stats);
    this.logEvent("navigation", "info", `Navegação de rota concluída com sucesso.`, `Destino alcançado com segurança: ${dest}`);
  }

  public static trackRouteAbandoned(dest: string): void {
    const stats = this.getStats();
    stats.routeStats.abandoned++;
    this.saveStats(stats);
    this.logEvent("navigation", "warning", `Rota de navegação ativa cancelada pelo usuário.`, `Destino abandonado: ${dest}`);
  }

  // Record GPS errors
  public static trackGpsError(errMessage: string): void {
    const stats = this.getStats();
    stats.gpsErrors++;
    this.saveStats(stats);
    this.logEvent("gps", "error", `Falha de leitura do sensor de geolocalização.`, errMessage);
  }

  // Fetch cumulative usage time
  public static getCumulativeTime(): number {
    try {
      const seconds = localStorage.getItem(LOCAL_STORAGE_TIME_KEY);
      return seconds ? parseInt(seconds, 10) : 180; // Default 180s for active presentation
    } catch {
      return 180;
    }
  }

  // Update usage timer
  public static addUsageTime(secondsToAdd: number): number {
    const current = this.getCumulativeTime();
    const updated = current + secondsToAdd;
    try {
      localStorage.setItem(LOCAL_STORAGE_TIME_KEY, updated.toString());
    } catch {}
    return updated;
  }

  // Retrieve full log file payload
  public static retrieveAllLogs(): SystemLog[] {
    return this.getLogs();
  }

  // Clear all structured logs
  public static clearLogs(): void {
    localStorage.removeItem(LOCAL_STORAGE_LOGS_KEY);
    this.saveLogs([]);
  }

  // Clear all stats
  public static resetStats(): void {
    localStorage.setItem(LOCAL_STORAGE_STATS_KEY, JSON.stringify(DEFAULT_STATS));
    localStorage.setItem(LOCAL_STORAGE_TIME_KEY, "0");
  }
}
