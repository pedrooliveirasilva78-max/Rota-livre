import { Router, Request, Response } from "express";
import { requireAuth } from "../middleware";

export const analyticsRouter = Router();

interface TelemetryPayload {
  routeId: string;
  driverId: string;
  speed: number;
  averageSpeed: number;
  distanceCovered: number;
  elapsedSeconds: number;
  unusualStopCount: number;
}

const analyticsStorage: TelemetryPayload[] = [];

/**
 * Log real-time navigation telemetry metrics securely
 */
analyticsRouter.post("/telemetry", requireAuth(), (req: Request, res: Response) => {
  const { routeId, driverId, speed, averageSpeed, distanceCovered, elapsedSeconds, unusualStopCount } = req.body;
  
  const record: TelemetryPayload = {
    routeId: routeId || "unknown",
    driverId: driverId || "independent",
    speed: Number(speed) || 0,
    averageSpeed: Number(averageSpeed) || 0,
    distanceCovered: Number(distanceCovered) || 0,
    elapsedSeconds: Number(elapsedSeconds) || 0,
    unusualStopCount: Number(unusualStopCount) || 0
  };

  analyticsStorage.push(record);
  
  // Prune storage to keep memory clean in sandboxed development
  if (analyticsStorage.length > 500) {
    analyticsStorage.shift();
  }

  res.json({
    success: true,
    tracked: true,
    message: "Status de telemetria recebido e catalogado com sucesso."
  });
});

/**
 * Get aggregated fleet stats
 */
analyticsRouter.get("/fleet-summary", requireAuth(["ADMIN"]), (req: Request, res: Response) => {
  const totalLogs = analyticsStorage.length;
  const avgSpeed = totalLogs > 0 
    ? analyticsStorage.reduce((acc, log) => acc + log.speed, 0) / totalLogs 
    : 0;

  res.json({
    success: true,
    stats: {
      activeCarriersTracked: Array.from(new Set(analyticsStorage.map(log => log.driverId))).length,
      averageTransitSpeed: Math.round(avgSpeed * 10) / 10,
      totalTelemetryPings: totalLogs,
      unusualStopsDetected: analyticsStorage.reduce((acc, log) => acc + log.unusualStopCount, 0)
    }
  });
});
