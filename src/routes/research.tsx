import { createFileRoute } from "@tanstack/react-router";

import { GeneratorWorkspace, type WorkspaceMode } from "@/components/generator-workspace";
import { PageContainer, PageHeader } from "@/components/page";
import { buildResearchMessages } from "@/lib/ai/prompts";
import { AIError, fetchPageText } from "@/lib/ai/service";
import { makeTitle } from "@/lib/history";

export const Route = createFileRoute("/research")({
  validateSearch: (search): { item?: string } => {
    const item = search["item"];
    return typeof item === "string" ? { item } : {};
  },
  head: () => ({
    meta: [
      { title: "AI Research Assistant — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Research a topic, a block of text or a web page and get a summary, key insights, findings and recommendations.",
      },
      { property: "og:title", content: "AI Research Assistant" },
      {
        property: "og:description",
        content: "Research a topic, text or web page and get a summary, key insights, findings and recommendations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResearchPage,
});

const MODES: WorkspaceMode[] = [
  {
    id: "topic",
    label: "Topic",
    inputLabel: "What would you like to research?",
    placeholder: "e.g. Benefits and risks of a four-day work week",
    multiline: false,
    help: "Topic research uses the AI model's general knowledge. It does not browse the web, so check recent facts.",
    examples: [
      { label: "Four-day work week", value: "Benefits and risks of a four-day work week for a 50-person services company" },
      { label: "Reducing meeting overload", value: "Evidence-based ways to reduce meeting overload in hybrid teams" },
      { label: "Onboarding remote hires", value: "Best practices for onboarding remote employees in their first 90 days" },
    ],
  },
  {
    id: "text",
    label: "Text",
    inputLabel: "Paste the text to analyse",
    placeholder: "Paste an article, report or document excerpt.",
    multiline: true,
    examples: [
      {
        label: "Customer survey excerpt",
        value: `Customer satisfaction survey — Q2 results. 1,240 responses (response rate 31%). Overall satisfaction 7.8/10, down from 8.2 in Q1. Top praise: product reliability (mentioned by 46%) and helpful support staff (38%). Top complaints: slow first response from support (41%, average first reply 19 hours versus a 6-hour target), confusing invoices (22%) and missing mobile features (17%). Customers who waited more than 24 hours for a reply were three times more likely to say they would not renew. Enterprise accounts scored 8.6; small-business accounts scored 7.1.`,
      },
    ],
  },
  {
    id: "url",
    label: "Website URL",
    inputLabel: "Web page address",
    placeholder: "https://example.com/article",
    multiline: false,
    help: "The page is read directly by your browser. Many websites block this — if it fails, paste the text instead.",
    examples: [],
  },
];

function ResearchPage() {
  const { item } = Route.useSearch();
  return (
    <PageContainer>
      <PageHeader
        title="AI Research Assistant"
        description="Enter a topic, paste text or add a web page address to get a research summary, key insights, findings and recommendations."
      />
      <GeneratorWorkspace
        tool="research"
        modes={MODES}
        selectedId={item}
        actionLabel="Run research"
        loadingLabel="Researching…"
        resultTitle="Research brief"
        emptyHint="Your research summary, insights, findings and recommendations will appear here."
        prepare={async (input, modeId, signal) => {
          if (modeId === "url") {
            let url: URL;
            try {
              url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
            } catch {
              throw new AIError("input", "That doesn't look like a web address. Use a full link such as https://example.com/article.");
            }
            const text = await fetchPageText(url.href, signal);
            return {
              messages: buildResearchMessages({ kind: "url", url: url.href, text }),
              title: makeTitle(`${url.hostname}${url.pathname === "/" ? "" : url.pathname}`),
            };
          }
          if (modeId === "text") {
            if (input.length < 80) {
              throw new AIError("input", "Paste a longer piece of text so there is enough to analyse.");
            }
            return { messages: buildResearchMessages({ kind: "text", text: input }), title: makeTitle(input) };
          }
          if (input.length < 3) throw new AIError("input", "Enter a topic to research.");
          return { messages: buildResearchMessages({ kind: "topic", topic: input }), title: makeTitle(input) };
        }}
      />
    </PageContainer>
  );
}
