import { useState } from "react";
import { Play, Clock, Lightbulb } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { SqlAutocomplete } from "./SqlAutocomplete";

export function QueryEditor() {
  const {
    currentQuery,
    setCurrentQuery,
    executeQuery,
    queryResult,
    queryResultLoading,
    queryHistory,
    addToQueryHistory,
    error,
    tables,
    currentTable,
  } = useAppStore();

  const [selectedHistoryIndex, setSelectedHistoryIndex] = useState<number | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Generate SQL suggestions based on current database
  const generateSqlSuggestions = () => {
    const suggestions: { label: string; sql: string; icon: string }[] = [];

    // Basic queries
    suggestions.push(
      { label: "查询所有数据", sql: "SELECT * FROM table_name LIMIT 100;", icon: "🔍" },
      { label: "计数", sql: "SELECT COUNT(*) FROM table_name;", icon: "🔢" }
    );

    // If there's a current table, suggest queries for it
    if (currentTable) {
      suggestions.push(
        { label: `查询 ${currentTable}`, sql: `SELECT * FROM ${currentTable} LIMIT 100;`, icon: "📋" },
        { label: `${currentTable} 计数`, sql: `SELECT COUNT(*) FROM ${currentTable};`, icon: "📊" }
      );
    }

    // Suggest queries for other tables
    tables.slice(0, 3).forEach((table) => {
      if (table !== currentTable) {
        suggestions.push({
          label: `查询 ${table}`,
          sql: `SELECT * FROM ${table} LIMIT 100;`,
          icon: "📋"
        });
      }
    });

    // Schema queries
    suggestions.push(
      { label: "查看所有表", sql: "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;", icon: "📚" },
      { label: "查看表结构", sql: "PRAGMA table_info(table_name);", icon: "🏗️" }
    );

    return suggestions;
  };

  const insertSuggestion = (sql: string) => {
    setCurrentQuery(sql);
    setShowSuggestions(false);
  };

  const handleExecute = async () => {
    if (!currentQuery.trim()) return;

    addToQueryHistory(currentQuery);
    await executeQuery(currentQuery);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Execute query with Cmd/Ctrl + Enter
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleExecute();
    }
  };

  const loadFromHistory = (index: number) => {
    setCurrentQuery(queryHistory[index].sql);
    setSelectedHistoryIndex(index);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Query Input */}
      <div className="flex flex-col border-b border-border p-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-medium">SQL 查询</h3>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowSuggestions(!showSuggestions)}
              className={showSuggestions ? "bg-accent" : ""}
            >
              <Lightbulb className="h-4 w-4 mr-1" />
              SQL 建议
            </Button>
            <Badge variant="secondary" className="text-xs">
              ⌘⏎ 执行
            </Badge>
          </div>
        </div>
        <SqlAutocomplete
          value={currentQuery}
          onChange={setCurrentQuery}
          onKeyDown={handleKeyDown}
        />

        {/* SQL Suggestions Panel */}
        {showSuggestions && (
          <div className="mt-3 p-3 bg-muted/30 rounded-lg border border-border">
            <h4 className="text-xs font-medium text-muted-foreground mb-2">快速 SQL 模板</h4>
            <div className="flex flex-wrap gap-2">
              {generateSqlSuggestions().map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => insertSuggestion(suggestion.sql)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs bg-background border border-border rounded-md hover:bg-accent transition-colors"
                  title={suggestion.sql}
                >
                  <span>{suggestion.icon}</span>
                  <span>{suggestion.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-2 flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            {error && <span className="text-destructive">{error}</span>}
          </div>
          <Button onClick={handleExecute} disabled={queryResultLoading || !currentQuery.trim()}>
            <Play className="mr-2 h-4 w-4" />
            {queryResultLoading ? "执行中..." : "执行查询"}
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Query History */}
        <div className="w-64 border-r border-border overflow-y-auto">
          <div className="flex items-center gap-2 border-b border-border px-4 py-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-sm font-medium">历史记录</h3>
          </div>
          <div className="p-2 space-y-1">
            {queryHistory.length === 0 ? (
              <p className="px-2 py-4 text-xs text-muted-foreground text-center">
                暂无查询历史
              </p>
            ) : (
              queryHistory.map((entry: { sql: string; timestamp: number }, index: number) => (
                <button
                  key={index}
                  className={`w-full text-left rounded-md px-2 py-2 text-xs hover:bg-accent transition-colors ${
                    selectedHistoryIndex === index ? "bg-accent" : ""
                  }`}
                  onClick={() => loadFromHistory(index)}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-muted-foreground">
                      查询 {queryHistory.length - index}
                    </span>
                    <span className="text-[10px] text-muted-foreground">
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="truncate font-mono">{entry.sql}</p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Query Results */}
        <div className="flex-1 overflow-auto">
          {queryResultLoading ? (
            <div className="flex h-full items-center justify-center">
              <p className="text-muted-foreground">执行查询中...</p>
            </div>
          ) : !queryResult ? (
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <p className="text-muted-foreground">执行查询以查看结果</p>
              </div>
            </div>
          ) : (
            <div className="p-4">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <h3 className="text-sm font-medium">结果</h3>
                  <Badge variant="secondary">
                    {queryResult.rowCount} 行
                  </Badge>
                  <Badge variant="secondary">
                    {queryResult.executionTime.toFixed(2)} 毫秒
                  </Badge>
                </div>
              </div>

              {queryResult.rowCount === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">查询无结果</p>
                </div>
              ) : (
                <div className="overflow-auto rounded-md border border-border">
                  <table className="w-full border-collapse">
                    <thead className="bg-muted">
                      <tr>
                        {queryResult.columns.map((column: string) => (
                          <th
                            key={column}
                            className="px-4 py-2 text-left text-xs font-medium text-muted-foreground uppercase"
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {queryResult.rows.map((row: Record<string, unknown>, rowIndex: number) => (
                        <tr
                          key={rowIndex}
                          className="border-t border-border hover:bg-muted/50"
                        >
                          {queryResult.columns.map((column: string) => (
                            <td
                              key={column}
                              className="px-4 py-2 text-sm"
                            >
                              {row[column] === null ? (
                                <span className="text-muted-foreground italic">
                                  空
                                </span>
                              ) : (
                                String(row[column])
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
