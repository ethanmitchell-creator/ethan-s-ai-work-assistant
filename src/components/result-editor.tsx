import { useState } from "react";
import { Check, Copy, Download, Eye, Pencil } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Markdown } from "@/components/markdown";
import { copyText, downloadText } from "@/lib/history";
import { cn } from "@/lib/utils";

interface Props {
  value: string;
  onChange: (value: string) => void;
  filename: string;
}

/** Shows an AI result with preview/edit modes plus copy and download. */
export function ResultEditor({ value, onChange, filename }: Props) {
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (await copyText(value)) {
      setCopied(true);
      toast.success("Copied to clipboard");
      window.setTimeout(() => setCopied(false), 1500);
    } else {
      toast.error("Couldn't copy. Select the text and copy it manually.");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg bg-muted p-1" role="group" aria-label="Result view">
          {[
            { on: false, label: "Preview", icon: Eye },
            { on: true, label: "Edit", icon: Pencil },
          ].map((tab) => (
            <button
              key={tab.label}
              type="button"
              aria-pressed={editing === tab.on}
              onClick={() => setEditing(tab.on)}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
                editing === tab.on
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <tab.icon className="size-3.5" />
              {tab.label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={copy}>
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            Copy
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => downloadText(filename, value)}>
            <Download className="size-4" />
            Download
          </Button>
        </div>
      </div>
      {editing ? (
        <Textarea
          aria-label="Edit result"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-96 resize-y rounded-xl bg-card font-mono text-base leading-relaxed md:text-sm"
        />
      ) : (
        <div className="rounded-xl border bg-background/60 p-4">
          <Markdown text={value} />
        </div>
      )}
      <p className="text-xs text-muted-foreground">Edits are saved automatically in this browser.</p>
    </div>
  );
}
