import { Database, ChevronRight, ChevronDown, Clock, Trash2 } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useState } from "react";
import { cn, maskPathForDisplay } from "@/lib/utils";

export function Sidebar() {
  const {
    sidebarOpen,
    tables,
    currentTable,
    setCurrentTable,
    loadTableData,
    connections,
    currentConnection,
    setActiveTab,
    reconnectDatabase,
    removeConnection,
  } = useAppStore();

  const [tablesExpanded, setTablesExpanded] = useState(true);
  const [historyExpanded, setHistoryExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTables = tables.filter((table: string) =>
    table.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!sidebarOpen) return null;

  return (
    <aside className="w-64 border-r border-border bg-card flex flex-col">
      {/* Header */}
      <div className="flex h-14 items-center border-b border-border px-4">
        <Database className="mr-2 h-5 w-5 text-primary" />
        <h1 className="text-lg font-semibold">SQLite 浏览器</h1>
      </div>

      {/* Open Database Button */}
      <div className="p-4">
        <Button
          className="w-full"
          onClick={() => {
            // Trigger open database dialog
            window.dispatchEvent(new CustomEvent("open-database-dialog"));
          }}
        >
          <Database className="mr-2 h-4 w-4" />
          打开数据库
        </Button>
      </div>

      {/* Connection History - always visible */}
      <div className="border-b border-border">
        <button
          className="flex w-full items-center justify-between px-4 py-2 text-sm font-medium hover:bg-accent"
          onClick={() => setHistoryExpanded(!historyExpanded)}
        >
          <div className="flex items-center gap-2">
            {historyExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
            <Clock className="h-4 w-4" />
            <span>历史记录</span>
            <span className="text-xs text-muted-foreground">
              ({connections.length})
            </span>
          </div>
        </button>

        {historyExpanded && (
          <div className="px-2 pb-2">
            {connections.length === 0 ? (
              <p className="px-2 py-1 text-xs text-muted-foreground">
                暂无历史记录
              </p>
            ) : (
              connections.map((conn: { id: string; name: string; path: string; connectedAt: number }) => (
                <div
                  key={conn.id}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm group",
                    currentConnection?.id === conn.id ? "bg-accent" : "hover:bg-accent cursor-pointer"
                  )}
                >
                  <div
                    className="flex-1 min-w-0"
                    onClick={async () => {
                      if (currentConnection?.id === conn.id) return;
                      try {
                        await reconnectDatabase(conn);
                      } catch (error) {
                        console.error("重新连接失败:", error);
                      }
                    }}
                  >
                    <p className="truncate font-medium">{conn.name}</p>
                    <p className="truncate text-xs text-muted-foreground" title={conn.name}>
                      {maskPathForDisplay(conn.path)}
                    </p>
                  </div>
                  <button
                    className="opacity-0 group-hover:opacity-100 hover:text-destructive p-1"
                    onClick={async (e) => {
                      e.stopPropagation();
                      if (confirm(`确定要移除连接 "${conn.name}" 吗？`)) {
                        removeConnection(conn.id);
                      }
                    }}
                    title="移除连接"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Tables Section - only show when connected */}
      {currentConnection && (
        <div className="flex-1 overflow-y-auto">
          {/* Tables */}
          <div>
            <button
              className="flex w-full items-center justify-between px-4 py-2 text-sm font-medium hover:bg-accent"
              onClick={() => setTablesExpanded(!tablesExpanded)}
            >
              <div className="flex items-center gap-2">
                {tablesExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
                <span>数据表</span>
                <span className="text-xs text-muted-foreground">
                  ({tables.length})
                </span>
              </div>
            </button>

            {tablesExpanded && (
              <div className="px-2 pb-2">
                <Input
                  placeholder="搜索表名..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="mb-2 h-8"
                />
                <div className="space-y-0.5">
                  {filteredTables.length === 0 ? (
                    <p className="px-2 py-1 text-xs text-muted-foreground">
                      未找到表
                    </p>
                  ) : (
                    filteredTables.map((table: string) => (
                      <button
                        key={table}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-left hover:bg-accent",
                          currentTable === table && "bg-accent"
                        )}
                        onClick={() => {
                          setCurrentTable(table);
                          setActiveTab("data");
                          loadTableData(table);
                        }}
                      >
                        <span className="truncate">{table}</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Connection Info */}
      {currentConnection && (
        <div className="border-t border-border p-4">
          <p className="text-xs font-medium text-muted-foreground">
            已连接到:
          </p>
          <p className="truncate text-sm">{currentConnection.name}</p>
          <p className="truncate text-xs text-muted-foreground" title={currentConnection.name}>
            {maskPathForDisplay(currentConnection.path)}
          </p>
        </div>
      )}
    </aside>
  );
}
