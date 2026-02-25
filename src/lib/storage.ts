import { load } from "@tauri-apps/plugin-store";
import type { DatabaseConnection } from "./types";

const STORE_FILE = "connections.json";

/**
 * Load saved database connections from persistent storage
 */
export async function loadConnections(): Promise<DatabaseConnection[]> {
  try {
    const store = await load(STORE_FILE, { autoSave: true, defaults: {} });
    const connections = await store.get<DatabaseConnection[]>("connections");
    return connections || [];
  } catch (error) {
    console.error("Failed to load connections:", error);
    return [];
  }
}

/**
 * Save a new database connection to persistent storage
 */
export async function saveConnection(connection: DatabaseConnection): Promise<void> {
  try {
    const store = await load(STORE_FILE, { autoSave: true, defaults: {} });
    const connections = await store.get<DatabaseConnection[]>("connections") || [];

    // Check if connection with same path already exists
    const existingIndex = connections.findIndex((c) => c.path === connection.path);

    if (existingIndex >= 0) {
      // Update existing connection's timestamp
      connections[existingIndex] = connection;
    } else {
      // Add new connection
      connections.push(connection);
    }

    await store.set("connections", connections);
    await store.save();
  } catch (error) {
    console.error("Failed to save connection:", error);
    throw error;
  }
}

/**
 * Remove a database connection from persistent storage
 */
export async function removeConnection(id: string): Promise<void> {
  try {
    const store = await load(STORE_FILE, { autoSave: true, defaults: {} });
    const connections = await store.get<DatabaseConnection[]>("connections") || [];
    await store.set("connections", connections.filter((c) => c.id !== id));
    await store.save();
  } catch (error) {
    console.error("Failed to remove connection:", error);
    throw error;
  }
}

/**
 * Clear all saved connections
 */
export async function clearConnections(): Promise<void> {
  try {
    const store = await load(STORE_FILE, { autoSave: true, defaults: {} });
    await store.set("connections", []);
    await store.save();
  } catch (error) {
    console.error("Failed to clear connections:", error);
    throw error;
  }
}
