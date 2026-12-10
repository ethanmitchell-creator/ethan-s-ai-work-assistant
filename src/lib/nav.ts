import { FileText, LayoutDashboard, MessagesSquare, Telescope } from "lucide-react";

export const NAV_ITEMS = [
  {
    title: "Dashboard",
    to: "/",
    icon: LayoutDashboard,
    description: "Your productivity overview.",
  },
  {
    title: "Meeting Notes",
    to: "/meeting-notes",
    icon: FileText,
    description: "Turn long notes into summaries, decisions and action items.",
  },
  {
    title: "Research Assistant",
    to: "/research",
    icon: Telescope,
    description: "Get summaries, insights and recommendations on any topic or text.",
  },
  {
    title: "AI Chatbot",
    to: "/chat",
    icon: MessagesSquare,
    description: "Ask questions, draft writing, brainstorm and plan.",
  },
] as const;
