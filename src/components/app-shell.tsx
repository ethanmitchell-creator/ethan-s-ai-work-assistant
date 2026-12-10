import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Settings, Sparkles } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { useAI } from "@/components/ai-notices";
import { NAV_ITEMS } from "@/lib/nav";
import { cn } from "@/lib/utils";

function AppSidebar({ pathname }: { pathname: string }) {
  const { setOpenMobile } = useSidebar();
  const close = () => setOpenMobile(false);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link to="/" onClick={close} className="flex items-center gap-2.5 rounded-lg p-1.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
            <Sparkles className="size-4" />
          </span>
          <span className="min-w-0 leading-tight group-data-[collapsible=icon]:hidden">
            <span className="block truncate text-sm font-bold text-sidebar-foreground">AI Workplace</span>
            <span className="block truncate text-xs text-muted-foreground">Productivity Assistant</span>
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => (
                <SidebarMenuItem key={item.to}>
                  <SidebarMenuButton asChild isActive={pathname === item.to} tooltip={item.title}>
                    <Link to={item.to} onClick={close}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === "/settings"} tooltip="Settings">
              <Link to="/settings" onClick={close}>
                <Settings />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

function ConnectionPill() {
  const { hydrated, ready, settings } = useAI();
  if (!hydrated) return null;
  return (
    <Link
      to="/settings"
      className={cn(
        "ml-auto inline-flex h-8 max-w-[55%] shrink-0 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition-colors",
        ready
          ? "border-primary/30 bg-secondary text-secondary-foreground hover:bg-accent"
          : "border-brand/40 bg-brand-soft text-brand-strong hover:bg-brand-soft/70",
      )}
    >
      <span className={cn("size-2 shrink-0 rounded-full", ready ? "bg-primary" : "bg-brand")} />
      <span className="truncate">{ready ? `AI connected · ${settings.model}` : "AI not connected"}</span>
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const title =
    NAV_ITEMS.find((item) => item.to === pathname)?.title ?? (pathname === "/settings" ? "Settings" : "");

  return (
    <SidebarProvider>
      <div className="flex min-h-svh w-full">
        <AppSidebar pathname={pathname} />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b bg-background/85 px-3 backdrop-blur-sm sm:px-5">
            <SidebarTrigger />
            <span className="min-w-0 truncate text-sm font-semibold text-foreground">{title}</span>
            <ConnectionPill />
          </header>
          <main className="flex min-w-0 flex-1 flex-col">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
