import { useState, useEffect } from "react";
import { MapIncident, Coordinate } from "../types";
import { supabaseIncidentService, hasRealSupabaseConfigured } from "../services/supabase";

export interface CommunityIncident extends MapIncident {
  createdAt: number; // millisecond timestamp
  votes: number;     // number of user confirmations
  downvotes?: number; // spam declarations
  isConfirmedByMe?: boolean;
}

const INITIAL_INCIDENTS: CommunityIncident[] = [];

// Helper to determine elapsed time string
export function getElapsedTimeLabel(createdAt: number): string {
  const diffMin = Math.floor((Date.now() - createdAt) / 60000);
  if (diffMin <= 0) return "Agora mesmo";
  if (diffMin < 60) return `Há ${diffMin} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `Há ${diffHours} ${diffHours === 1 ? "hora" : "horas"}`;
  return "Hoje mais cedo";
}

export function useIncidentManager(
  origin: Coordinate,
  activeRouteCoords: Coordinate[],
  setCommunityToast: (msg: string | null) => void
) {
  const [incidents, setIncidents] = useState<CommunityIncident[]>(() => {
    const saved = localStorage.getItem("gps_ia_incidents_v2");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Exclude any static mock or simulated incidents so only real user reports remain
        const realOnly = parsed.filter((item: any) => 
          item && item.id && !item.id.startsWith("inc-") && !item.id.startsWith("sim-inc-")
        );
        // Refresh dynamic timestamp labels on load
        return realOnly.map((item: any) => ({
          ...item,
          timestamp: getElapsedTimeLabel(item.createdAt || Date.now())
        }));
      } catch (e) {
        return INITIAL_INCIDENTS;
      }
    }
    return INITIAL_INCIDENTS;
  });

  const [verifiedAlertsCount, setVerifiedAlertsCount] = useState<number>(() => {
    const saved = localStorage.getItem("gps_ia_verified_alerts_count");
    return saved ? parseInt(saved, 10) : 3;
  });

  // Sync incidents with Supabase when configuration is real
  useEffect(() => {
    async function loadRemoteIncidents() {
      if (hasRealSupabaseConfigured) {
        const data = await supabaseIncidentService.listIncidents();
        if (data && data.length > 0) {
          const mapped: CommunityIncident[] = data.map((item: any) => ({
            id: item.id.toString(),
            lat: item.lat,
            lng: item.lng,
            category: item.category,
            title: item.title,
            description: item.description,
            isTruckComplaint: item.is_truck_complaint,
            reporter: item.reporter,
            reporterLevel: item.reporter_level as any,
            createdAt: item.created_at ? new Date(item.created_at).getTime() : Date.now(),
            votes: item.votes || 0,
            downvotes: item.downvotes || 0,
            timestamp: getElapsedTimeLabel(item.created_at ? new Date(item.created_at).getTime() : Date.now())
          }));
          setIncidents(mapped);
        }
      }
    }
    loadRemoteIncidents();
  }, []);

  useEffect(() => {
    localStorage.setItem("gps_ia_incidents_v2", JSON.stringify(incidents));
  }, [incidents]);

  useEffect(() => {
    localStorage.setItem("gps_ia_verified_alerts_count", verifiedAlertsCount.toString());
  }, [verifiedAlertsCount]);

  // Expiration manager effect: Stale reviews that have a lifespan are automatically expired.
  // Standard lifespan = 60 minutes. Upvotes prolong lifespan by adding +15 minutes per upvote.
  // Gold-reporter alerts start with 120 minutes of lifetime.
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setIncidents((prev) => {
        let changed = false;
        const filtered = prev.filter((inc) => {
          // Anti-spam filter: hide if 3+ downvotes or net negative confirmations
          const spamLevel = inc.downvotes || 0;
          if (spamLevel >= 3 || inc.votes - spamLevel < -2) {
            changed = true;
            return false;
          }

          const startLifespan = inc.reporterLevel === "Ouro" ? 120 * 60 * 1000 : inc.reporterLevel === "Prata" ? 90 * 60 * 1000 : 60 * 60 * 1000;
          const extendedLifespan = startLifespan + (inc.votes * 15 * 60 * 1000); // 15 mins per vote
          const isStale = (now - inc.createdAt) > extendedLifespan;
          if (isStale) changed = true;
          return !isStale;
        });

        // Map fresh time-labels
        const updated = filtered.map((item) => {
          const freshLabel = getElapsedTimeLabel(item.createdAt);
          if (item.timestamp !== freshLabel) {
            changed = true;
            return { ...item, timestamp: freshLabel };
          }
          return item;
        });

        return changed ? updated : prev;
      });
    }, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, []);

  // Sort incidents dynamically by ranking relevance score (Relevantes primeiro!)
  // Priority: Relevance = Votes * 4 + (Level Ouro: 15, Prata: 7, Bronze: 2) - Downvotes * 5
  const getSortedFilteredIncidents = () => {
    // Filter out highly flagged alerts (anti-spam)
    const validOnly = incidents.filter(inc => (inc.downvotes || 0) < 3);

    const mapped = validOnly.map((inc) => {
      const repBonus = inc.reporterLevel === "Ouro" ? 15 : inc.reporterLevel === "Prata" ? 7 : 2;
      const downvDebuff = (inc.downvotes || 0) * 5;
      const relevanceScore = inc.votes * 4 + repBonus - downvDebuff;
      return { ...inc, relevanceScore };
    });

    // Sort by relevance score desc
    const sorted = mapped.sort((a, b) => b.relevanceScore - a.relevanceScore);

    // Filter to display alerts that are relevant based on computed map distance parameters
    const threshold = 0.006; // approx 600m radius
    return sorted.filter((inc) => {
      const hasRoute = activeRouteCoords && activeRouteCoords.length > 0;
      if (hasRoute) {
        return activeRouteCoords.some((pt) => {
          const dLat = pt.lat - inc.lat;
          const dLng = pt.lng - inc.lng;
          return Math.sqrt(dLat * dLat + dLng * dLng) <= threshold;
        });
      } else {
        const dLat = origin.lat - inc.lat;
        const dLng = origin.lng - inc.lng;
        return Math.sqrt(dLat * dLat + dLng * dLng) <= threshold;
      }
    });
  };

  // Upvote/Confirm an alert
  const handleVoteIncident = async (id: string) => {
    let toVote = false;
    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id === id) {
          if (inc.isConfirmedByMe) return inc; // single vote limit
          toVote = true;
          return {
            ...inc,
            votes: inc.votes + 1,
            isConfirmedByMe: true
          };
        }
        return inc;
      })
    );
    if (toVote) {
      setVerifiedAlertsCount((c) => c + 1);
      await supabaseIncidentService.voteIncident(id, 1);
      setCommunityToast("⚡ Obrigado por validar as informações! O tempo de vida deste alerta na rodovia foi estendido.");
    }
  };

  // Downvote/Mark as Spam (Anti-spam integration)
  const handleDownvoteIncident = async (id: string) => {
    setIncidents((prev) => 
      prev.map((inc) => {
        if (inc.id === id) {
          const curr = inc.downvotes || 0;
          return {
            ...inc,
            downvotes: curr + 1
          };
        }
        return inc;
      })
    );
    await supabaseIncidentService.downvoteIncident(id);
    setCommunityToast("👎 Alerta catalogado como incorreto/resolvido! Acumular 3 sinalizações suspende-o automaticamente do painel de motoristas.");
  };

  return {
    incidents,
    setIncidents,
    verifiedAlertsCount,
    setVerifiedAlertsCount,
    getSortedFilteredIncidents,
    handleVoteIncident,
    handleDownvoteIncident
  };
}
