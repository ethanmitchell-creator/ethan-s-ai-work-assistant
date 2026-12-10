// Reusable AI service layer. Talks to any OpenAI-compatible chat API using the
// connection details the user saved in this browser. No keys live in the code.

export type ProviderId = "openai" | "gemini" | "groq" | "openrouter" | "custom";

export interface ProviderPreset {
  id: ProviderId;
  label: string;
  baseUrl: string;
  model: string;
  hint: string;
}

export const PROVIDERS: readonly ProviderPreset[] = [
  {
    id: "openai",
    label: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o-mini",
    hint: "Create a key in your OpenAI account under API keys.",
  },
  {
    id: "gemini",
    label: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai",
    model: "gemini-2.0-flash",
    hint: "Create a key in Google AI Studio.",
  },
  {
    id: "groq",
    label: "Groq",
    baseUrl: "https://api.groq.com/openai/v1",
    model: "llama-3.3-70b-versatile",
    hint: "Create a key in the Groq console.",
  },
  {
    id: "openrouter",
    label: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    model: "openai/gpt-4o-mini",
    hint: "Create a key in your OpenRouter account.",
  },
  {
    id: "custom",
    label: "Custom",
    baseUrl: "",
    model: "",
    hint: "Any service that follows the OpenAI chat format, including one running on your own computer.",
  },
];

export interface AISettings {
  provider: ProviderId;
  apiKey: string;
  baseUrl: string;
  model: string;
}

export const SETTINGS_KEY = "awpa:settings";

export const DEFAULT_SETTINGS: AISettings = {
  provider: "openai",
  apiKey: "",
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4o-mini",
};

export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export type AIErrorKind =
  | "not-configured"
  | "input"
  | "auth"
  | "rate-limit"
  | "model"
  | "network"
  | "page"
  | "empty"
  | "provider"
  | "aborted";

export class AIError extends Error {
  kind: AIErrorKind;
  constructor(kind: AIErrorKind, message: string) {
    super(message);
    this.name = "AIError";
    this.kind = kind;
  }
}

export const NOT_CONFIGURED_MESSAGE =
  "Live AI generation requires an API connection. Add your API key in Settings to generate real results.";

export function isConfigured(settings: AISettings): boolean {
  const hasEndpoint = settings.baseUrl.trim() !== "" && settings.model.trim() !== "";
  // A custom endpoint (for example one on your own computer) may not need a key.
  return hasEndpoint && (settings.provider === "custom" || settings.apiKey.trim() !== "");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readErrorMessage(body: unknown): string | null {
  const root: unknown = Array.isArray(body) ? body[0] : body;
  if (!isRecord(root)) return null;
  const err = root["error"];
  if (typeof err === "string") return err;
  if (isRecord(err) && typeof err["message"] === "string") return err["message"];
  return null;
}

function readContent(body: unknown): string {
  if (!isRecord(body)) return "";
  const choices = body["choices"];
  if (!Array.isArray(choices)) return "";
  const first: unknown = choices[0];
  if (!isRecord(first) || !isRecord(first["message"])) return "";
  const content = first["message"]["content"];
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part: unknown) => (isRecord(part) && typeof part["text"] === "string" ? part["text"] : ""))
      .join("");
  }
  return "";
}

/** Sends messages to the configured AI provider and returns the reply text. */
export async function generate(
  settings: AISettings,
  messages: AIMessage[],
  options: { signal?: AbortSignal } = {},
): Promise<string> {
  if (!isConfigured(settings)) throw new AIError("not-configured", NOT_CONFIGURED_MESSAGE);

  const url = `${settings.baseUrl.trim().replace(/\/+$/, "")}/chat/completions`;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const key = settings.apiKey.trim();
  if (key !== "") headers["Authorization"] = `Bearer ${key}`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({ model: settings.model.trim(), messages }),
      ...(options.signal ? { signal: options.signal } : {}),
    });
  } catch (error) {
    if (options.signal?.aborted) throw new AIError("aborted", "Generation was stopped.");
    console.error(error);
    throw new AIError(
      "network",
      "Couldn't reach the AI service. Check your internet connection and the service address in Settings.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (!response.ok) {
    const detail = readErrorMessage(body);
    const suffix = detail ? ` The service said: "${detail}"` : "";
    if (response.status === 401 || response.status === 403) {
      throw new AIError("auth", `Your API key was rejected. Check it in Settings.${suffix}`);
    }
    if (response.status === 429) {
      throw new AIError(
        "rate-limit",
        `The AI service is limiting requests or your account is out of quota. Wait a moment and try again.${suffix}`,
      );
    }
    if (response.status === 404) {
      throw new AIError(
        "model",
        `The model "${settings.model}" or the service address wasn't found. Check both in Settings.${suffix}`,
      );
    }
    throw new AIError("provider", `The AI service returned an error (${response.status}).${suffix}`);
  }

  const text = readContent(body).trim();
  if (text === "") {
    throw new AIError("empty", "The AI service replied without any text. Please try again.");
  }
  return text;
}

/** Reads the visible text of a web page. Many sites block this from a browser. */
export async function fetchPageText(url: string, signal?: AbortSignal): Promise<string> {
  const blocked = new AIError(
    "page",
    "This page can't be read from your browser (most websites block it). Switch to “Text” and paste the page's content instead.",
  );
  let html: string;
  try {
    const response = await fetch(url, signal ? { signal } : {});
    if (!response.ok) throw blocked;
    html = await response.text();
  } catch {
    if (signal?.aborted) throw new AIError("aborted", "Generation was stopped.");
    throw blocked;
  }
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll("script,style,noscript,nav,footer,header,aside,form,svg").forEach((el) => el.remove());
  const text = (doc.body?.textContent ?? "").replace(/\s+/g, " ").trim();
  if (text.length < 200) throw blocked;
  return text.slice(0, 15000);
}
