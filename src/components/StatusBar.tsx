import { useAppStore } from "@/lib/store";
import { Database } from "lucide-react";

export function StatusBar() {
  const { currentConnection, currentTable, tableData, error } = useAppStore();

  const rowCount = tableData?.totalRows ?? 0;
  const statusText = error ? "错误" : currentConnection ? "已连接" : "就绪";

  return (
    <div className="flex h-8 items-center border-t border-border bg-muted px-4 text-xs">
      <div className="flex flex-1 items-center gap-4">
        <div className="flex items-center gap-1.5">
          <div
            className={`h-2 w-2 rounded-full ${
              error
                ? "bg-destructive"
                : currentConnection
                  ? "bg-green-500"
                  : "bg-muted-foreground"
            }`}
          />
          <span className="text-muted-foreground">{statusText}</span>
        </div>

        {currentConnection && (
          <>
            <div className="flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">{currentConnection.name}</span>
            </div>

            {currentTable && (
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">表:</span>
                <span className="font-medium">{currentTable}</span>
              </div>
            )}

            {rowCount > 0 && (
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">{rowCount.toLocaleString()} 行</span>
              </div>
            )}
          </>
        )}
      </div>

      {error && (
        <div className="text-destructive truncate max-w-md">
          {error}
        </div>
      )}
    </div>
  );
}
