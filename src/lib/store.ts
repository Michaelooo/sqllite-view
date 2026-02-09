import { create } from "zustand";
import type { DatabaseConnection, TableData, QueryResult, LogEntry } from "./types";
import { dbManager } from "./db";
import { getSafeErrorMessage, maskPathForDisplay } from "./utils";

interface AppStore {
  // Database connections
  currentConnection: DatabaseConnection | null;
  connections: DatabaseConnection[];

  // Current table data
  currentTable: string | null;
  tables: string[];
  tableData: TableData | null;
  tableDataLoading: boolean;

  // Query tab
  queryResult: QueryResult | null;
  queryResultLoading: boolean;
  currentQuery: string;
  queryHistory: Array<{ sql: string; timestamp: number }>;

  // Logs
  logs: LogEntry[];

  // UI state
  sidebarOpen: boolean;
  activeTab: "data" | "query";

  // Error state
  error: string | null;

  // Actions - Connection
  setCurrentConnection: (conn: DatabaseConnection | null) => void;
  addConnection: (conn: DatabaseConnection) => void;
  removeConnection: (id: string) => void;
  reconnectDatabase: (connection: DatabaseConnection) => Promise<void>;

  // Actions - Tables
  setCurrentTable: (table: string | null) => void;
  setTables: (tables: string[]) => void;
  loadTables: () => Promise<void>;
  loadTableData: (table: string, page?: number, pageSize?: number) => Promise<void>;

  // Actions - Query
  setCurrentQuery: (query: string) => void;
  executeQuery: (sql: string) => Promise<void>;
  addToQueryHistory: (sql: string) => void;

  // Actions - Logs
  addLog: (log: Omit<LogEntry, "id" | "timestamp">) => void;
  clearLogs: () => void;

  // Actions - UI
  toggleSidebar: () => void;
  setActiveTab: (tab: "data" | "query") => void;

  // Actions - Error
  setError: (error: string | null) => void;
  clearError: () => void;
}

// Helper function to create log entry
const createLogEntry = (log: Omit<LogEntry, "id" | "timestamp">): LogEntry => ({
  ...log,
  id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  timestamp: Date.now(),
});

export const useAppStore = create<AppStore>((set, get) => ({
  // Initial state
  currentConnection: null,
  connections: [],
  currentTable: null,
  tables: [],
  tableData: null,
  tableDataLoading: false,
  queryResult: null,
  queryResultLoading: false,
  currentQuery: "",
  queryHistory: [],
  logs: [],
  sidebarOpen: true,
  activeTab: "data",
  error: null,

  // Connection actions
  setCurrentConnection: (conn) => set({ currentConnection: conn }),

  addConnection: (conn) => {
    set((state) => {
      const exists = state.connections.some((c) => c.path === conn.path);
      if (exists) return state;
      return { connections: [...state.connections, conn] };
    });
    get().addLog({
      level: "info",
      message: `已连接到数据库: ${conn.name}`,
      sql: `-- Database: ${maskPathForDisplay(conn.path)}`,
    });
  },

  removeConnection: (id) =>
    set((state) => {
      const removed = state.connections.find((c) => c.id === id);
      if (removed) {
        get().addLog({
          level: "info",
          message: `已移除连接: ${removed.name}`,
        });
      }
      return {
        connections: state.connections.filter((c) => c.id !== id),
        currentConnection:
          state.currentConnection?.id === id ? null : state.currentConnection,
      };
    }),

  reconnectDatabase: async (connection) => {
    try {
      get().clearError();

      // Close existing connection
      if (dbManager.isConnected()) {
        await dbManager.close();
      }

      // Connect to the database
      await dbManager.connect(connection.path);

      // Update the connection's timestamp
      const updatedConnection = {
        ...connection,
        connectedAt: Date.now(),
      };

      // Update state
      set({ currentConnection: updatedConnection });

      // Update the connection in the list
      set((state) => ({
        connections: state.connections.map((c) =>
          c.path === connection.path ? updatedConnection : c
        ),
      }));

      get().addLog({
        level: "info",
        message: `重新连接到数据库: ${connection.name}`,
        sql: `-- Database: ${maskPathForDisplay(connection.path)}`,
      });

      // Load tables
      await get().loadTables();
    } catch (error) {
      const msg = getSafeErrorMessage(error);
      get().addLog({
        level: "error",
        message: `重新连接失败: ${msg}`,
      });
      set({ error: `重新连接失败: ${msg}` });
      throw error;
    }
  },

  // Table actions
  setCurrentTable: (table) => set({ currentTable: table }),

  setTables: (tables) => set({ tables }),

  loadTables: async () => {
    const sql = "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;";
    get().addLog({
      level: "info",
      message: "加载表列表",
      sql,
    });

    const startTime = performance.now();
    try {
      const tables = await dbManager.getTables();
      const duration = performance.now() - startTime;

      get().addLog({
        level: "success",
        message: `成功加载 ${tables.length} 个表`,
        sql,
        duration,
      });

      set({ tables });
    } catch (error) {
      const duration = performance.now() - startTime;
      const msg = getSafeErrorMessage(error);
      get().addLog({
        level: "error",
        message: `加载表列表失败: ${msg}`,
        sql,
        duration,
      });
      set({ error: `Failed to load tables: ${msg}` });
    }
  },

  loadTableData: async (table, page = 1, pageSize = 100) => {
    const offset = (page - 1) * pageSize;
    const sql = `SELECT * FROM "${table}" LIMIT ${pageSize} OFFSET ${offset};`;

    get().addLog({
      level: "info",
      message: `加载表数据: ${table} (第 ${page} 页)`,
      sql,
    });

    set({ tableDataLoading: true, error: null });
    const startTime = performance.now();

    try {
      const data = await dbManager.getTableData(table, page, pageSize);
      const duration = performance.now() - startTime;

      get().addLog({
        level: "success",
        message: `成功加载 ${data.rows.length} 行数据 (总计 ${data.totalRows} 行)`,
        sql,
        duration,
        rowsAffected: data.rows.length,
      });

      set({ tableData: data, currentTable: table, tableDataLoading: false });
    } catch (error) {
      const duration = performance.now() - startTime;
      const msg = getSafeErrorMessage(error);
      get().addLog({
        level: "error",
        message: `加载表数据失败: ${msg}`,
        sql,
        duration,
      });

      set({
        error: `Failed to load table data: ${msg}`,
        tableDataLoading: false,
      });
    }
  },

  // Query actions
  setCurrentQuery: (query) => set({ currentQuery: query }),

  executeQuery: async (sql) => {
    get().addLog({
      level: "info",
      message: "执行 SQL 查询",
      sql,
    });

    set({ queryResultLoading: true, error: null });
    const startTime = performance.now();

    try {
      const result = await dbManager.executeQuery(sql);
      const duration = performance.now() - startTime;

      get().addLog({
        level: "success",
        message: `查询成功，返回 ${result.rowCount} 行`,
        sql,
        duration,
        rowsAffected: result.rowCount,
      });

      set({ queryResult: result, queryResultLoading: false });
    } catch (error) {
      const duration = performance.now() - startTime;
      const msg = getSafeErrorMessage(error);
      get().addLog({
        level: "error",
        message: `查询失败: ${msg}`,
        sql,
        duration,
      });

      set({
        error: `Query failed: ${msg}`,
        queryResultLoading: false,
        queryResult: null,
      });
    }
  },

  addToQueryHistory: (sql) =>
    set((state) => ({
      queryHistory: [
        { sql, timestamp: Date.now() },
        ...state.queryHistory.slice(0, 49), // Keep last 50
      ],
    })),

  // Log actions
  addLog: (log) =>
    set((state) => ({
      logs: [createLogEntry(log), ...state.logs].slice(0, 500), // Keep last 500 logs
    })),

  clearLogs: () => set({ logs: [] }),

  // UI actions
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setActiveTab: (tab) => set({ activeTab: tab }),

  // Error actions
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));
