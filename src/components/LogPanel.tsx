import { useState, useRef, useCallback, useEffect } from "react";
import { ChevronUp, ChevronDown, Trash2, Copy, Check, GripHorizontal } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useAppStore } from "@/lib/store";
import type { LogEntry, LogLevel } from "@/lib/types";

const MIN_HEIGHT = 150; // 最小高度 px
const MAX_HEIGHT = 800; // 最大高度 px
const DEFAULT_HEIGHT = 450; // 默认高度 px

export function LogPanel() {
  const { logs, clearLogs } = useAppStore();
  const [expanded, setExpanded] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [height, setHeight] = useState(DEFAULT_HEIGHT);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartY = useRef(0);
  const dragStartHeight = useRef(0);

  const handleCopy = async (log: LogEntry) => {
    const text = log.sql ? log.sql : log.message;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(log.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error("复制失败:", err);
    }
  };

  const getLevelColor = (level: LogLevel) => {
    switch (level) {
      case "success":
        return "bg-green-500";
      case "error":
        return "bg-red-500";
      case "warning":
        return "bg-yellow-500";
      default:
        return "bg-blue-500";
    }
  };

  const getLevelBadge = (level: LogLevel) => {
    switch (level) {
      case "success":
        return <Badge variant="secondary" className="text-green-600">成功</Badge>;
      case "error":
        return <Badge variant="secondary" className="text-red-600">错误</Badge>;
      case "warning":
        return <Badge variant="secondary" className="text-yellow-600">警告</Badge>;
      default:
        return <Badge variant="secondary" className="text-blue-600">信息</Badge>;
    }
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("zh-CN", { hour12: false });
  };

  // 开始拖动
  const handleDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    dragStartY.current = e.clientY;
    dragStartHeight.current = height;
  }, [height]);

  // 拖动中
  const handleDragMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;

    const deltaY = dragStartY.current - e.clientY; // 向上拖动为正值
    const newHeight = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, dragStartHeight.current + deltaY));
    setHeight(newHeight);
  }, [isDragging]);

  // 结束拖动
  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // 设置全局拖动事件监听
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleDragMove);
      document.addEventListener('mouseup', handleDragEnd);

      return () => {
        document.removeEventListener('mousemove', handleDragMove);
        document.removeEventListener('mouseup', handleDragEnd);
      };
    }
  }, [isDragging, handleDragMove, handleDragEnd]);

  return (
    <div
      className="border-t border-border bg-card flex flex-col"
      style={{ height: expanded ? `${height}px` : 'auto' }}
    >
      {/* 拖动手柄 */}
      {expanded && (
        <div
          className={`h-1.5 bg-muted hover:bg-accent cursor-row-resize flex items-center justify-center transition-colors select-none ${
            isDragging ? 'bg-accent' : ''
          }`}
          onMouseDown={handleDragStart}
          title="拖动调整大小"
        >
          <GripHorizontal className="h-3 w-3 text-muted-foreground" />
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-sm font-medium hover:bg-accent px-2 py-1 rounded transition-colors"
          >
            {expanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronUp className="h-4 w-4" />
            )}
            <span>控制台日志</span>
            {logs.length > 0 && (
              <Badge variant="secondary" className="text-xs">
                {logs.length}
              </Badge>
            )}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setHeight(DEFAULT_HEIGHT)}
            title="重置大小"
          >
            <span className="text-xs">重置</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearLogs}
            disabled={logs.length === 0}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Log Content */}
      {expanded && (
        <div className="flex-1 overflow-auto p-2 font-mono text-xs bg-background min-h-0">
          {logs.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">
              <p>暂无日志</p>
            </div>
          ) : (
            <div className="space-y-1">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-2 p-2 rounded hover:bg-muted/50 group"
                >
                  {/* Level indicator */}
                  <div className={`w-1.5 h-1.5 rounded-full ${getLevelColor(log.level)} mt-1.5 flex-shrink-0`} />

                  {/* Timestamp */}
                  <span className="text-muted-foreground flex-shrink-0">
                    {formatTimestamp(log.timestamp)}
                  </span>

                  {/* Level badge */}
                  <div className="flex-shrink-0">
                    {getLevelBadge(log.level)}
                  </div>

                  {/* Message and SQL */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={log.level === "error" ? "text-red-600" : ""}>
                        {log.message}
                      </span>
                      {log.sql && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-5 px-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleCopy(log)}
                        >
                          {copiedId === log.id ? (
                            <Check className="h-3 w-3 text-green-600" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </Button>
                      )}
                    </div>

                    {/* SQL query */}
                    {log.sql && (
                      <div className="mt-1 p-2 bg-muted rounded text-xs break-all">
                        <div className="text-muted-foreground mb-1">SQL:</div>
                        <div className="text-foreground">{log.sql}</div>
                      </div>
                    )}

                    {/* Additional info */}
                    {(log.duration !== undefined || log.rowsAffected !== undefined) && (
                      <div className="flex gap-3 mt-1 text-muted-foreground">
                        {log.duration !== undefined && (
                          <span>耗时: {log.duration.toFixed(2)} ms</span>
                        )}
                        {log.rowsAffected !== undefined && (
                          <span>影响行数: {log.rowsAffected}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
