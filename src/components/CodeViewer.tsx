import { useState } from "react";
import { X, Copy, Check } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Badge } from "./ui/badge";
import { JsonViewer } from "./JsonViewer";

interface CodeViewerProps {
  value: unknown;
  columnName: string;
  dataType?: string;
}

export function CodeViewer({ value, columnName, dataType = "text" }: CodeViewerProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"text" | "json">("text");

  const formatValue = (val: unknown): string => {
    if (val === null) return "空 (NULL)";
    if (val === undefined) return "未定义";

    const str = String(val);

    // Try to detect if it's JSON
    if (viewMode === "json" || (viewMode === "text" && isJson(str))) {
      try {
        const parsed = JSON.parse(str);
        return JSON.stringify(parsed, null, 2);
      } catch {
        // If JSON parsing fails, return as is
      }
    }

    // For large text, try to format as-is
    return str;
  };

  const isJson = (str: string): boolean => {
    if (typeof str !== "string") return false;
    const trimmed = str.trim();
    return (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
           (trimmed.startsWith("[") && trimmed.endsWith("]"));
  };

  const handleCopy = async () => {
    const text = formatValue(value);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("复制失败:", err);
    }
  };

  const getDisplayValue = () => {
    const formatted = formatValue(value);
    const str = String(value ?? "");

    // Truncate for preview
    if (str.length > 100) {
      return (
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs truncate max-w-[200px]">
            {str.substring(0, 100)}...
          </span>
          <Badge variant="secondary" className="text-[10px]">
            {str.length} 字符
          </Badge>
        </div>
      );
    }

    return (
      <span className="font-mono text-sm break-all">
        {formatted}
      </span>
    );
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-left hover:bg-muted rounded px-1 py-0.5 transition-colors w-full"
      >
        {getDisplayValue()}
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <DialogTitle>字段查看器</DialogTitle>
              <Badge variant="secondary">{columnName}</Badge>
              <Badge variant="outline">{dataType}</Badge>
            </div>
            <div className="absolute right-4 top-4 flex items-center gap-2">
              {isJson(String(value)) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode(viewMode === "text" ? "json" : "text")}
                >
                  {viewMode === "text" ? "格式化 JSON" : "原始文本"}
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
              >
                {copied ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    已复制
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 h-4 w-4" />
                    复制
                  </>
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="p-4 overflow-auto max-h-[60vh]">
            {viewMode === "json" && isJson(String(value)) ? (
              <div className="bg-muted rounded-lg p-4 overflow-auto">
                <JsonViewer data={formatValue(value)} />
              </div>
            ) : (
              <pre className="font-mono text-sm bg-muted rounded-lg p-4 overflow-auto whitespace-pre-wrap break-words">
                {formatValue(value)}
              </pre>
            )}
          </div>

          <div className="px-4 pb-4 flex items-center justify-between text-xs text-muted-foreground">
            <span>字符数: {String(value ?? "").length}</span>
            <span>类型: {typeof value}</span>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
