import type { ReactNode } from "react";

type Block =
  | { type: "h"; level: number; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "p"; lines: string[] }
  | { type: "gap" };

function parse(text: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    const last = blocks.at(-1);
    if (line.trim() === "") {
      blocks.push({ type: "gap" });
      continue;
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      blocks.push({ type: "h", level: (heading[1] ?? "#").length, text: heading[2] ?? "" });
      continue;
    }
    const bullet = /^\s*[-*•]\s+(.*)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    const item = bullet ?? numbered;
    if (item) {
      const type = bullet ? "ul" : "ol";
      if (last && "items" in last && last.type === type) last.items.push(item[1] ?? "");
      else blocks.push({ type, items: [item[1] ?? ""] });
      continue;
    }
    if (last && last.type === "p") last.lines.push(line);
    else blocks.push({ type: "p", lines: [line] });
  }
  return blocks;
}

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) => {
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="rounded bg-muted px-1 py-0.5 text-[0.9em]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

/** Lightweight renderer for the headings, lists and bold text the AI tools produce. */
export function Markdown({ text }: { text: string }) {
  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-foreground/90 wrap-break-word">
      {parse(text).map((block, i) => {
        if (block.type === "gap") return null;
        if (block.type === "h") {
          return block.level <= 2 ? (
            <h3 key={i} className="pt-2 text-base font-semibold text-foreground first:pt-0">
              {inline(block.text)}
            </h3>
          ) : (
            <h4 key={i} className="pt-1 text-sm font-semibold text-foreground">
              {inline(block.text)}
            </h4>
          );
        }
        if (block.type === "p") {
          return (
            <p key={i}>
              {block.lines.map((line, j) => (
                <span key={j}>
                  {j > 0 && <br />}
                  {inline(line)}
                </span>
              ))}
            </p>
          );
        }
        const List = block.type === "ul" ? "ul" : "ol";
        return (
          <List
            key={i}
            className={
              block.type === "ul"
                ? "list-disc space-y-1.5 pl-5 marker:text-primary"
                : "list-decimal space-y-1.5 pl-5 marker:font-medium marker:text-primary"
            }
          >
            {block.items.map((item, j) => (
              <li key={j}>{inline(item)}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
