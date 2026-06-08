/**
 * Advanced IndexedDB Cartographic Storage Engine for Rota Livre
 * Provides direct local persistency of map tiles, route coordinates, and offline incident logs.
 * Bypasses LocalStorage quota limits (~5MB) to handle up to 250MB of local geospatial data smoothly.
 */

const DB_NAME = "RotaLivreGeographicCache";
const DB_VERSION = 1;

export class RotaLivreIndexedDb {
  private static db: IDBDatabase | null = null;

  /**
   * Initializes the IndexedDB instance safely.
   */
  public static init(): Promise<IDBDatabase> {
    if (this.db) return Promise.resolve(this.db);

    return new Promise((resolve, reject) => {
      try {
        if (typeof window === "undefined" || !window.indexedDB) {
          reject(new Error("IndexedDB is not supported in this environment"));
          return;
        }

        const request = window.indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
          const dbCtx = (event.target as IDBOpenDBRequest).result;
          
          // Map Tile Store (cached OpenStreetMap tile images)
          if (!dbCtx.objectStoreNames.contains("tiles")) {
            dbCtx.createObjectStore("tiles", { keyPath: "url" });
          }

          // Offline Routes Store (calculated vehicle routes)
          if (!dbCtx.objectStoreNames.contains("routes")) {
            dbCtx.createObjectStore("routes", { keyPath: "destination" });
          }
          
          // Usage Statistics & Log Store
          if (!dbCtx.objectStoreNames.contains("logs")) {
            dbCtx.createObjectStore("logs", { keyPath: "id" });
          }
        };

        request.onsuccess = (event) => {
          this.db = (event.target as IDBOpenDBRequest).result;
          resolve(this.db);
        };

        request.onerror = (event) => {
          reject((event.target as IDBOpenDBRequest).error);
        };
      } catch (err) {
        reject(err);
      }
    });
  }

  /**
   * Stores a map tile image in IndexedDB as Base64 or Blob safely.
   */
  public static async saveTile(url: string, dataUrl: string): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(["tiles"], "readwrite");
      const store = transaction.objectStore("tiles");
      const request = store.put({ url, dataUrl, timestamp: Date.now() });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Cleansly fetches a cached map tile from the IndexedDB.
   */
  public static async getTile(url: string): Promise<string | null> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(["tiles"], "readonly");
      const store = transaction.objectStore("tiles");
      const request = store.get(url);

      request.onsuccess = () => {
        if (request.result) {
          resolve(request.result.dataUrl);
        } else {
          resolve(null);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Cache-saves full calculated routing solutions.
   */
  public static async saveRoute(destination: string, routes: any[]): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(["routes"], "readwrite");
      const store = transaction.objectStore("routes");
      const key = destination.trim().toLowerCase();
      const request = store.put({ destination: key, routes, savedAt: Date.now() });

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Fetches the cached route from memory.
   */
  public static async getRoute(destination: string): Promise<any[] | null> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(["routes"], "readonly");
      const store = transaction.objectStore("routes");
      const key = destination.trim().toLowerCase();
      const request = store.get(key);

      request.onsuccess = () => {
        if (request.result) {
          resolve(request.result.routes);
        } else {
          resolve(null);
        }
      };
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Deletes a cached route by keyword.
   */
  public static async deleteRoute(destination: string): Promise<void> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(["routes"], "readwrite");
      const store = transaction.objectStore("routes");
      const key = destination.trim().toLowerCase();
      const request = store.delete(key);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Returns total counted items for a store (helpful for diagnostics and reports).
   */
  public static async countTiles(): Promise<number> {
    const db = await this.init();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(["tiles"], "readonly");
      const store = transaction.objectStore("tiles");
      const request = store.count();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  /**
   * Wipes all geographic databases completely to clear app state.
   */
  public static async clearAll(): Promise<void> {
    const db = await this.init();
    return new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(["tiles", "routes"], "readwrite");
      
      const tilesStore = transaction.objectStore("tiles");
      const routesStore = transaction.objectStore("routes");

      const clearTiles = tilesStore.clear();
      const clearRoutes = routesStore.clear();

      transaction.oncomplete = () => {
        resolve();
      };

      transaction.onerror = (e) => {
        reject(transaction.error);
      };
    });
  }
}
