export interface DatabaseConnection {
  id: string;
  path: string;
  name: string;
  connectedAt: number;
}

export interface TableColumn {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey: boolean;
}

export interface QueryResult {
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  executionTime: number;
}

export interface TableData {
  columns: TableColumn[];
  rows: Record<string, unknown>[];
  totalRows: number;
  page: number;
  pageSize: number;
}

export type LogLevel = "info" | "success" | "error" | "warning";

export interface LogEntry {
  id: string;
  timestamp: number;
  level: LogLevel;
  message: string;
  sql?: string;
  duration?: number; // in ms
  rowsAffected?: number;
}
