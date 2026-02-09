import { useState, useEffect, useRef } from "react";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface SqlAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

// SQL keywords for autocomplete
const SQL_KEYWORDS = [
  "SELECT", "FROM", "WHERE", "INSERT", "INTO", "VALUES", "UPDATE", "SET",
  "DELETE", "CREATE", "TABLE", "DROP", "ALTER", "INDEX", "JOIN", "LEFT",
  "RIGHT", "INNER", "OUTER", "ON", "AS", "ORDER", "BY", "GROUP", "HAVING",
  "LIMIT", "OFFSET", "AND", "OR", "NOT", "IN", "LIKE", "BETWEEN", "IS",
  "NULL", "DISTINCT", "COUNT", "SUM", "AVG", "MAX", "MIN", "CASE", "WHEN",
  "THEN", "ELSE", "END", "UNION", "EXCEPT", "INTERSECT", "EXISTS", "PRIMARY",
  "KEY", "FOREIGN", "REFERENCES", "UNIQUE", "CHECK", "DEFAULT", "AUTOINCREMENT"
];

interface Suggestion {
  text: string;
  type: "keyword" | "table" | "column";
  table?: string;
}

export function SqlAutocomplete({ value, onChange, onKeyDown }: SqlAutocompleteProps) {
  const { tables, currentTable, tableData } = useAppStore();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [cursorPosition, setCursorPosition] = useState(0);
  const suggestionBoxRef = useRef<HTMLDivElement>(null);

  // Get columns from current table data if available
  const currentColumns = tableData?.columns?.map((col: { name: string }) => col.name) || [];

  // Build all suggestions: keywords + tables + columns
  const getAllSuggestions = (): Suggestion[] => {
    const result: Suggestion[] = [
      ...SQL_KEYWORDS.map(k => ({ text: k, type: "keyword" as const })),
      ...tables.map(t => ({ text: t, type: "table" as const })),
    ];

    // Add columns from current table
    if (currentTable && currentColumns.length > 0) {
      currentColumns.forEach(col => {
        result.push({ text: col, type: "column" as const, table: currentTable });
      });
    }

    return result;
  };

  // Get the word being typed
  const getCurrentWord = (text: string, position: number): { word: string; start: number } => {
    // Find word boundary
    let start = position;
    while (start > 0 && /\w/.test(text[start - 1])) {
      start--;
    }
    return {
      word: text.substring(start, position).toUpperCase(),
      start
    };
  };

  // Filter suggestions based on current input
  const filterSuggestions = (input: string): Suggestion[] => {
    const allSuggestions = getAllSuggestions();
    const upperInput = input.toUpperCase();

    return allSuggestions
      .filter(s => s.text.toUpperCase().startsWith(upperInput))
      .slice(0, 10); // Limit to 10 suggestions
  };

  // Handle text change
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    const newPosition = e.target.selectionStart;
    onChange(newValue);
    setCursorPosition(newPosition);

    const { word } = getCurrentWord(newValue, newPosition);

    if (word.length >= 1) {
      const filtered = filterSuggestions(word);
      if (filtered.length > 0) {
        setSuggestions(filtered);
        setSelectedIndex(0);
        setShowSuggestions(true);
      } else {
        setShowSuggestions(false);
      }
    } else {
      setShowSuggestions(false);
    }
  };

  // Insert suggestion into text
  const insertSuggestion = (suggestion: Suggestion) => {
    const { start } = getCurrentWord(value, cursorPosition);
    const before = value.substring(0, start);
    const after = value.substring(cursorPosition);

    let insertText = suggestion.text;
    // Add parentheses for functions
    if (["COUNT", "SUM", "AVG", "MAX", "MIN", "COALESCE"].includes(suggestion.text)) {
      insertText += "()";
    }

    const newValue = before + insertText + after;
    onChange(newValue);

    // Move cursor after inserted text
    setTimeout(() => {
      const newPosition = start + insertText.length;
      if (textareaRef.current) {
        textareaRef.current.selectionStart = newPosition;
        textareaRef.current.selectionEnd = newPosition;
        textareaRef.current.focus();
      }
    }, 0);

    setShowSuggestions(false);
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions) {
      onKeyDown(e);
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case "Tab":
      case "Enter":
        if (selectedIndex >= 0 && suggestions[selectedIndex]) {
          e.preventDefault();
          insertSuggestion(suggestions[selectedIndex]);
        } else {
          onKeyDown(e);
        }
        break;
      case "Escape":
        e.preventDefault();
        setShowSuggestions(false);
        break;
      default:
        onKeyDown(e);
    }
  };

  // Get suggestion icon/color based on type
  const getSuggestionStyle = (type: Suggestion["type"]) => {
    switch (type) {
      case "keyword":
        return "text-purple-600 dark:text-purple-400";
      case "table":
        return "text-blue-600 dark:text-blue-400";
      case "column":
        return "text-green-600 dark:text-green-400";
    }
  };

  const getSuggestionLabel = (type: Suggestion["type"]) => {
    switch (type) {
      case "keyword":
        return "关键词";
      case "table":
        return "表";
      case "column":
        return "列";
    }
  };

  // Hide suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        suggestionBoxRef.current &&
        !suggestionBoxRef.current.contains(e.target as Node) &&
        !textareaRef.current?.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        className="w-full min-h-[120px] font-mono text-sm bg-background border border-input rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-ring resize-none"
        placeholder="输入 SQL 查询...
示例:
  SELECT * FROM users LIMIT 10
  SELECT COUNT(*) FROM orders
  CREATE INDEX idx_name ON users(name)"
      />

      {showSuggestions && suggestions.length > 0 && (
        <div
          ref={suggestionBoxRef}
          className="absolute z-50 w-64 mt-1 bg-background border border-border rounded-md shadow-lg max-h-60 overflow-auto"
        >
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              type="button"
              className={cn(
                "w-full px-3 py-2 text-left text-sm hover:bg-accent flex items-center justify-between",
                index === selectedIndex && "bg-accent"
              )}
              onClick={() => insertSuggestion(suggestion)}
            >
              <span className={cn("font-medium", getSuggestionStyle(suggestion.type))}>
                {suggestion.text}
              </span>
              <span className="text-xs text-muted-foreground">
                {getSuggestionLabel(suggestion.type)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
