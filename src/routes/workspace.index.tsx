import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowUpRight, Download, Search } from "lucide-react";
import { STEPS, stepVisible } from "@/lib/traceability";
import { useAuditData, worstStatus, type AuditRecord, type AuditStatus } from "@/lib/audit";
import { StatusPill } from "@/components/backoffice/StatusPill";
import { useRole } from "@/lib/role";

export const Route = createFileRoute("/workspace/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Veritrace Workspace" },
      {
        name: "description",
        content: "Key indicators for the BIO olive season — lot L.BIO.26001.",
      },
      { property: "og:title", content: "Dashboard — Veritrace" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

const STATUS_TONE: Record<AuditStatus, "ok" | "warn" | "bad"> = {
  Conforme: "ok",
  Pending: "warn",
  Hold: "bad",
};

const FLOW: { slug: string; label: string; short: string }[] = [
  { slug: "olive-reception", label: "Olive reception", short: "Olives" },
  { slug: "milling", label: "BIO milling", short: "Milling" },
  { slug: "mill-stock", label: "Mill stock — BIO tanks", short: "Tanks" },
  { slug: "bulk-loading", label: "Bulk loading", short: "Bulk" },
  { slug: "packaging", label: "Bottling & labeling", short: "Bottling" },
  { slug: "export", label: "Export loading", short: "Export" },
];

function Dashboard() {
  const { role } = useRole();
  const audit = useAuditData();
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<AuditStatus | "All">("All");

  const stats = useMemo(() => {
    const rows = audit ?? [];
    const lots = new Set(rows.map((r) => r.lot).filter((l) => l !== "—"));
    const conforme = rows.filter((r) => r.status === "Conforme").length;
    const pending = rows.filter((r) => r.status === "Pending").length;
    const holds = rows.filter((r) => r.status === "Hold").length;
    return {
      records: rows.length,
      lots: lots.size || 1,
      conformePct: rows.length ? Math.round((conforme / rows.length) * 100) : 100,
      pending,
      holds,
    };
  }, [audit]);

  const bySlug = useMemo(() => {
    const m = new Map<string, { n: number; status: AuditStatus }>();
    for (const r of audit ?? []) {
      const cur = m.get(r.slug) ?? { n: 0, status: "Conforme" as AuditStatus };
      m.set(r.slug, { n: cur.n + 1, status: worstStatus([cur.status, r.status]) });
    }
    return m;
  }, [audit]);

  const visibleSteps = useMemo(() => STEPS.filter((s) => s.table && stepVisible(s, role)), [role]);

  const filtered = useMemo(() => {
    const rows = audit ?? [];
    const needle = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== "All" && r.status !== statusFilter) return false;
      if (!needle) return true;
      return [r.id, r.lot, r.stepLabel, r.qty, r.date].join(" ").toLowerCase().includes(needle);
    });
  }, [audit, q, statusFilter]);

  const KPIS = [
    { label: "Records logged", value: String(stats.records), hint: "all registers" },
    { label: "Active lots", value: String(stats.lots), hint: "BIO season 2026/27" },
    {
      label: "EU 2018/848 compliance",
      value: `${stats.conformePct}%`,
      hint: `${stats.pending} pending · ${stats.holds} holds`,
      bar: stats.conformePct,
    },
    {
      label: "Chain coverage",
      value: `${bySlug.size}/${visibleSteps.length}`,
      hint: "steps with records",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gold-600">
            Overview · 2026/27 season · EU Reg. 2018/848
          </p>
          <h1 className="mt-2 font-display text-3xl text-olive-900">
            Organic Supply Chain <em className="text-gold-600 not-italic">Register</em>
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            From certified olives to sealed export — every record audited.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/trace/$lot"
            params={{ lot: "L.BIO.26001" }}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium shadow-card transition hover:border-gold-500/50"
          >
            Passport & authenticity <ArrowUpRight className="h-3.5 w-3.5 text-gold-600" />
          </Link>
          <button className="inline-flex items-center gap-1.5 rounded-full bg-olive-900 px-4 py-2 text-sm font-medium text-cream transition hover:bg-olive-800">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map((k) => (
          <div key={k.label} className="rounded-xl border border-border bg-card p-5 shadow-card">
            <p className="text-[13px] text-muted-foreground">{k.label}</p>
            <p className="mt-2 font-display text-3xl tabular-nums text-olive-900">{k.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{k.hint}</p>
            {k.bar != null && (
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-olive-100">
                <div
                  className="h-full rounded-full bg-gold-500 transition-all"
                  style={{ width: `${k.bar}%` }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card p-5 shadow-card">
        <div className="flex items-baseline justify-between">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-600">
              Supply chain
            </p>
            <h3 className="mt-1 text-lg font-medium text-olive-900">
              BIO flow — click a node to open its register
            </h3>
          </div>
          <span className="font-mono text-[11px] text-muted-foreground">{FLOW.length} stages</span>
        </div>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {FLOW.map((f, i) => {
            const spec = STEPS.find((s) => s.slug === f.slug);
            const data = bySlug.get(f.slug);
            const active = spec && stepVisible(spec, role);
            if (spec && !active) return null;
            return (
              <Link
                key={f.slug}
                to="/workspace/$section"
                params={{ section: f.slug }}
                className="group flex min-w-[128px] flex-1 flex-col rounded-lg border border-border bg-ivory/60 p-3 transition hover:border-gold-500/60 hover:bg-ivory"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold text-gold-600">
                    {spec?.step.replace("Step ", "") ?? "·"}
                  </span>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      data?.status === "Hold"
                        ? "bg-red-500"
                        : data?.status === "Pending"
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                    }`}
                    title={data?.status ?? "No records"}
                  />
                </div>
                <p className="mt-1.5 text-[13px] font-medium leading-tight text-olive-900">
                  {f.short}
                </p>
                <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">
                  {spec?.title ?? f.label}
                </p>
                <p className="mt-1.5 font-mono text-[10px] text-muted-foreground">
                  {data ? `${data.n} record${data.n > 1 ? "s" : ""}` : "—"}
                  {i < FLOW.length - 1 && <span className="ml-1 text-gold-500">→</span>}
                </p>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-600">
              Audit trail
            </p>
            <h3 className="mt-1 text-lg font-medium text-olive-900">
              Recent records{" "}
              <span className="text-sm font-normal text-muted-foreground">({filtered.length})</span>
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search lot, ref, step…"
                className="h-8 w-52 rounded-full border border-border bg-ivory/60 pl-8 pr-3 text-xs outline-none transition focus:border-gold-500"
              />
            </div>
            <div className="flex rounded-full border border-border bg-ivory/60 p-0.5 text-[11px]">
              {(["All", "Conforme", "Pending", "Hold"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-full px-2.5 py-1 transition ${
                    statusFilter === s
                      ? "bg-olive-900 font-medium text-cream"
                      : "text-muted-foreground hover:text-olive-900"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-border font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                <th className="px-5 py-2.5 font-medium">Record</th>
                <th className="px-3 py-2.5 font-medium">Lot</th>
                <th className="px-3 py-2.5 font-medium">Step</th>
                <th className="px-3 py-2.5 font-medium">Qty</th>
                <th className="px-3 py-2.5 font-medium">Date</th>
                <th className="px-3 py-2.5 font-medium">Status</th>
                <th className="px-5 py-2.5 text-right font-medium">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.slice(0, 30).map((r: AuditRecord, i) => (
                <tr key={`${r.table}-${i}`} className="transition hover:bg-ivory/50">
                  <td className="px-5 py-3 font-mono text-xs text-olive-900">{r.id}</td>
                  <td className="px-3 py-3 font-mono text-xs text-muted-foreground">{r.lot}</td>
                  <td className="px-3 py-3 text-xs">{r.stepLabel}</td>
                  <td className="px-3 py-3 font-mono text-xs tabular-nums">{r.qty}</td>
                  <td className="px-3 py-3 font-mono text-[11px] text-muted-foreground">
                    {r.date}
                  </td>
                  <td className="px-3 py-3">
                    <StatusPill tone={STATUS_TONE[r.status]}>{r.status}</StatusPill>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      to="/workspace/$section"
                      params={{ section: r.slug }}
                      className="text-xs font-medium text-gold-600 hover:underline"
                    >
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-muted-foreground">
                    {audit === null ? "Loading records…" : "No records match this filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
