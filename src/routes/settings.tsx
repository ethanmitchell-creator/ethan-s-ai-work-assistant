import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Eye, EyeOff, Loader2, PlugZap, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Disclaimer, ErrorNotice, useAI } from "@/components/ai-notices";
import { PageContainer, PageHeader } from "@/components/page";
import { AIError, DEFAULT_SETTINGS, PROVIDERS, generate, isConfigured, type AISettings } from "@/lib/ai/service";
import { CHAT_KEY, HISTORY_KEY } from "@/lib/history";
import { writeStored } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — AI Workplace Productivity Assistant" },
      { name: "description", content: "Connect your own AI API key and manage data saved in this browser." },
      { property: "og:title", content: "Settings — AI Workplace Productivity Assistant" },
      { property: "og:description", content: "Connect your own AI API key and manage data saved in this browser." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

type TestState = { status: "idle" | "testing" } | { status: "ok" | "error"; message: string };

function SettingsPage() {
  const { settings, updateSettings, hydrated, ready } = useAI();
  const [form, setForm] = useState<AISettings>(DEFAULT_SETTINGS);
  const [showKey, setShowKey] = useState(false);
  const [test, setTest] = useState<TestState>({ status: "idle" });

  useEffect(() => {
    if (hydrated) setForm(settings);
  }, [hydrated, settings]);

  const preset = PROVIDERS.find((p) => p.id === form.provider);
  const dirty = JSON.stringify(form) !== JSON.stringify(settings);
  const set = (patch: Partial<AISettings>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setTest({ status: "idle" });
  };

  const runTest = async () => {
    setTest({ status: "testing" });
    try {
      await generate(form, [{ role: "user", content: "Reply with the single word: ready" }]);
      setTest({ status: "ok", message: "Connection works. The AI service replied successfully." });
    } catch (err) {
      setTest({
        status: "error",
        message: err instanceof AIError ? err.message : "The connection test failed. Please try again.",
      });
    }
  };

  return (
    <PageContainer>
      <PageHeader
        title="Settings"
        description="Connect an AI service with your own API key. This app has no server: requests go straight from your browser to the service you choose."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <form
          className="space-y-5 rounded-2xl border bg-card p-4 shadow-card sm:p-6 lg:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            updateSettings(() => ({
              ...form,
              apiKey: form.apiKey.trim(),
              baseUrl: form.baseUrl.trim(),
              model: form.model.trim(),
            }));
            toast.success("Settings saved");
          }}
        >
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <PlugZap className="size-4 text-primary" />
              AI connection
            </h2>
            {hydrated && (
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-semibold",
                  ready ? "bg-secondary text-secondary-foreground" : "bg-brand-soft text-brand-strong",
                )}
              >
                {ready ? "Connected" : "Not connected"}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <Label>AI service</Label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="AI service">
              {PROVIDERS.map((provider) => (
                <button
                  key={provider.id}
                  type="button"
                  aria-pressed={form.provider === provider.id}
                  onClick={() => set({ provider: provider.id, baseUrl: provider.baseUrl, model: provider.model })}
                  className={cn(
                    "h-9 rounded-lg border px-3 text-sm font-medium transition-colors",
                    form.provider === provider.id
                      ? "border-primary bg-secondary text-secondary-foreground"
                      : "bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground",
                  )}
                >
                  {provider.label}
                </button>
              ))}
            </div>
            {preset && <p className="text-xs text-muted-foreground">{preset.hint}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="api-key">API key</Label>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
              <Input
                id="api-key"
                type={showKey ? "text" : "password"}
                autoComplete="off"
                spellCheck={false}
                value={form.apiKey}
                onChange={(e) => set({ apiKey: e.target.value })}
                placeholder="Paste your API key"
                className="h-10 rounded-lg text-base md:text-sm"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="size-10"
                aria-label={showKey ? "Hide API key" : "Show API key"}
                onClick={() => setShowKey((v) => !v)}
              >
                {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Your key is stored only in this browser and is sent only to the AI service below. Don't use this on a
              shared computer.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="base-url">Service address</Label>
              <Input
                id="base-url"
                value={form.baseUrl}
                onChange={(e) => set({ baseUrl: e.target.value })}
                placeholder="https://api.example.com/v1"
                className="h-10 rounded-lg text-base md:text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="model">Model</Label>
              <Input
                id="model"
                value={form.model}
                onChange={(e) => set({ model: e.target.value })}
                placeholder="Model name"
                className="h-10 rounded-lg text-base md:text-sm"
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Model names change over time. If the suggested one isn't available on your account, type the name of a model
            you have access to.
          </p>

          {test.status === "ok" && (
            <p className="flex items-start gap-2 rounded-xl border border-primary/30 bg-secondary p-3 text-sm text-secondary-foreground" role="status">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
              {test.message}
            </p>
          )}
          {test.status === "error" && <ErrorNotice message={test.message} />}

          <div className="flex flex-wrap gap-2">
            <Button type="submit" className="h-10 rounded-lg px-5" disabled={!dirty}>
              Save settings
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-lg"
              disabled={!isConfigured(form) || test.status === "testing"}
              onClick={() => void runTest()}
            >
              {test.status === "testing" && <Loader2 className="size-4 animate-spin" />}
              Test connection
            </Button>
            {settings.apiKey !== "" && (
              <Button
                type="button"
                variant="ghost"
                className="h-10 rounded-lg text-destructive hover:text-destructive"
                onClick={() => {
                  updateSettings((prev) => ({ ...prev, apiKey: "" }));
                  setTest({ status: "idle" });
                  toast.success("API key removed from this browser");
                }}
              >
                Remove key
              </Button>
            )}
          </div>
        </form>

        <div className="space-y-6">
          <section className="space-y-3 rounded-2xl border bg-card p-4 shadow-card sm:p-6">
            <h2 className="text-base font-semibold text-foreground">How it works</h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground marker:font-semibold marker:text-primary">
              <li>Choose an AI service and create an API key in your account with them.</li>
              <li>Paste the key here, save, and press “Test connection”.</li>
              <li>Use the tools — every result comes live from that service.</li>
            </ol>
            <p className="text-xs text-muted-foreground">
              Usage is billed by the service you connect, under their terms. Some services offer a free allowance.
            </p>
          </section>

          <section className="space-y-3 rounded-2xl border bg-card p-4 shadow-card sm:p-6">
            <h2 className="text-base font-semibold text-foreground">Saved data</h2>
            <p className="text-sm text-muted-foreground">
              Summaries, research briefs and your chat are saved only in this browser.
            </p>
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-lg"
              onClick={() => {
                writeStored(HISTORY_KEY, []);
                writeStored(CHAT_KEY, []);
                toast.success("Saved results and chat cleared");
              }}
            >
              <Trash2 className="size-4" />
              Clear saved results
            </Button>
          </section>
        </div>
      </div>

      <Disclaimer />
    </PageContainer>
  );
}
