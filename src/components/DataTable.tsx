import { useAppStore } from "@/lib/store";
import { useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw, Search, X, Filter } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Input } from "./ui/input";
import { dbManager } from "@/lib/db";
import { CodeViewer } from "./CodeViewer";

const LARGE_FIELD_THRESHOLD = 100; // 字符数阈值

export function DataTable() {
  const {
    currentTable,
    tableData,
    tableDataLoading,
    tables,
    setCurrentTable,
    loadTableData,
    addLog,
  } = useAppStore();

  const [pageSize, setPageSize] = useState(100);
  const [editingCell, setEditingCell] = useState<{ rowid: number; column: string } | null>(null);
  const [editValue, setEditValue] = useState("");
  const [filterColumn, setFilterColumn] = useState<string>("all");
  const [filterQuery, setFilterQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  if (!currentTable || !tableData) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-muted-foreground">请选择一个数据表来查看数据</p>
        </div>
      </div>
    );
  }

  const { columns, rows, totalRows, page } = tableData;
  const totalPages = Math.ceil(totalRows / pageSize);

  // Filter rows based on filter query
  const filteredRows = filterQuery
    ? rows.filter((row: Record<string, unknown>) => {
        if (filterColumn === "all") {
          // Search across all columns
          return Object.values(row).some((value) =>
            String(value ?? "").toLowerCase().includes(filterQuery.toLowerCase())
          );
        } else {
          // Search in specific column
          const value = row[filterColumn];
          return String(value ?? "").toLowerCase().includes(filterQuery.toLowerCase());
        }
      })
    : rows;

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      loadTableData(currentTable, newPage, pageSize);
    }
  };

  const handleRefresh = () => {
    loadTableData(currentTable, page, pageSize);
  };

  const handleCellClick = (rowid: number, column: string, value: unknown) => {
    setEditingCell({ rowid, column });
    setEditValue(String(value ?? ""));
  };

  const handleCellSave = async () => {
    if (!editingCell) return;

    const sql = `UPDATE "${currentTable}" SET "${editingCell.column}" = '${editValue.replace(/'/g, "''")}' WHERE rowid = ${editingCell.rowid};`;

    addLog({
      level: "info",
      message: `更新单元格: ${editingCell.column}`,
      sql,
    });

    const startTime = performance.now();

    try {
      await dbManager.updateCell(
        currentTable,
        editingCell.column,
        editingCell.rowid,
        editValue
      );
      const duration = performance.now() - startTime;

      addLog({
        level: "success",
        message: `单元格更新成功: ${editingCell.column} = ${editValue}`,
        sql,
        duration,
        rowsAffected: 1,
      });

      setEditingCell(null);
      handleRefresh();
    } catch (error) {
      const duration = performance.now() - startTime;

      addLog({
        level: "error",
        message: `单元格更新失败: ${error}`,
        sql,
        duration,
      });

      console.error("Failed to update cell:", error);
      alert(`更新失败: ${error}`);
    }
  };

  const handleCellKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleCellSave();
    } else if (e.key === "Escape") {
      setEditingCell(null);
    }
  };

  const clearFilter = () => {
    setFilterQuery("");
    setFilterColumn("all");
  };

  const isLargeField = (value: unknown): boolean => {
    if (value === null || value === undefined) return false;
    return String(value).length > LARGE_FIELD_THRESHOLD;
  };

  const renderCellValue = (value: unknown, columnName: string, columnType: string) => {
    if (value === null) {
      return <span className="text-muted-foreground italic">空</span>;
    }

    // Check if this is a large field that should use CodeViewer
    if (isLargeField(value)) {
      return <CodeViewer value={value} columnName={columnName} dataType={columnType} />;
    }

    // Regular display for small fields
    return <span className="break-all">{String(value)}</span>;
  };

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <div className="flex items-center gap-4">
          <Select
            value={currentTable}
            onValueChange={(value) => {
              setCurrentTable(value);
              loadTableData(value, 1, pageSize);
              clearFilter();
            }}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="选择表" />
            </SelectTrigger>
            <SelectContent>
              {tables.map((table: string) => (
                <SelectItem key={table} value={table}>
                  {table}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Badge variant="secondary">
            {filteredRows.length !== rows.length ? `${filteredRows.length} / ${totalRows.toLocaleString()}` : totalRows.toLocaleString()} 行
          </Badge>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={tableDataLoading}
          >
            <RefreshCw className={`h-4 w-4 ${tableDataLoading ? "animate-spin" : ""}`} />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className={showFilters ? "bg-accent" : ""}
          >
            <Filter className="h-4 w-4" />
          </Button>
        </div>

        {/* Pagination */}
        <div className="flex items-center gap-2">
          <Select
            value={String(pageSize)}
            onValueChange={(value) => {
              const newSize = Number(value);
              setPageSize(newSize);
              loadTableData(currentTable, 1, newSize);
            }}
          >
            <SelectTrigger className="w-[80px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
              <SelectItem value="200">200</SelectItem>
              <SelectItem value="500">500</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1 || tableDataLoading}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm">
              {page} / {totalPages}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handlePageChange(page + 1)}
              disabled={page === totalPages || tableDataLoading}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      {showFilters && (
        <div className="flex items-center gap-2 border-b border-border px-4 py-2 bg-muted/30">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Select value={filterColumn} onValueChange={setFilterColumn}>
            <SelectTrigger className="w-[150px] h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">所有列</SelectItem>
              {columns.map((column: { name: string }) => (
                <SelectItem key={column.name} value={column.name}>
                  {column.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            placeholder="输入筛选条件..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            className="flex-1 h-8"
          />
          {filterQuery && (
            <Button variant="ghost" size="sm" onClick={clearFilter}>
              <X className="h-4 w-4" />
            </Button>
          )}
          {filteredRows.length !== rows.length && (
            <Badge variant="secondary">
              {filteredRows.length} / {rows.length}
            </Badge>
          )}
        </div>
      )}

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {tableDataLoading ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-muted-foreground">加载中...</p>
          </div>
        ) : filteredRows.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-muted-foreground">
              {filterQuery ? "没有匹配的数据" : "此表中没有数据"}
            </p>
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead className="sticky top-0 bg-background">
              <tr className="border-b border-border">
                <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase w-16">
                  行号
                </th>
                {columns.map((column: { name: string; type: string; nullable: boolean; primaryKey: boolean }) => (
                  <th
                    key={column.name}
                    className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase"
                  >
                    <div className="flex items-center gap-1">
                      <span>{column.name}</span>
                      {column.primaryKey && (
                        <Badge variant="secondary" className="text-[10px]">主键</Badge>
                      )}
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {column.type}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row: Record<string, unknown>, rowIndex: number) => (
                <tr
                  key={rowIndex}
                  className="border-b border-border hover:bg-muted/50"
                >
                  <td className="px-4 py-2 text-sm text-muted-foreground">
                    {row.rowid as number}
                  </td>
                  {columns.map((column: { name: string; type: string; nullable: boolean; primaryKey: boolean }) => {
                    const isEditing =
                      editingCell?.rowid === (row.rowid as number) &&
                      editingCell?.column === column.name;
                    const value = row[column.name];

                    return (
                      <td
                        key={column.name}
                        className="px-4 py-2 text-sm cursor-pointer hover:bg-muted"
                        onClick={() => {
                          // Only allow editing for non-large fields
                          if (!isEditing && column.name !== "rowid" && !isLargeField(value)) {
                            handleCellClick(row.rowid as number, column.name, value);
                          }
                        }}
                      >
                        {isEditing ? (
                          <input
                            type="text"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onBlur={handleCellSave}
                            onKeyDown={handleCellKeyDown}
                            className="w-full bg-background px-1 py-0.5 text-sm border border-input rounded focus:outline-none focus:ring-1 focus:ring-ring"
                            autoFocus
                          />
                        ) : (
                          renderCellValue(value, column.name, column.type)
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
