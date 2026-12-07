import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bell, ChevronsLeft, KeyRound, LogOut, Menu, Plus, Search, UserCog } from "lucide-react";
import { Logo } from "@/components/site/SiteNav";
import {
  CHAIN_STEPS,
  UPSTREAM_STEPS,
  HYGIENE_STEPS,
  REFERENCE_STEPS,
  RECORD_STEPS,
  ANNEXE_STEPS,
  PUBLIC_LINKS,
  DashboardIcon,
  ROLES,
  stepBadge,
  stepVisible,
  type StepSpec,
} from "@/lib/traceability";
import { RoleProvider, useRole } from "@/lib/role";
import { useAuditData, worstStatus, type AuditStatus } from "@/lib/audit";
import { Toaster } from "@/components/ui/sonner";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

export const Route = createFileRoute("/workspace")({
  head: () => ({
    meta: [
      { title: "Workspace — Veritrace" },
      {
        name: "description",
        content:
          "Pilot your organic olive oil supply-chain traceability: mill, transport, packing, export and lab records.",
      },
      { property: "og:title", content: "Workspace — Veritrace" },
      { property: "og:description", content: "The control tower for your BIO traceability." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: WorkspaceLayout,
});

const STATUS_DOT: Record<AuditStatus, string> = {
  Conforme: "bg-emerald-400/80",
  Pending: "bg-amber-400",
  Hold: "bg-red-400",
};

function NavGroup({
  label,
  steps,
  collapsed,
  onNavigate,
  statusBySlug,
}: {
  label: string;
  steps: StepSpec[];
  collapsed?: boolean | undefined;
  onNavigate?: (() => void) | undefined;
  statusBySlug?: Map<string, AuditStatus> | undefined;
}) {
  const { role } = useRole();
  const path = useRouterState({ select: (r) => r.location.pathname });
  const visible = steps.filter((s) => stepVisible(s, role));
  if (visible.length === 0) return null;
  const item = (active: boolean) =>
    `group flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[12.5px] transition ${
      active
        ? "bg-olive-800 font-medium text-white shadow-[inset_2.5px_0_0_#CFAF65]"
        : "text-[#C8D6CE] hover:bg-olive-800/70 hover:text-white"
    }`;
  return (
    <div>
      {!collapsed && (
        <p className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-400/80">
          {label}
        </p>
      )}
      <div className="space-y-0.5">
        {visible.map((s) => {
          const st = statusBySlug?.get(s.slug);
          return (
            <Link
              key={s.slug}
              to="/workspace/$section"
              params={{ section: s.slug }}
              onClick={onNavigate}
              className={item(path === `/workspace/${s.slug}`)}
              title={`${s.step} — ${s.title}`}
            >
              {!collapsed && (
                <span
                  className={`w-6 h-5 shrink-0 rounded border font-mono text-[10px] font-semibold inline-flex items-center justify-center ${
                    path === `/workspace/${s.slug}`
                      ? "bg-[rgba(176,141,68,0.16)] border-gold-400/60 text-gold-300"
                      : "bg-[rgba(176,141,68,0.14)] border-[rgba(176,141,68,0.3)] text-gold-400"
                  }`}
                >
                  {stepBadge(s.step)}
                </span>
              )}
              {!collapsed && <span className="truncate font-medium">{s.title}</span>}
              {collapsed && <s.icon className="h-3.5 w-3.5 shrink-0" />}
              {!collapsed && st && (
                <span
                  className={`ml-auto h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_DOT[st]}`}
                  title={st}
                />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function NavItems({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const path = useRouterState({ select: (r) => r.location.pathname });
  const audit = useAuditData();
  const statusBySlug = new Map<string, AuditStatus>();
  for (const r of audit ?? []) {
    const cur = statusBySlug.get(r.slug);
    const w = worstStatus([cur ?? "Conforme", r.status]);
    statusBySlug.set(r.slug, w);
  }
  const item = (active: boolean) =>
    `group flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[12.5px] transition ${
      active
        ? "bg-olive-800 font-medium text-white shadow-[inset_2.5px_0_0_#CFAF65]"
        : "text-[#C8D6CE] hover:bg-olive-800/70 hover:text-white"
    }`;
  return (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      <div className="space-y-0.5">
        <Link
          to="/workspace"
          activeOptions={{ exact: true }}
          onClick={onNavigate}
          className={item(path === "/workspace" || path === "/workspace/")}
          title="Dashboard"
        >
          <span className="w-6 h-5 shrink-0 rounded border border-[rgba(176,141,68,0.3)] bg-[rgba(176,141,68,0.14)] font-mono text-[10px] font-semibold text-gold-400 inline-flex items-center justify-center">
            ⌂
          </span>
          {!collapsed && "Dashboard"}
        </Link>
      </div>
      <NavGroup
        label="Upstream — field to mill (OLEOTrace)"
        steps={UPSTREAM_STEPS}
        collapsed={collapsed}
        onNavigate={onNavigate}
        statusBySlug={statusBySlug}
      />
      <NavGroup
        label="Chain steps"
        steps={CHAIN_STEPS}
        collapsed={collapsed}
        onNavigate={onNavigate}
        statusBySlug={statusBySlug}
      />
      <NavGroup
        label="Annexes — official documents"
        steps={ANNEXE_STEPS}
        collapsed={collapsed}
        onNavigate={onNavigate}
        statusBySlug={statusBySlug}
      />
      <NavGroup
        label="Records"
        steps={RECORD_STEPS}
        collapsed={collapsed}
        onNavigate={onNavigate}
        statusBySlug={statusBySlug}
      />
      <NavGroup
        label="Hygiene & registers (OLEOTrace)"
        steps={HYGIENE_STEPS}
        collapsed={collapsed}
        onNavigate={onNavigate}
        statusBySlug={statusBySlug}
      />
      <NavGroup
        label="Reference data (OLEOTrace)"
        steps={REFERENCE_STEPS}
        collapsed={collapsed}
        onNavigate={onNavigate}
        statusBySlug={statusBySlug}
      />
      <div>
        {!collapsed && (
          <p className="mb-1.5 px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-400/80">
            Consumer
          </p>
        )}
        {PUBLIC_LINKS.map((l) => (
          <Link
            key={l.title}
            to={l.to}
            onClick={onNavigate}
            className={item(false)}
            title={l.title}
          >
            <l.icon className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && l.title}
          </Link>
        ))}
      </div>
    </nav>
  );
}

function SidebarUser({ collapsed = false }: { collapsed?: boolean }) {
  const { role } = useRole();
  const roleLabel = ROLES.find((r) => r.id === role)?.label ?? role;
  return (
    <div className="border-t border-cream/10 p-3">
      <div className="flex items-center gap-3 rounded-lg p-2">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold-gradient text-xs font-semibold text-ink">
          AD
        </span>
        {!collapsed && (
          <div className="min-w-0 flex-1 text-xs">
            <p className="truncate font-medium text-cream">admin@isql.tn</p>
            <p className="truncate text-cream/50">ISQL Olive Oil Export</p>
          </div>
        )}
        {!collapsed && (
          <span className="shrink-0 rounded-full border border-gold-400/40 bg-[rgba(176,141,68,0.14)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-gold-300">
            {roleLabel.split(" ")[0]}
          </span>
        )}
      </div>
      {!collapsed && (
        <div className="mt-1 grid grid-cols-2 gap-1 text-[11px]">
          <button className="flex items-center justify-center gap-1 rounded-md py-1.5 text-cream/60 hover:bg-cream/10">
            <KeyRound className="h-3 w-3" />
            Password
          </button>
          <Link
            to="/signin"
            className="flex items-center justify-center gap-1 rounded-md py-1.5 text-cream/60 hover:bg-cream/10"
          >
            <LogOut className="h-3 w-3" />
            Sign out
          </Link>
        </div>
      )}
      {!collapsed && (
        <p className="mt-2 px-2 font-mono text-[9px] uppercase tracking-[0.14em] text-cream/35">
          CCPB TN-BIO-008 · TRACES NT · v2.4
        </p>
      )}
    </div>
  );
}

function RoleSwitcher() {
  const { role, setRole } = useRole();
  return (
    <Select value={role} onValueChange={(v) => setRole(v as typeof role)}>
      <SelectTrigger className="h-9 w-auto gap-2 rounded-full border-border bg-card px-3 text-xs shadow-card">
        <UserCog className="h-3.5 w-3.5 text-gold" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {ROLES.map((r) => (
          <SelectItem key={r.id} value={r.id}>
            <span className="font-medium">{r.label}</span>
            <span className="ml-2 text-xs text-muted-foreground">{r.hint}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function WorkspaceShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [palette, setPalette] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const navigate = useNavigate();
  const { role } = useRole();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setPalette((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (to: string, section?: string) => {
    setPalette(false);
    if (section) navigate({ to: "/workspace/$section", params: { section } });
    else navigate({ to: to as "/" });
  };

  const visibleSteps = [
    ...UPSTREAM_STEPS,
    ...CHAIN_STEPS,
    ...ANNEXE_STEPS,
    ...RECORD_STEPS,
    ...HYGIENE_STEPS,
    ...REFERENCE_STEPS,
  ].filter((s) => stepVisible(s, role));

  return (
    <div className="flex min-h-screen w-full bg-background">
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 flex-col bg-olive-900 text-cream transition-all lg:flex ${collapsed ? "w-[68px]" : "w-72"}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-cream/10 px-4">
          {!collapsed && <Logo />}
          <button
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Collapse menu"
            className="rounded-md p-1.5 text-cream/60 hover:bg-cream/10"
          >
            <ChevronsLeft className={`h-4 w-4 transition ${collapsed ? "rotate-180" : ""}`} />
          </button>
        </div>
        <NavItems collapsed={collapsed} />
        <SidebarUser collapsed={collapsed} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-xl sm:px-6">
          <Sheet open={mobileNav} onOpenChange={setMobileNav}>
            <SheetTrigger asChild>
              <button aria-label="Open menu" className="rounded-md p-2 hover:bg-muted lg:hidden">
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="flex w-80 flex-col gap-0 border-0 bg-olive-900 p-0 text-cream"
            >
              <SheetTitle className="sr-only">Workspace navigation</SheetTitle>
              <div className="flex h-16 items-center border-b border-cream/10 px-4">
                <Logo />
              </div>
              <NavItems onNavigate={() => setMobileNav(false)} />
              <SidebarUser />
            </SheetContent>
          </Sheet>

          <button
            onClick={() => setPalette(true)}
            className="relative hidden max-w-md flex-1 items-center gap-2 rounded-full border border-border bg-card py-2 pl-9 pr-16 text-left text-sm text-muted-foreground transition hover:border-gold/40 sm:flex"
          >
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
            Search a lot, step, record…
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-border px-1.5 font-mono text-[10px]">
              ⌘K
            </kbd>
          </button>

          <span className="ml-auto hidden items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground md:flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-pulse-ring absolute inset-0 rounded-full bg-success" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-success" />
            </span>
            2026/27 season · BIO certified
          </span>
          <RoleSwitcher />
          <button aria-label="Notifications" className="relative rounded-full p-2 hover:bg-muted">
            <Bell className="h-4 w-4" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-gold" />
          </button>
          <button className="hidden items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground sm:flex">
            <Plus className="h-4 w-4" />
            New entry
          </button>
        </header>
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-10">
          <Outlet />
        </main>
      </div>

      <CommandDialog open={palette} onOpenChange={setPalette}>
        <CommandInput placeholder="Search steps, records…" />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Workspace">
            <CommandItem onSelect={() => go("/workspace")}>
              <DashboardIcon className="h-4 w-4" />
              Dashboard
            </CommandItem>
          </CommandGroup>
          <CommandGroup heading="Upstream (OLEOTrace)">
            {visibleSteps
              .filter((s) => s.group === "Upstream")
              .map((s) => (
                <CommandItem key={s.slug} onSelect={() => go("/workspace", s.slug)}>
                  <s.icon className="h-4 w-4" />
                  {s.step} · {s.title}
                </CommandItem>
              ))}
          </CommandGroup>
          <CommandGroup heading="Chain">
            {visibleSteps
              .filter((s) => s.group === "Chain")
              .map((s) => (
                <CommandItem key={s.slug} onSelect={() => go("/workspace", s.slug)}>
                  <s.icon className="h-4 w-4" />
                  {s.step} · {s.title}
                </CommandItem>
              ))}
          </CommandGroup>
          <CommandGroup heading="Annexes">
            {visibleSteps
              .filter((s) => s.group === "Annexes")
              .map((s) => (
                <CommandItem key={s.slug} onSelect={() => go("/workspace", s.slug)}>
                  <s.icon className="h-4 w-4" />
                  {s.step} · {s.title}
                </CommandItem>
              ))}
          </CommandGroup>
          <CommandGroup heading="Records">
            {visibleSteps
              .filter((s) => s.group === "Records")
              .map((s) => (
                <CommandItem key={s.slug} onSelect={() => go("/workspace", s.slug)}>
                  <s.icon className="h-4 w-4" />
                  {s.step} · {s.title}
                </CommandItem>
              ))}
          </CommandGroup>
          <CommandGroup heading="Hygiene & registers (OLEOTrace)">
            {visibleSteps
              .filter((s) => s.group === "Hygiene")
              .map((s) => (
                <CommandItem key={s.slug} onSelect={() => go("/workspace", s.slug)}>
                  <s.icon className="h-4 w-4" />
                  {s.step} · {s.title}
                </CommandItem>
              ))}
          </CommandGroup>
          <CommandGroup heading="Reference data (OLEOTrace)">
            {visibleSteps
              .filter((s) => s.group === "Reference")
              .map((s) => (
                <CommandItem key={s.slug} onSelect={() => go("/workspace", s.slug)}>
                  <s.icon className="h-4 w-4" />
                  {s.step} · {s.title}
                </CommandItem>
              ))}
          </CommandGroup>
          <CommandGroup heading="Public">
            {PUBLIC_LINKS.map((l) => (
              <CommandItem key={l.title} onSelect={() => go(l.to)}>
                <l.icon className="h-4 w-4" />
                {l.title}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
      <Toaster position="top-right" />
    </div>
  );
}

function WorkspaceLayout() {
  return (
    <RoleProvider>
      <WorkspaceShell />
    </RoleProvider>
  );
}
