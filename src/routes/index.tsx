import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CalendarCheck, FileText, MessagesSquare, Sparkles, Telescope } from "lucide-react";

import { ConnectionBanner, Disclaimer, useAI } from "@/components/ai-notices";
import { PageContainer } from "@/components/page";
import { CHAT_KEY, EMPTY_CHAT, EMPTY_HISTORY, HISTORY_KEY, timeAgo } from "@/lib/history";
import { NAV_ITEMS } from "@/lib/nav";
import { useStored } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content: "Your productivity overview: summarise meetings, research topics and chat with an AI workplace assistant.",
      },
      { property: "og:title", content: "AI Workplace Productivity Assistant" },
      {
        property: "og:description",
        content: "Summarise meetings, research topics and chat with an AI workplace assistant.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const WEEK = 7 * 24 * 60 * 60 * 1000;

function Dashboard() {
  const { hydrated } = useAI();
  const [history] = useStored(HISTORY_KEY, EMPTY_HISTORY);
  const [chat] = useStored(CHAT_KEY, EMPTY_CHAT);

  const hour = hydrated ? new Date().getHours() : -1;
  const greeting = hour < 0 ? "Welcome" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const meetings = history.filter((h) => h.tool === "meeting").length;
  const research = history.filter((h) => h.tool === "research").length;
  const questions = chat.filter((m) => m.role === "user").length;
  const now = hydrated ? Date.now() : 0;
  const thisWeek =
    history.filter((h) => now - h.createdAt < WEEK).length +
    chat.filter((m) => m.role === "user" && now - m.createdAt < WEEK).length;

  const stats = [
    { label: "Meeting summaries", value: meetings, icon: FileText, tone: "bg-secondary text-primary" },
    { label: "Research briefs", value: research, icon: Telescope, tone: "bg-brand-soft text-brand-strong" },
    { label: "Chat questions", value: questions, icon: MessagesSquare, tone: "bg-secondary text-primary" },
    { label: "AI tasks this week", value: thisWeek, icon: CalendarCheck, tone: "bg-brand-soft text-brand-strong" },
  ];

  const lastChat = chat.at(-1);
  const activity = [
    ...history.map((h) => ({
      key: h.id,
      title: h.title,
      label: h.tool === "meeting" ? "Meeting summary" : "Research brief",
      at: h.createdAt,
      icon: h.tool === "meeting" ? FileText : Telescope,
      to: h.tool === "meeting" ? ("/meeting-notes" as const) : ("/research" as const),
      item: h.id as string | null,
    })),
    ...(lastChat
      ? [
          {
            key: "chat",
            title: `Chat conversation · ${chat.length} messages`,
            label: "AI Chatbot",
            at: lastChat.createdAt,
            icon: MessagesSquare,
            to: "/chat" as const,
            item: null as string | null,
          },
        ]
      : []),
  ]
    .sort((a, b) => b.at - a.at)
    .slice(0, 6);

  const tools = NAV_ITEMS.filter((item) => item.to !== "/");

  return (
    <PageContainer>
      <section className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary to-primary/80 p-6 text-primary-foreground shadow-card sm:p-8">
        <div className="absolute -right-10 -top-16 size-56 rounded-full bg-brand/40 blur-3xl" aria-hidden />
        <div className="relative max-w-2xl">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary-foreground/85">
            <Sparkles className="size-4" />
            {greeting}
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-4xl">
            Get more done with your AI workplace assistant
          </h1>
          <p className="mt-3 text-sm text-primary-foreground/85 sm:text-base">
            Summarise meetings, research any topic and get help with writing, planning and problem-solving — all in one
            place.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to="/meeting-notes"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
            >
              Summarise a meeting
              <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/chat"
              className="inline-flex h-10 items-center rounded-lg border border-primary-foreground/40 px-4 text-sm font-semibold transition-colors hover:bg-primary-foreground/10"
            >
              Ask the assistant
            </Link>
          </div>
        </div>
      </section>

      <ConnectionBanner />

      <section aria-labelledby="overview">
        <h2 id="overview" className="mb-3 text-lg font-bold text-foreground">
          Productivity overview
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border bg-card p-4 shadow-card sm:p-5">
              <span className={`flex size-9 items-center justify-center rounded-xl ${stat.tone}`}>
                <stat.icon className="size-4.5" />
              </span>
              <p className="mt-3 text-2xl font-bold text-foreground sm:text-3xl">{stat.value}</p>
              <p className="text-xs text-muted-foreground sm:text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="lg:col-span-3" aria-labelledby="tools">
          <h2 id="tools" className="mb-3 text-lg font-bold text-foreground">
            Quick-access tools
          </h2>
          <div className="space-y-3">
            {tools.map((tool) => (
              <Link
                key={tool.to}
                to={tool.to}
                className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border bg-card p-4 shadow-card transition-colors hover:border-primary/50 sm:p-5"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                  <tool.icon className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-foreground">{tool.title}</span>
                  <span className="block text-sm text-muted-foreground">{tool.description}</span>
                </span>
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
              </Link>
            ))}
          </div>
        </section>

        <section className="lg:col-span-2" aria-labelledby="activity">
          <h2 id="activity" className="mb-3 text-lg font-bold text-foreground">
            Recent activity
          </h2>
          <div className="rounded-2xl border bg-card p-2 shadow-card">
            {activity.length === 0 ? (
              <p className="p-6 text-center text-sm text-muted-foreground">
                Nothing yet. Results you generate are saved in this browser and will appear here.
              </p>
            ) : (
              <ul>
                {activity.map((entry) => (
                  <li key={entry.key}>
                    <Link
                      to={entry.to}
                      {...(entry.item ? { search: { item: entry.item } } : {})}
                      className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl p-3 transition-colors hover:bg-accent"
                    >
                      <span className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand-strong">
                        <entry.icon className="size-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-foreground">{entry.title}</span>
                        <span className="block text-xs text-muted-foreground">
                          {entry.label} · {timeAgo(entry.at)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      <Disclaimer />
    </PageContainer>
  );
}
