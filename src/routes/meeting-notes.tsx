import { createFileRoute } from "@tanstack/react-router";

import { GeneratorWorkspace, type WorkspaceMode } from "@/components/generator-workspace";
import { PageContainer, PageHeader } from "@/components/page";
import { buildMeetingMessages } from "@/lib/ai/prompts";
import { AIError } from "@/lib/ai/service";
import { makeTitle } from "@/lib/history";

export const Route = createFileRoute("/meeting-notes")({
  validateSearch: (search): { item?: string } => {
    const item = search["item"];
    return typeof item === "string" ? { item } : {};
  },
  head: () => ({
    meta: [
      { title: "Meeting Notes Summarizer — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Turn lengthy meeting notes into a summary, key decisions, action items, owners and deadlines.",
      },
      { property: "og:title", content: "Meeting Notes Summarizer" },
      {
        property: "og:description",
        content: "Turn lengthy meeting notes into a summary, key decisions, action items, owners and deadlines.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MeetingNotesPage,
});

const MODES: WorkspaceMode[] = [
  {
    id: "notes",
    label: "Notes",
    inputLabel: "Meeting notes or transcript",
    placeholder: "Paste your meeting notes here — rough bullet points, a transcript or minutes all work.",
    multiline: true,
    examples: [
      {
        label: "Product launch sync",
        value: `Product launch sync — attendees: Priya (PM), Marcus (Eng), Lena (Design), Tom (Marketing)

- Launch date discussed. Marcus says checkout bug still open, needs 4 more days. Agreed to move launch from the 12th to the 19th.
- Lena showed new onboarding screens. Everyone liked version B. Decision: go with version B, drop the tutorial video for now.
- Tom wants final screenshots for the press kit by next Wednesday. Lena will send them.
- Pricing page copy still not approved by legal. Priya to chase legal this week.
- Marcus to fix the checkout bug and run a full regression test before the 17th.
- Open question: do we do a soft launch to beta users first? Priya and Tom to decide by Friday.
- Tom to draft the launch email and share with the team by Monday.`,
      },
      {
        label: "Weekly team stand-up",
        value: `Weekly ops stand-up

Sara: finished the Q3 vendor review, two contracts up for renewal in November. Recommends not renewing with Brightline — too many late deliveries. Team agreed.
Dev: support backlog is at 140 tickets, up from 90. Needs one more person on the rota. Angela approved moving Jon to support for two weeks starting Monday.
Angela: budget forecast due to finance on the 30th. Needs headcount numbers from Sara and Dev by end of next week.
Jon: new expense tool rollout delayed, training sessions not booked yet. Jon to book sessions and send invites by Thursday.
Risk raised: if backlog keeps growing we may miss the response-time target this month.`,
      },
    ],
  },
];

function MeetingNotesPage() {
  const { item } = Route.useSearch();
  return (
    <PageContainer>
      <PageHeader
        title="Meeting Notes Summarizer"
        description="Paste lengthy notes and get a clear summary, key decisions, action items, responsibilities and deadlines."
      />
      <GeneratorWorkspace
        tool="meeting"
        modes={MODES}
        selectedId={item}
        actionLabel="Summarise notes"
        loadingLabel="Summarising your notes…"
        resultTitle="Summary"
        emptyHint="Your summary, decisions, action items and deadlines will appear here."
        prepare={async (input) => {
          if (input.length < 40) {
            throw new AIError("input", "Add a little more detail — paste at least a few lines of meeting notes.");
          }
          const today = new Date().toLocaleDateString("en-GB", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          });
          return { messages: buildMeetingMessages(input, today), title: makeTitle(input) };
        }}
      />
    </PageContainer>
  );
}
