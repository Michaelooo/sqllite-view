import { useEffect, useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { basename } from "@tauri-apps/api/path";
import { useAppStore } from "./lib/store";
import { dbManager } from "./lib/db";
import { loadConnections, saveConnection } from "./lib/storage";
import { getSafeErrorMessage } from "./lib/utils";
import { Sidebar } from "./components/Sidebar";
import { DataTable } from "./components/DataTable";
import { QueryEditor } from "./components/QueryEditor";
import { StatusBar } from "./components/StatusBar";
import { LogPanel } from "./components/LogPanel";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./components/ui/tabs";

function App() {
  const {
    currentConnection,
    addConnection,
    setCurrentConnection,
    loadTables,
    setError,
    clearError,
    activeTab,
    setActiveTab,
  } = useAppStore();

  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize: load saved connections
  useEffect(() => {
    const init = async () => {
      try {
        const savedConnections = await loadConnections();
        // Add saved connections to store
        for (const conn of savedConnections) {
          addConnection(conn);
        }
      } catch (error) {
        console.error("Failed to load connections:", error);
      }
      setIsInitialized(true);
    };

    init();
  }, [addConnection]);

  // Listen for open database dialog event
  useEffect(() => {
    const handleOpenDialog = async () => {
      clearError();

      try {
        const selected = await open({
          multiple: false,
          // 不设置过滤器，允许选择任何文件
          // Cursor 的数据库可能没有标准扩展名
        });

        if (selected && typeof selected === "string") {
          await connectToDatabase(selected);
        }
      } catch (error) {
        console.error("Failed to open database:", error);
        setError(`打开数据库失败: ${getSafeErrorMessage(error)}`);
      }
    };

    window.addEventListener("open-database-dialog", handleOpenDialog);
    return () => {
      window.removeEventListener("open-database-dialog", handleOpenDialog);
    };
  }, [clearError, setError]);

  const connectToDatabase = async (path: string) => {
    try {
      clearError();

      // Close existing connection
      if (dbManager.isConnected()) {
        await dbManager.close();
      }

      // Connect to new database
      await dbManager.connect(path);

      // Get database name from path
      const name = await basename(path);

      // Create connection object
      const connection = {
        id: `conn-${Date.now()}`,
        path,
        name,
        connectedAt: Date.now(),
      };

      // Update state
      setCurrentConnection(connection);
      addConnection(connection);

      // Save to persistent storage
      await saveConnection(connection);

      // Load tables
      await loadTables();
    } catch (error) {
      console.error("Failed to connect to database:", error);
      setError(`连接失败: ${getSafeErrorMessage(error)}`);
    }
  };

  if (!isInitialized) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground">加载中...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full flex-col bg-background overflow-hidden">
      {/* Header */}
      <header className="flex h-12 items-center justify-between border-b border-border bg-card px-4">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold">SQLite 浏览器</h1>
          {currentConnection && (
            <span className="text-sm text-muted-foreground">
              {currentConnection.name}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              window.dispatchEvent(new CustomEvent("open-database-dialog"));
            }}
            className="rounded-md px-3 py-1.5 text-sm font-medium hover:bg-accent"
          >
            打开数据库
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <main className="flex flex-1 flex-col overflow-hidden">
          {currentConnection ? (
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "data" | "query")} className="flex flex-col h-full">
              <div className="flex h-12 items-center border-b border-border px-4">
                <TabsList>
                  <TabsTrigger value="data">数据表</TabsTrigger>
                  <TabsTrigger value="query">SQL 查询</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="data" className="flex-1 m-0 overflow-hidden">
                <DataTable />
              </TabsContent>

              <TabsContent value="query" className="flex-1 m-0 overflow-hidden">
                <QueryEditor />
              </TabsContent>
            </Tabs>
          ) : (
            <div className="flex flex-1 items-center justify-center p-6">
              <div className="text-center max-w-md">
                <div className="mb-4 mx-auto w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-muted-foreground"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"
                    />
                  </svg>
                </div>
                <h2 className="text-xl font-semibold mb-2">未连接数据库</h2>
                <p className="text-muted-foreground mb-4">
                  打开一个 SQLite 数据库文件来开始查看和查询数据。
                </p>
                <button
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent("open-database-dialog"));
                  }}
                  className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  打开数据库
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Log Panel */}
      {currentConnection && <LogPanel />}

      {/* Status Bar */}
      <StatusBar />
    </div>
  );
}

export default App;
