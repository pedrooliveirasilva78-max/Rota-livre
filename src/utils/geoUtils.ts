import { Coordinate } from "../types";

/**
 * Precise global coordinate distance calculator (Haversine formula in meters)
 */
export function getDistanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Radius of the Earth in meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; 
}

/**
 * Calculates exact bearing heading angle between two points on the globe (0-360 degrees)
 */
export function calculateBearing(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dy = lat2 - lat1;
  const dx = Math.cos(Math.PI * lat1 / 180) * (lng2 - lng1);
  let angle = Math.atan2(dx, dy) * (180 / Math.PI);
  if (angle < 0) angle += 360;
  return angle;
}

/**
 * Generates an osm leaflet tile url list of bounding offsets given a route's set of coordinates
 * to pre-download for high-fidelity offline cartographic modes.
 */
export function calculateRequiredTilesForRoute(coordinates: Coordinate[], minZoom = 12, maxZoom = 14): string[] {
  const urls: string[] = [];
  const visited = new Set<string>();

  // Helper to convert lat/lng to OpenStreetMap tile coordinates
  const latLngToTile = (lat: number, lng: number, zoom: number) => {
    const rLat = (lat * Math.PI) / 180;
    const n = Math.pow(2, zoom);
    const xtile = Math.floor(((lng + 180) / 360) * n);
    const ytile = Math.floor(
      ((1 - Math.log(Math.tan(rLat) + 1 / Math.cos(rLat)) / Math.PI) / 2) * n
    );
    return { x: xtile, y: ytile };
  };

  // Sample a subset of coordinates to avoid explosive tile lists
  const step = Math.max(1, Math.floor(coordinates.length / 12));
  for (let z = minZoom; z <= maxZoom; z++) {
    for (let i = 0; i < coordinates.length; i += step) {
      const coord = coordinates[i];
      const tile = latLngToTile(coord.lat, coord.lng, z);
      const key = `${z}/${tile.x}/${tile.y}`;
      if (!visited.has(key)) {
        visited.add(key);
        urls.push(`https://a.basemaps.cartocdn.com/dark_all/${z}/${tile.x}/${tile.y}.png`);
        urls.push(`https://b.basemaps.cartocdn.com/dark_all/${z}/${tile.x}/${tile.y}.png`);
        urls.push(`https://c.basemaps.cartocdn.com/dark_all/${z}/${tile.x}/${tile.y}.png`);
      }
    }
  }

  return urls.slice(0, 100); // capped at 100 tiles for local safety limits
}
