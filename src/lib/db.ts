import Database from "@tauri-apps/plugin-sql";
import type { TableColumn, QueryResult, TableData } from "./types";
import { getSafeErrorMessage } from "./utils";

export class DatabaseManager {
  private db: Database | null = null;
  private dbPath: string | null = null;

  /**
   * Connect to a SQLite database file
   */
  async connect(path: string): Promise<void> {
    try {
      // Use absolute path for SQLite
      this.db = await Database.load(`sqlite:${path}`);
      this.dbPath = path;
    } catch (error) {
      console.error("Failed to connect to database:", error);
      throw new Error(`Failed to connect to database: ${getSafeErrorMessage(error)}`);
    }
  }

  /**
   * Get all table names in the database
   */
  async getTables(): Promise<string[]> {
    if (!this.db) {
      throw new Error("Not connected to database");
    }

    try {
      const result = await this.db.select<Array<{ name: string }>>(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
      );
      return result.map((r) => r.name);
    } catch (error) {
      console.error("Failed to get tables:", error);
      throw error;
    }
  }

  /**
   * Get column information for a table
   */
  async getTableColumns(tableName: string): Promise<TableColumn[]> {
    if (!this.db) {
      throw new Error("Not connected to database");
    }

    try {
      // Get PRAGMA table info
      const columns = await this.db.select<
        Array<{
          cid: number;
          name: string;
          type: string;
          notnull: number;
          dflt_value: string | null;
          pk: number;
        }>
      >(`PRAGMA table_info("${tableName}")`);

      return columns.map((col) => ({
        name: col.name,
        type: col.type || "ANY",
        nullable: col.notnull === 0,
        primaryKey: col.pk > 0,
      }));
    } catch (error) {
      console.error("Failed to get table columns:", error);
      throw error;
    }
  }

  /**
   * Get table data with pagination
   */
  async getTableData(
    tableName: string,
    page = 1,
    pageSize = 100
  ): Promise<TableData> {
    if (!this.db) {
      throw new Error("Not connected to database");
    }

    try {
      // Get total row count
      const countResult = await this.db.select<Array<{ count: string }>>(
        `SELECT COUNT(*) as count FROM "${tableName}"`
      );
      const totalRows = parseInt(countResult[0]?.count || "0", 10);

      // Get paginated data
      const offset = (page - 1) * pageSize;
      const rows = await this.db.select(
        `SELECT *, rowid FROM "${tableName}" LIMIT ${pageSize} OFFSET ${offset}`
      );

      const columns = await this.getTableColumns(tableName);

      return {
        columns,
        rows: (rows || []) as Record<string, unknown>[],
        totalRows,
        page,
        pageSize,
      };
    } catch (error) {
      console.error("Failed to get table data:", error);
      throw error;
    }
  }

  /**
   * Execute a SQL query and return results
   */
  async executeQuery(sql: string): Promise<QueryResult> {
    if (!this.db) {
      throw new Error("Not connected to database");
    }

    const startTime = performance.now();

    try {
      const rows = await this.db.select(sql) as Record<string, unknown>[];

      // Extract column names from the first row
      const firstRow = rows && rows.length > 0 ? rows[0] : null;
      const columns = firstRow ? Object.keys(firstRow) : [];

      const executionTime = performance.now() - startTime;

      return {
        columns,
        rows: rows || [],
        rowCount: rows?.length || 0,
        executionTime,
      };
    } catch (error) {
      console.error("Failed to execute query:", error);
      throw error;
    }
  }

  /**
   * Update a cell value in a table
   */
  async updateCell(
    tableName: string,
    columnName: string,
    rowid: number,
    value: unknown
  ): Promise<void> {
    if (!this.db) {
      throw new Error("Not connected to database");
    }

    try {
      await this.db.execute(
        `UPDATE "${tableName}" SET "${columnName}" = $1 WHERE rowid = $2`,
        [value, rowid]
      );
    } catch (error) {
      console.error("Failed to update cell:", error);
      throw error;
    }
  }

  /**
   * Insert a new row into a table
   */
  async insertRow(tableName: string, data: Record<string, unknown>): Promise<void> {
    if (!this.db) {
      throw new Error("Not connected to database");
    }

    try {
      const columns = Object.keys(data);
      const values = Object.values(data);
      const placeholders = values.map((_, i) => `$${i + 1}`).join(", ");

      const sql = `INSERT INTO "${tableName}" ("${columns.join(
        '", "'
      )}") VALUES (${placeholders})`;

      await this.db.execute(sql, values);
    } catch (error) {
      console.error("Failed to insert row:", error);
      throw error;
    }
  }

  /**
   * Delete rows from a table
   */
  async deleteRows(tableName: string, rowids: number[]): Promise<void> {
    if (!this.db) {
      throw new Error("Not connected to database");
    }

    try {
      for (const rowid of rowids) {
        await this.db.execute(
          `DELETE FROM "${tableName}" WHERE rowid = $1`,
          [rowid]
        );
      }
    } catch (error) {
      console.error("Failed to delete rows:", error);
      throw error;
    }
  }

  /**
   * Close the database connection
   */
  async close(): Promise<void> {
    if (this.db) {
      await this.db.close();
      this.db = null;
      this.dbPath = null;
    }
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.db !== null;
  }

  /**
   * Get current database path
   */
  getPath(): string | null {
    return this.dbPath;
  }
}

// Singleton instance
export const dbManager = new DatabaseManager();
