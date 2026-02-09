import { useState } from "react";
import { ChevronRight, ChevronDown, Copy, Check } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";

interface JsonViewerProps {
  data: unknown;
  onError?: (error: string) => void;
}

type JsonNode = {
  key: string;
  value: unknown;
  type: "string" | "number" | "boolean" | "null" | "object" | "array";
  depth: number;
};

interface JsonTreeNodeProps {
  node: JsonNode;
  isLast: boolean;
}

function JsonTreeNode({ node, isLast }: JsonTreeNodeProps) {
  const [expanded, setExpanded] = useState(true);

  const getValueDisplay = () => {
    if (node.type === "string") {
      return (
        <span className="text-amber-600 dark:text-amber-400">
          "{JSON.stringify(node.value)}"
        </span>
      );
    }
    if (node.type === "number") {
      return (
        <span className="text-blue-600 dark:text-blue-400 font-mono">
          {node.value as number}
        </span>
      );
    }
    if (node.type === "boolean") {
      return (
        <span className="text-purple-600 dark:text-purple-400 font-mono">
          {String(node.value)}
        </span>
      );
    }
    if (node.type === "null") {
      return (
        <span className="text-muted-foreground italic font-mono">
          null
        </span>
      );
    }
    return null;
  };

  if (node.type === "object") {
    const obj = node.value as Record<string, unknown>;
    const keys = Object.keys(obj);
    const isEmpty = keys.length === 0;

    if (isEmpty) {
      return (
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground">{node.key !== "" && <span className="text-blue-600">"{node.key}"</span>}</span>
          <span className="text-muted-foreground">: {'{}'}</span>
          {!isLast && <span className="text-muted-foreground">,</span>}
        </div>
      );
    }

    return (
      <div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center hover:bg-accent rounded p-0.5 transition-colors"
          >
            {expanded ? (
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-3 w-3 text-muted-foreground" />
            )}
          </button>
          <span className="text-blue-600">"{node.key}"</span>
          <span className="text-muted-foreground">: {'{'}</span>
          <span className="text-xs text-muted-foreground ml-1">Object({keys.length})</span>
        </div>
        {expanded && (
          <div className="ml-4 pl-2 border-l border-border/50">
            {keys.map((key, index) => {
              const childNode: JsonNode = {
                key,
                value: obj[key],
                type: getType(obj[key]),
                depth: node.depth + 1,
              };
              return (
                <div key={key}>
                  <JsonTreeNode node={childNode} isLast={index === keys.length - 1} />
                </div>
              );
            })}
          </div>
        )}
        <span className="text-muted-foreground">{'}'}</span>
        {!isLast && <span className="text-muted-foreground">,</span>}
      </div>
    );
  }

  if (node.type === "array") {
    const arr = node.value as unknown[];
    const isEmpty = arr.length === 0;

    if (isEmpty) {
      return (
        <div className="flex items-center gap-1">
          <span className="text-muted-foreground">{node.key !== "" && <span className="text-blue-600">"{node.key}"</span>}</span>
          <span className="text-muted-foreground">: []</span>
          {!isLast && <span className="text-muted-foreground">,</span>}
        </div>
      );
    }

    return (
      <div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center hover:bg-accent rounded p-0.5 transition-colors"
          >
            {expanded ? (
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-3 w-3 text-muted-foreground" />
            )}
          </button>
          <span className="text-blue-600">"{node.key}"</span>
          <span className="text-muted-foreground">: [</span>
          <span className="text-xs text-muted-foreground ml-1">Array({arr.length})</span>
        </div>
        {expanded && (
          <div className="ml-4 pl-2 border-l border-border/50">
            {arr.map((item, index) => {
              const childNode: JsonNode = {
                key: String(index),
                value: item,
                type: getType(item),
                depth: node.depth + 1,
              };
              return (
                <div key={index}>
                  <JsonTreeNode node={childNode} isLast={index === arr.length - 1} />
                </div>
              );
            })}
          </div>
        )}
        <span className="text-muted-foreground">]</span>
        {!isLast && <span className="text-muted-foreground">,</span>}
      </div>
    );
  }

  // Primitive types
  return (
    <div className="flex items-center gap-1">
      <span className="text-blue-600">{node.key !== "" && <span className="text-blue-600">"{node.key}"</span>}</span>
      <span className="text-muted-foreground">:</span>
      {getValueDisplay()}
      {!isLast && <span className="text-muted-foreground">,</span>}
    </div>
  );
}

function getType(value: unknown): JsonNode["type"] {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (typeof value === "object") return "object";
  if (typeof value === "string") return "string";
  if (typeof value === "number") return "number";
  if (typeof value === "boolean") return "boolean";
  return "string";
}

function parseJsonRecursive(value: unknown, key = "", depth = 0): JsonNode {
  return {
    key,
    value,
    type: getType(value),
    depth,
  };
}

export function JsonViewer({ data, onError }: JsonViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      const jsonStr = JSON.stringify(data, null, 2);
      await navigator.clipboard.writeText(jsonStr);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      onError?.("复制失败");
    }
  };

  // Parse the JSON data
  let parsed: unknown;
  try {
    parsed = typeof data === "string" ? JSON.parse(data) : data;
  } catch {
    return (
      <div className="text-destructive text-sm p-4">
        <p>无效的 JSON 数据</p>
        <pre className="mt-2 text-xs bg-muted rounded p-2 overflow-auto">
          {String(data).substring(0, 500)}
        </pre>
      </div>
    );
  }

  const rootNode = parseJsonRecursive(parsed);

  return (
    <div className="font-mono text-sm">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground">
            {typeof parsed === "object" && Array.isArray(parsed) ? `Array(${parsed.length})` : "Object"}
          </span>
          <Badge variant="secondary" className="text-xs">
            {typeof parsed === "object" && parsed !== null ? Object.keys(parsed).length : 0} 键
          </Badge>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="h-7 px-2"
        >
          {copied ? (
            <>
              <Check className="mr-1 h-3 w-3" />
              已复制
            </>
          ) : (
            <>
              <Copy className="mr-1 h-3 w-3" />
              复制
            </>
          )}
        </Button>
      </div>
      <div className="space-y-0.5">
        {Array.isArray(parsed) ? (
          parsed.map((item, index) => (
            <JsonTreeNode
              key={index}
              node={parseJsonRecursive(item, String(index))}
              isLast={index === parsed.length - 1}
            />
          ))
        ) : (
          <JsonTreeNode node={rootNode} isLast={true} />
        )}
      </div>
    </div>
  );
}
