import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * 对文件路径脱敏，仅保留文件名，避免在 UI/日志中暴露用户目录结构
 */
export function maskPathForDisplay(path: string): string {
  if (!path || typeof path !== "string") return ""
  const parts = path.replace(/\\/g, "/").split("/")
  return parts[parts.length - 1] || path
}

/**
 * 从 Error 或未知类型得到安全的用户可见错误信息，避免暴露路径或堆栈
 */
export function getSafeErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return String(error)
}
