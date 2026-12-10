import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bot, Check, Copy, Download, Loader2, Pencil, SendHorizontal, Square, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ConnectionBanner, Disclaimer, ErrorNotice, useAI } from "@/components/ai-notices";
import { Markdown } from "@/components/markdown";
import { CHAT_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { AIError, generate } from "@/lib/ai/service";
import { CHAT_KEY, EMPTY_CHAT, MAX_CHAT, copyText, downloadText, type ChatMessage } from "@/lib/history";
import { useStored } from "@/lib/store";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Chatbot — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Chat with an AI workplace assistant for writing, brainstorming, planning and problem-solving.",
      },
      { property: "og:title", content: "AI Chatbot" },
      {
        property: "og:description",
        content: "Chat with an AI workplace assistant for writing, brainstorming, planning and problem-solving.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ChatPage,
});

const EXAMPLES = [
  "Draft a polite email asking a colleague for an overdue report",
  "Help me plan my week: I have 3 deadlines and 9 meetings",
  "Brainstorm 5 ideas to make our team stand-ups shorter",
  "How do I give constructive feedback to a defensive teammate?",
];

const CONTEXT_MESSAGES = 20;

function ChatPage() {
  const { settings, ready } = useAI();
  const [messages, updateMessages] = useStored(CHAT_KEY, EMPTY_CHAT);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, loading]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = async (text: string) => {
    const content = text.trim();
    if (content === "" || loading || !ready) return;
    const userMessage: ChatMessage = { id: crypto.randomUUID(), role: "user", content, createdAt: Date.now() };
    const conversation = [...messages, userMessage];
    updateMessages(() => conversation.slice(-MAX_CHAT));
    setInput("");
    setError(null);
    setLoading(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const reply = await generate(
        settings,
        [
          { role: "system", content: CHAT_SYSTEM_PROMPT },
          ...conversation.slice(-CONTEXT_MESSAGES).map((m) => ({ role: m.role, content: m.content })),
        ],
        { signal: controller.signal },
      );
      updateMessages((prev) =>
        [...prev, { id: crypto.randomUUID(), role: "assistant" as const, content: reply, createdAt: Date.now() }].slice(
          -MAX_CHAT,
        ),
      );
    } catch (err) {
      if (err instanceof AIError) {
        if (err.kind !== "aborted") setError(err.message);
      } else {
        console.error(err);
        setError("Something went wrong while getting a reply. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const copy = async (text: string) => {
    if (await copyText(text)) toast.success("Copied to clipboard");
    else toast.error("Couldn't copy. Select the text and copy it manually.");
  };

  const download = () => {
    const text = messages.map((m) => `## ${m.role === "user" ? "You" : "Assistant"}\n\n${m.content}`).join("\n\n");
    downloadText("chat-conversation", text);
  };

  return (
    <div className="mx-auto flex h-[calc(100svh-3.5rem)] w-full max-w-4xl flex-col px-3 pb-3 pt-4 sm:px-6">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 pb-3">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold tracking-tight text-foreground sm:text-2xl">AI Chatbot</h1>
          <p className="truncate text-sm text-muted-foreground">Writing, brainstorming, planning and problem-solving.</p>
        </div>
        {messages.length > 0 && (
          <div className="flex gap-1.5">
            <Button type="button" variant="outline" size="icon" aria-label="Download conversation" onClick={download}>
              <Download className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Clear conversation"
              disabled={loading}
              onClick={() => {
                updateMessages(() => []);
                setError(null);
                setEditingId(null);
              }}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto rounded-2xl border bg-card p-3 shadow-card sm:p-5">
        <ConnectionBanner />
        {messages.length === 0 && (
          <div className="flex flex-col items-center px-2 py-6 text-center">
            <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
              <Bot className="size-6" />
            </span>
            <h2 className="text-base font-semibold text-foreground">How can I help with your work today?</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">Pick an example or type your own question below.</p>
            <div className="mt-4 grid w-full max-w-xl gap-2 sm:grid-cols-2">
              {EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => (ready ? void send(example) : setInput(example))}
                  className="rounded-xl border bg-secondary p-3 text-left text-sm font-medium text-secondary-foreground transition-colors hover:border-primary/50 hover:bg-accent"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) =>
          message.role === "user" ? (
            <div key={message.id} className="flex justify-end">
              <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground wrap-break-word">
                {message.content}
              </p>
            </div>
          ) : (
            <div key={message.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-full bg-brand-soft text-brand-strong">
                <Bot className="size-4" />
              </span>
              <div className="min-w-0">
                {editingId === message.id ? (
                  <div className="space-y-2">
                    <Textarea
                      aria-label="Edit reply"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      className="min-h-40 rounded-xl text-base md:text-sm"
                    />
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          updateMessages((prev) => prev.map((m) => (m.id === message.id ? { ...m, content: draft } : m)));
                          setEditingId(null);
                        }}
                      >
                        <Check className="size-4" />
                        Save
                      </Button>
                      <Button type="button" size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="rounded-2xl rounded-tl-md bg-muted px-4 py-3">
                      <Markdown text={message.content} />
                    </div>
                    <div className="mt-1 flex gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-muted-foreground"
                        onClick={() => void copy(message.content)}
                      >
                        <Copy className="size-3.5" />
                        Copy
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-muted-foreground"
                        onClick={() => {
                          setDraft(message.content);
                          setEditingId(message.id);
                        }}
                      >
                        <Pencil className="size-3.5" />
                        Edit
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ),
        )}

        {loading && (
          <div className="flex items-center gap-2.5 text-sm text-muted-foreground" role="status">
            <span className="flex size-8 items-center justify-center rounded-full bg-brand-soft text-brand-strong">
              <Loader2 className="size-4 animate-spin" />
            </span>
            Thinking…
          </div>
        )}
        {error && <ErrorNotice message={error} />}
        <div ref={endRef} />
      </div>

      <form
        className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
      >
        <Textarea
          aria-label="Message"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send(input);
            }
          }}
          rows={1}
          placeholder={ready ? "Ask anything about your work…" : "Connect AI in Settings to start chatting"}
          className="max-h-40 min-h-11 resize-none rounded-xl bg-card text-base md:text-sm"
        />
        {loading ? (
          <Button type="button" variant="outline" className="h-11 rounded-xl" onClick={() => abortRef.current?.abort()}>
            <Square className="size-3.5" />
            Stop
          </Button>
        ) : (
          <Button type="submit" className="h-11 rounded-xl" disabled={!ready || input.trim() === ""} aria-label="Send">
            <SendHorizontal className="size-4" />
          </Button>
        )}
      </form>
      <Disclaimer compact className="mt-2" />
    </div>
  );
}
