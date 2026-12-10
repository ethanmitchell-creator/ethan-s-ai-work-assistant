export type GeneratorTool = "meeting" | "research";

export interface HistoryItem {
  id: string;
  tool: GeneratorTool;
  mode: string;
  title: string;
  input: string;
  output: string;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: number;
}

export const HISTORY_KEY = "awpa:history";
export const CHAT_KEY = "awpa:chat";
export const EMPTY_HISTORY: HistoryItem[] = [];
export const EMPTY_CHAT: ChatMessage[] = [];
export const MAX_HISTORY = 30;
export const MAX_CHAT = 100;

export function makeTitle(text: string, max = 60): string {
  const line = text.split("\n").find((l) => l.trim() !== "")?.trim() ?? "Untitled";
  return line.length > max ? `${line.slice(0, max).trimEnd()}…` : line;
}

export function timeAgo(timestamp: number, now = Date.now()): string {
  const minutes = Math.round((now - timestamp) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function downloadText(filename: string, text: string) {
  const safe = filename.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "result";
  const url = URL.createObjectURL(new Blob([text], { type: "text/markdown;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${safe}.md`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
