import { openDB, type IDBPDatabase } from "idb";
import type { StorageAdapter } from "./adapter";

const DB_NAME = "eligma";
const DB_VERSION = 1;
const STORE = "kv";

let connection: Promise<IDBPDatabase> | null = null;

function database(): Promise<IDBPDatabase> {
  if (!connection) {
    connection = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      },
    });
  }
  return connection;
}

export const indexedDbAdapter: StorageAdapter = {
  async get<T>(key: string): Promise<T | null> {
    const db = await database();
    const value = await db.get(STORE, key);
    return (value as T | undefined) ?? null;
  },
  async set<T>(key: string, value: T): Promise<void> {
    const db = await database();
    await db.put(STORE, value, key);
  },
  async delete(key: string): Promise<void> {
    const db = await database();
    await db.delete(STORE, key);
  },
};

export const persistKeys = {
  autosave: "eligma:autosave",
  settings: "eligma:settings",
  backups: "eligma:backups",
  recent: "eligma:recent",
  backup: (id: string) => `eligma:backup:${id}`,
};
