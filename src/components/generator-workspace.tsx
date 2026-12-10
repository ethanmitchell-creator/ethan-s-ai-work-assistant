import { useEffect, useRef, useState } from "react";
import { History, Lightbulb, Loader2, Sparkles, Square, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ConnectionBanner, Disclaimer, ErrorNotice, useAI } from "@/components/ai-notices";
import { ResultEditor } from "@/components/result-editor";
import { AIError, generate, type AIMessage } from "@/lib/ai/service";
import {
  EMPTY_HISTORY,
  HISTORY_KEY,
  MAX_HISTORY,
  timeAgo,
  type GeneratorTool,
  type HistoryItem,
} from "@/lib/history";
import { readStored, useStored } from "@/lib/store";
import { cn } from "@/lib/utils";

export interface WorkspaceMode {
  id: string;
  label: string;
  inputLabel: string;
  placeholder: string;
  multiline: boolean;
  help?: string;
  examples: { label: string; value: string }[];
}

interface Props {
  tool: GeneratorTool;
  modes: WorkspaceMode[];
  actionLabel: string;
  loadingLabel: string;
  resultTitle: string;
  emptyHint: string;
  selectedId: string | undefined;
  prepare: (input: string, modeId: string, signal: AbortSignal) => Promise<{ messages: AIMessage[]; title: string }>;
}

export function GeneratorWorkspace(props: Props) {
  const { tool, modes, selectedId, prepare } = props;
  const { settings, hydrated, ready } = useAI();
  const [history, updateHistory] = useStored(HISTORY_KEY, EMPTY_HISTORY);
  const [modeId, setModeId] = useState(modes[0]?.id ?? "");
  const [input, setInput] = useState("");
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const open = (item: HistoryItem) => {
    setCurrentId(item.id);
    setInput(item.input);
    setModeId(item.mode);
    setError(null);
  };

  // Open a saved result when arriving from the dashboard's recent activity.
  useEffect(() => {
    if (!selectedId) return;
    const item = readStored(HISTORY_KEY, EMPTY_HISTORY).find((h) => h.id === selectedId && h.tool === tool);
    if (item) {
      setCurrentId(item.id);
      setInput(item.input);
      setModeId(item.mode);
    }
  }, [selectedId, tool]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const mode = modes.find((m) => m.id === modeId) ?? modes[0];
  if (!mode) return null;

  const items = history.filter((h) => h.tool === tool);
  const current = items.find((h) => h.id === currentId) ?? null;

  const run = async () => {
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    try {
      const text = input.trim();
      const { messages, title } = await prepare(text, mode.id, controller.signal);
      const output = await generate(settings, messages, { signal: controller.signal });
      const item: HistoryItem = {
        id: crypto.randomUUID(),
        tool,
        mode: mode.id,
        title,
        input: text,
        output,
        createdAt: Date.now(),
      };
      updateHistory((prev) => [item, ...prev].slice(0, MAX_HISTORY));
      setCurrentId(item.id);
    } catch (err) {
      if (err instanceof AIError) {
        if (err.kind !== "aborted") setError(err.message);
      } else {
        console.error(err);
        setError("Something went wrong while generating. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const fieldId = `${tool}-input`;

  return (
    <div className="space-y-6">
      <ConnectionBanner />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="min-w-0 space-y-4 rounded-2xl border bg-card p-4 shadow-card sm:p-6">
          {modes.length > 1 && (
            <div className="inline-flex max-w-full rounded-lg bg-muted p-1" role="group" aria-label="Input type">
              {modes.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={m.id === mode.id}
                  onClick={() => {
                    setModeId(m.id);
                    setError(null);
                  }}
                  className={cn(
                    "h-8 rounded-md px-3 text-sm font-medium transition-colors",
                    m.id === mode.id ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor={fieldId} className="text-sm font-semibold text-foreground">
              {mode.inputLabel}
            </label>
            {mode.multiline ? (
              <Textarea
                id={fieldId}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={mode.placeholder}
                className="min-h-56 resize-y rounded-xl text-base md:text-sm"
              />
            ) : (
              <Input
                id={fieldId}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && ready && !loading && input.trim() !== "") void run();
                }}
                placeholder={mode.placeholder}
                className="h-11 rounded-xl text-base md:text-sm"
              />
            )}
            {mode.help && <p className="text-xs text-muted-foreground">{mode.help}</p>}
          </div>

          {mode.examples.length > 0 && (
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <Lightbulb className="size-3.5 text-brand-strong" />
                Try an example
              </p>
              <div className="flex flex-wrap gap-2">
                {mode.examples.map((example) => (
                  <button
                    key={example.label}
                    type="button"
                    onClick={() => {
                      setInput(example.value);
                      setError(null);
                    }}
                    className="rounded-full border bg-secondary px-3 py-1.5 text-left text-xs font-medium text-secondary-foreground transition-colors hover:border-primary/50 hover:bg-accent"
                  >
                    {example.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && <ErrorNotice message={error} />}

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              onClick={() => void run()}
              disabled={!ready || loading || input.trim() === ""}
              className="h-10 rounded-lg px-5"
            >
              {loading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              {loading ? props.loadingLabel : props.actionLabel}
            </Button>
            {loading && (
              <Button type="button" variant="outline" className="h-10 rounded-lg" onClick={() => abortRef.current?.abort()}>
                <Square className="size-3.5" />
                Stop
              </Button>
            )}
            {!loading && input !== "" && (
              <Button
                type="button"
                variant="ghost"
                className="h-10 rounded-lg"
                onClick={() => {
                  setInput("");
                  setCurrentId(null);
                  setError(null);
                }}
              >
                Clear
              </Button>
            )}
          </div>
          {hydrated && !ready && (
            <p className="text-xs text-muted-foreground">
              Generating is turned off until an API connection is added in Settings.
            </p>
          )}
        </section>

        <section className="min-w-0 space-y-4 rounded-2xl border bg-card p-4 shadow-card sm:p-6" aria-live="polite">
          <h2 className="text-base font-semibold text-foreground">{props.resultTitle}</h2>
          {loading ? (
            <div className="space-y-3" role="status" aria-label={props.loadingLabel}>
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-primary" />
                {props.loadingLabel}
              </p>
              {["w-2/5", "w-full", "w-11/12", "w-4/5", "w-1/3", "w-full", "w-3/4"].map((w, i) => (
                <div key={i} className={cn("h-3.5 animate-pulse rounded-full bg-muted", w)} />
              ))}
            </div>
          ) : current ? (
            <>
              <ResultEditor
                key={current.id}
                value={current.output}
                filename={current.title}
                onChange={(value) =>
                  updateHistory((prev) => prev.map((h) => (h.id === current.id ? { ...h, output: value } : h)))
                }
              />
              <Disclaimer compact />
            </>
          ) : (
            <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center">
              <span className="mb-3 flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
                <Sparkles className="size-5" />
              </span>
              <p className="max-w-xs text-sm text-muted-foreground">{props.emptyHint}</p>
            </div>
          )}
        </section>
      </div>

      {items.length > 0 && (
        <section className="rounded-2xl border bg-card p-4 shadow-card sm:p-6">
          <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-foreground">
            <History className="size-4 text-primary" />
            Recent results
          </h2>
          <ul className="divide-y">
            {items.map((item) => (
              <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 py-2">
                <button
                  type="button"
                  onClick={() => open(item)}
                  className={cn(
                    "min-w-0 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-accent",
                    item.id === currentId && "bg-secondary",
                  )}
                >
                  <span className="block truncate text-sm font-medium text-foreground">{item.title}</span>
                  <span className="block text-xs text-muted-foreground">{timeAgo(item.createdAt)}</span>
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${item.title}`}
                  onClick={() => {
                    updateHistory((prev) => prev.filter((h) => h.id !== item.id));
                    if (item.id === currentId) setCurrentId(null);
                  }}
                >
                  <Trash2 className="size-4 text-muted-foreground" />
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Disclaimer />
    </div>
  );
}
