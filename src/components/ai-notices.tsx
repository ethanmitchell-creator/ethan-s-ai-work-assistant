import { Link } from "@tanstack/react-router";
import { AlertTriangle, CircleAlert, PlugZap, ShieldAlert } from "lucide-react";

import { cn } from "@/lib/utils";
import { DEFAULT_SETTINGS, SETTINGS_KEY, isConfigured } from "@/lib/ai/service";
import { useHydrated, useStored } from "@/lib/store";

export function useAI() {
  const [settings, updateSettings] = useStored(SETTINGS_KEY, DEFAULT_SETTINGS);
  const hydrated = useHydrated();
  return { settings, updateSettings, hydrated, ready: hydrated && isConfigured(settings) };
}

/** Shown wherever AI is used while no API connection is set up. */
export function ConnectionBanner() {
  const { hydrated, ready } = useAI();
  if (!hydrated || ready) return null;
  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-2xl border border-brand/40 bg-brand-soft p-4 sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <PlugZap className="mt-0.5 size-5 shrink-0 text-brand-strong" />
        <div className="min-w-0 text-sm">
          <p className="font-semibold text-foreground">AI is not connected yet</p>
          <p className="text-muted-foreground">
            Live AI generation requires an API connection. Nothing here is simulated — add your own API key to get
            real results.
          </p>
        </div>
      </div>
      <Link
        to="/settings"
        className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
      >
        Connect AI
      </Link>
    </div>
  );
}

export function ErrorNotice({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" />
      <p className="min-w-0 wrap-break-word">{message}</p>
    </div>
  );
}

export function Disclaimer({ className, compact = false }: { className?: string; compact?: boolean }) {
  if (compact) {
    return (
      <p className={cn("flex items-start gap-1.5 text-xs text-muted-foreground", className)}>
        <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-brand-strong" />
        AI outputs may contain inaccuracies. Review before professional use.
      </p>
    );
  }
  return (
    <div className={cn("flex items-start gap-3 rounded-2xl border bg-card p-4 text-sm shadow-card", className)}>
      <ShieldAlert className="mt-0.5 size-5 shrink-0 text-brand-strong" />
      <p className="text-muted-foreground">
        <span className="font-semibold text-foreground">Responsible AI: </span>
        AI-generated outputs may contain inaccuracies, omissions or outdated information. Always review and verify
        results before using them in professional work, and avoid sharing confidential information you are not allowed
        to send to an external AI service.
      </p>
    </div>
  );
}
