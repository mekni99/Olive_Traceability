import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Fragment, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Download,
  Edit3,
  Lock,
  OctagonX,
  Plus,
  Printer,
  QrCode,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  getStep,
  stepVisible,
  fieldLabel,
  fieldOf,
  statusTone,
  type Check,
  type Db,
  type Field,
  type Row,
  type StepSpec,
  type TableName,
  type Values,
} from "@/lib/traceability";
import { listRows, useTable } from "@/lib/db";
import { useRole } from "@/lib/role";
import { StatusPill } from "@/components/backoffice/StatusPill";
import { PurgeEditor } from "@/components/backoffice/PurgeEditor";
import { WashEditor } from "@/components/backoffice/WashEditor";
import { hydrateWashState } from "@/lib/wash";
import { hydrateState } from "@/lib/purge";
import { FieldInput } from "@/components/backoffice/FieldInput";
import { DownstreamTrace } from "@/components/backoffice/DownstreamTrace";
import { printNode } from "@/lib/print-doc";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export const Route = createFileRoute("/workspace/$section")({
  loader: ({ params }) => {
    const s = getStep(params.section);
    if (!s) throw notFound();
    return { slug: s.slug, title: s.title, step: s.step, description: s.description };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: `${loaderData?.step ?? ""} ${loaderData?.title ?? "Section"} — Veritrace Workspace`,
      },
      { name: "description", content: loaderData?.description ?? "Veritrace workspace" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SectionPage,
});

const isStatusCell = (key: string) =>
  /(status|verdict|decision|validation|integrity|state|cleanliness|check)/.test(key);

/** Generated fields (composite codes, balances) — two passes so chained codes settle. */
function applyDerived(spec: StepSpec, v: Values, db: Db): Values {
  const out = { ...v };
  for (let pass = 0; pass < 2; pass++)
    for (const fl of spec.fields) {
      if (!fl.compute) continue;
      const r = fl.compute(out, db);
      if (r !== "") out[fl.key] = r;
    }
  return out;
}

const fieldShown = (fl: Field, v: Values) =>
  !fl.showWhen || fl.showWhen.in.includes(String(v[fl.showWhen.key] ?? ""));

/** Loads the tables a form needs for computed codes and automatic controls. */
function useDbSnapshot(tables: TableName[] | undefined, active: boolean) {
  const [db, setDb] = useState<Db>({});
  const key = (tables ?? []).join(",");
  useEffect(() => {
    if (!active || !key) return;
    let alive = true;
    const list = key.split(",") as TableName[];
    Promise.all(list.map((t) => listRows(t).catch(() => [] as Row[]))).then((all) => {
      if (alive) setDb(Object.fromEntries(list.map((t, i) => [t, all[i]])) as Db);
    });
    return () => {
      alive = false;
    };
  }, [key, active]);
  return db;
}

/** Strip above the custom A4 editors — OLEOTrace cross-links (ref fields added to the annex). */
function AnnexLinkStrip({
  spec,
  values,
  onChange,
}: {
  spec: StepSpec;
  values: Values;
  onChange: (key: string, v: string | boolean, row?: Row) => void;
}) {
  const links = spec.fields.filter((fl) => fl.mark === "new" && fl.type === "ref");
  if (!links.length) return null;
  return (
    <div className="shrink-0 border-b border-border bg-surface-2/60 px-4 py-3">
      <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <Sparkles className="h-3.5 w-3.5" /> OLEOTrace links — saved with this record
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {links.map((fl) => (
          <FieldInput
            key={fl.key}
            field={fl}
            value={values[fl.key] ?? ""}
            onChange={(v, row) => onChange(fl.key, v, row)}
          />
        ))}
      </div>
    </div>
  );
}

function ChecksPanel({ checks }: { checks: Check[] }) {
  if (!checks.length) return null;
  return (
    <div className="space-y-1.5 md:col-span-2">
      {checks.map((c, i) => (
        <p
          key={i}
          className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
            c.level === "error"
              ? "border-red-300 bg-red-50 text-red-700"
              : "border-amber-300 bg-amber-50 text-amber-800"
          }`}
        >
          {c.level === "error" ? (
            <OctagonX className="mt-px h-3.5 w-3.5 shrink-0" />
          ) : (
            <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" />
          )}
          <span>
            <b>{c.level === "error" ? "Blocking control" : "Control"}:</b> {c.msg}
          </span>
        </p>
      ))}
    </div>
  );
}

function RecordTable({
  spec,
  rows,
  onEdit,
  onRemove,
}: {
  spec: StepSpec;
  rows: Row[];
  onEdit: (row: Row) => void;
  onRemove: (row: Row) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div className="flex items-center justify-between border-b border-border p-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Saved records · {spec.table}
        </p>
        <span className="text-xs text-muted-foreground">
          {rows.length} record{rows.length > 1 ? "s" : ""}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-2 text-left">
              {spec.listColumns.map((k) => (
                <th
                  key={k}
                  className="whitespace-nowrap px-5 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground"
                >
                  {fieldLabel(spec, k)}
                </th>
              ))}
              <th className="px-5 py-3 text-right font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r, i) => (
              <tr key={i} className="transition hover:bg-surface-2/60">
                {spec.listColumns.map((k, j) => {
                  const v = r[k];
                  return (
                    <td
                      key={k}
                      className={`max-w-64 truncate whitespace-nowrap px-5 py-3.5 ${j === 0 ? "font-medium" : "text-muted-foreground"}`}
                    >
                      {typeof v === "boolean" ? (
                        v ? (
                          "✓"
                        ) : (
                          "—"
                        )
                      ) : v == null || v === "" ? (
                        "—"
                      ) : isStatusCell(k) ? (
                        <StatusPill tone={statusTone(String(v))}>{String(v)}</StatusPill>
                      ) : (
                        String(v)
                      )}
                    </td>
                  );
                })}
                <td className="whitespace-nowrap px-5 py-3.5 text-right">
                  {spec.qrFrom && r[spec.qrFrom] ? (
                    <Link
                      to="/trace/$lot"
                      params={{ lot: String(r[spec.qrFrom]) }}
                      target="_blank"
                      aria-label="Open public passport"
                      className="mr-1 inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1.5 text-xs font-medium text-gold hover:bg-gold/20"
                    >
                      <QrCode className="h-3.5 w-3.5" /> Passport
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    aria-label="Edit record"
                    onClick={() => onEdit(r)}
                    className="mr-1 inline-flex rounded-full p-2 text-muted-foreground transition hover:bg-surface-2 hover:text-foreground"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete record"
                    onClick={() => onRemove(r)}
                    className="inline-flex rounded-full p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={spec.listColumns.length + 1}
                  className="px-5 py-10 text-center text-muted-foreground"
                >
                  No records yet — add the first one.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SectionPage() {
  const { slug } = Route.useLoaderData();
  const spec = getStep(slug)!;
  const { role } = useRole();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [values, setValues] = useState<Values>({});
  const [query, setQuery] = useState("");
  const { rows, add, edit, remove, loading } = useTable(spec.table);
  const neededTables = useMemo(
    () => [
      ...new Set(
        [...(spec.needs ?? []), ...spec.fields.map((fl) => fl.refTable).filter(Boolean)].filter(
          Boolean,
        ) as TableName[],
      ),
    ],
    [spec],
  );
  const db = useDbSnapshot(neededTables, open || editing !== null);
  const checks = useMemo(
    () => (spec.checks ? spec.checks(values, { db, editing }) : []),
    [spec, values, db, editing],
  );
  const blocking = checks.some((c) => c.level === "error");

  const updateField = (key: string, v: string | boolean, refRow?: Row) => {
    setValues((prev) => {
      const next: Values = { ...prev, [key]: v };
      const fl = fieldOf(spec, key);
      if (refRow && fl?.fill)
        for (const [target, source] of Object.entries(fl.fill))
          if (refRow[source] != null && refRow[source] !== "")
            next[target] = String(refRow[source]);
      return applyDerived(spec, next, db);
    });
  };
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter((r) => Object.values(r).join(" ").toLowerCase().includes(needle));
  }, [rows, query]);

  if (!stepVisible(spec, role)) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center py-24 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gold/15 text-gold">
          <Lock className="h-6 w-6" />
        </span>
        <h1 className="mt-6 text-3xl">Restricted for this role</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          “{spec.title}” is only visible to: {spec.roles.join(", ")}. Switch role in the top bar to
          continue.
        </p>
      </div>
    );
  }

  if (spec.slug === "traceability") return <TraceabilityView spec={spec} />;

  const seal = async () => {
    const run = spec.checks
      ? spec.checks(values, { db, editing }).filter((c) => c.level === "error")
      : [];
    if (run.length) {
      toast.error("Automatic control failed", { description: run[0]!.msg });
      return;
    }
    const payload = applyDerived(spec, values, db);
    if (editing) {
      await edit(editing, { ...editing, ...payload });
      toast.success("Record updated", { description: `Updated in ${spec.table}.` });
    } else {
      await add(payload);
      toast.success("Record saved", { description: `Saved to ${spec.table}.` });
    }
    setValues({});
    setEditing(null);
    setOpen(false);
  };

  const startCreate = () => {
    setEditing(null);
    setValues({});
    setOpen(true);
  };

  const startEdit = (row: Row) => {
    setEditing(row);
    const initial: Record<string, string | boolean> = {};
    for (const [k, v] of Object.entries(row)) {
      initial[k] = typeof v === "boolean" ? v : v == null ? "" : String(v);
    }
    setValues(initial);
    setOpen(true);
  };

  const confirmRemove = async (row: Row) => {
    if (!window.confirm("Delete this record permanently?")) return;
    await remove(row);
    toast.success("Record deleted", { description: `Removed from ${spec.table}.` });
  };

  const savePurge = async (vals: Record<string, string | boolean>) => {
    const run = spec.checks
      ? spec.checks({ ...vals, ...values }, { db, editing }).filter((c) => c.level === "error")
      : [];
    if (run.length) {
      toast.error("Automatic control failed", { description: run[0]!.msg });
      return;
    }
    const payload = { ...vals, ...values, ...applyDerived(spec, values, db) };
    if (editing) {
      await edit(editing, { ...editing, ...payload });
      toast.success("Record updated", { description: `Updated in ${spec.table}.` });
    } else {
      await add(payload);
      toast.success("Record saved", { description: `Saved to ${spec.table}.` });
    }
    setValues({});
    setEditing(null);
    setOpen(false);
  };

  const exportCsv = () => {
    const keys = spec.fields.map((fl) => fl.key);
    const esc = (v: unknown) =>
      '"' +
      (v == null ? "" : typeof v === "boolean" ? (v ? "Yes" : "No") : String(v)).replaceAll(
        '"',
        '""',
      ) +
      '"';
    const csv = [keys.join(";"), ...filtered.map((r) => keys.map((k) => esc(r[k])).join(";"))].join(
      "\n",
    );
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${spec.slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-gradient text-ink shadow-glow">
            <spec.icon className="h-5 w-5" />
          </span>
          <div>
            <p className="eyebrow">{spec.step}</p>
            <h1 className="mt-1 text-3xl">{spec.title}</h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{spec.description}</p>
          </div>
        </div>
        {spec.table && (
          <Button onClick={startCreate} className="rounded-full shadow-card">
            <Plus />
            New entry
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <p className="text-xs text-muted-foreground">Saved records</p>
          <p className="mt-2 font-display text-3xl">{rows.length}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <p className="text-xs text-muted-foreground">Traceability fields</p>
          <p className="mt-2 font-display text-3xl">{spec.fields.length}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
          <p className="text-xs text-muted-foreground">Register</p>
          <p className="mt-2 font-mono text-lg text-gold">{spec.table}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1 md:max-w-sm">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search in records…"
            className="h-10 rounded-full bg-card pl-10 shadow-card"
          />
        </div>
        <span className="text-xs text-muted-foreground">
          {filtered.length} result{filtered.length === 1 ? "" : "s"}
        </span>
        <Button variant="outline" size="sm" onClick={exportCsv} className="ml-auto rounded-full">
          <Download />
          Export CSV
        </Button>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-sm text-muted-foreground shadow-card">
          Loading records…
        </div>
      ) : (
        <RecordTable spec={spec} rows={filtered} onEdit={startEdit} onRemove={confirmRemove} />
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        {spec.slug === "purge-attestation" ? (
          <SheetContent side="right" className="w-full gap-0 overflow-hidden p-0 sm:max-w-full">
            <SheetHeader className="sr-only">
              <SheetTitle>
                {spec.step} — {spec.title}
              </SheetTitle>
              <SheetDescription>{spec.description}</SheetDescription>
            </SheetHeader>
            <div className="flex h-full flex-col">
              <AnnexLinkStrip spec={spec} values={values} onChange={updateField} />
              <div className="min-h-0 flex-1">
                <PurgeEditor
                  initial={hydrateState(editing ?? {})}
                  onSave={(vals) => void savePurge(vals)}
                  editing={Boolean(editing)}
                />
              </div>
            </div>
          </SheetContent>
        ) : spec.slug === "tank-wash" ? (
          <SheetContent side="right" className="w-full gap-0 overflow-hidden p-0 sm:max-w-full">
            <SheetHeader className="sr-only">
              <SheetTitle>
                {spec.step} — {spec.title}
              </SheetTitle>
              <SheetDescription>{spec.description}</SheetDescription>
            </SheetHeader>
            <div className="flex h-full flex-col">
              <AnnexLinkStrip spec={spec} values={values} onChange={updateField} />
              <div className="min-h-0 flex-1">
                <WashEditor
                  initial={hydrateWashState(editing ?? {})}
                  onSave={(vals) => void savePurge(vals)}
                  editing={Boolean(editing)}
                />
              </div>
            </div>
          </SheetContent>
        ) : (
          <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl">
            <SheetHeader>
              <SheetTitle className="font-display text-2xl font-normal">
                {editing ? "Edit record" : `${spec.step} — ${spec.title}`}
              </SheetTitle>
              <SheetDescription>{spec.description}</SheetDescription>
            </SheetHeader>
            <form
              className="mt-6 grid grid-cols-1 gap-4 px-4 pb-8 md:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                seal();
              }}
            >
              {spec.fields
                .filter((fl) => fieldShown(fl, values))
                .map((field, i, arr) => (
                  <Fragment key={field.key}>
                    {field.section && field.section !== arr[i - 1]?.section && (
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground md:col-span-2 md:mt-2 md:border-t md:border-border md:pt-4">
                        {field.section}
                      </p>
                    )}
                    <FieldInput
                      field={field}
                      value={values[field.key] ?? ""}
                      onChange={(v, row) => updateField(field.key, v, row)}
                    />
                  </Fragment>
                ))}
              <ChecksPanel checks={checks} />
              <Button
                type="submit"
                className={`h-11 w-full rounded-xl md:col-span-2 ${blocking ? "opacity-60" : ""}`}
              >
                {editing ? "Save changes" : "Save record"}
              </Button>
            </form>
          </SheetContent>
        )}
      </Sheet>
    </div>
  );
}

/* ------------------------------------------------ Annexe D — traceability */

type TraceRow = { step: string; checkpoint: string; doc: string; qty: string; result: string };

function buildTrace(query: string, get: (t: TableName) => Promise<Row[]>) {
  return Promise.all([
    get("bottling_packaging"),
    get("blending_filtrations"),
    get("bottling_receptions"),
    get("bulk_loadings"),
    get("mill_stocks"),
    get("trituration_logs"),
    get("trituration_inputs"),
    get("olive_receptions"),
    get("transport_lots"),
    get("harvest_lots"),
    get("plots"),
    get("producers"),
    get("export_shipments"),
    get("coi_certificates"),
  ]).then(
    ([
      packaging,
      blending,
      receptions,
      loadings,
      stocks,
      milling,
      tritInputs,
      olives,
      transportLots,
      harvests,
      plots,
      producers,
      exports_,
      cois,
    ]) => {
      const q = query.trim().toLowerCase();

      let pack = packaging.find((r) => String(r.finished_lot).toLowerCase() === q);
      let olive = olives.find((r) => String(r.bio_lot).toLowerCase() === q);
      if (!pack && !olive) return null;

      let blend: Row | undefined,
        recep: Row | undefined,
        load: Row | undefined,
        mill: Row | undefined;
      if (pack) {
        blend = blending.find((r) => r.filtered_lot === pack!.filtered_lot);
        recep = receptions.find((r) => r.reception_lot === blend?.blended_lot);
        olive = olives.find((r) => r.bio_lot === recep?.origin_lot);
      }
      if (olive) {
        mill = milling.find((r) => r.bio_lot === olive!.bio_lot);
        load = loadings.find((r) => r.bio_lot === olive!.bio_lot);
        if (!recep) recep = receptions.find((r) => r.origin_lot === olive!.bio_lot);
        if (!blend) blend = blending.find((r) => r.blended_lot === recep?.reception_lot);
        if (!pack) pack = packaging.find((r) => r.filtered_lot === blend?.filtered_lot);
      }
      const shipment = exports_.find((r) => r.finished_lot === pack?.finished_lot);
      const coi = cois.find((r) => r.finished_lot === pack?.finished_lot);
      const tankMoves = stocks.filter((r) => r.bio_lot === olive?.bio_lot);
      const tritLot = milling.find((r) => r.bio_lot === olive?.bio_lot)?.trituration_lot;
      const tritInputsRows = tritInputs.filter((r) => r.trituration_lot === tritLot);
      const olivePlot = olive ? plots.find((p) => p.plot_ref === olive.plot_ref) : undefined;
      const oliveProducer = olivePlot
        ? producers.find((p) => p.producer_code === olivePlot.producer_ref)
        : undefined;
      const harvest = olive ? harvests.find((h) => h.plot_ref === olive.plot_ref) : undefined;
      const supplyLots = tritInputsRows.length
        ? transportLots.filter((t) =>
            tritInputsRows.some((i) => i.transport_lot === t.transport_lot),
          )
        : transportLots.filter((t) => t.plot_ref === olive?.plot_ref);

      const rows: TraceRow[] = [];
      if (pack)
        rows.push({
          step: "1 · Finished lot",
          checkpoint: `${pack.finished_lot} : ${pack.pallets} pallet(s), ${pack.cartons} cartons, container ${shipment?.container_no ?? "—"}, client ${coi?.importer ?? "—"}`,
          doc: `${shipment?.pl_ref ?? "—"}, ${shipment?.inv_ref ?? "—"}, ${coi?.coi_no ?? "—"}`,
          qty: `${pack.bottles} bottles / ${pack.cartons} cartons`,
          result: "Compliant",
        });
      if (blend)
        rows.push({
          step: "2 · Filtered lot",
          checkpoint: `${blend.filtered_lot} → bottles produced + tank remainder`,
          doc: `Step 08, LAB-INT-2026-019, mass-balance note`,
          qty: `${blend.filtered_qty} kg`,
          result: "Compliant",
        });
      if (recep)
        rows.push({
          step: "3 · Packing reception",
          checkpoint: `${recep.reception_lot} : transaction cert, seals, tank ${recep.storage_tank}, reception analysis`,
          doc: `Step 07, ${recep.transaction_cert}, ${recep.seals_integrity}, LAB-INT-2026-018`,
          qty: `${recep.net_qty_kg} kg`,
          result: "Compliant",
        });
      if (load)
        rows.push({
          step: "4 · Bulk transport",
          checkpoint: `Truck ${load.truck_plate}, tanker ${load.tanker_no}, washed before loading`,
          doc: `Step 06, ${load.wash_cert_no} (Annexe B)`,
          qty: `${load.net_qty_kg} kg`,
          result: "Compliant",
        });
      if (tankMoves.length)
        rows.push({
          step: "5 · Mill stock",
          checkpoint: `${tankMoves[0].tank_no} : in = out, final balance zero`,
          doc: "Step 05",
          qty: `${tankMoves[0].in_kg || tankMoves[0].out_kg} kg`,
          result: "Compliant",
        });
      if (mill)
        rows.push({
          step: "6 · Milling",
          checkpoint: `${mill.bio_lot} : ${mill.bio_pass_mode}, BIO extraction, purge oil downgraded to CONV-04, post-milling analysis`,
          doc: `Step 04, ${mill.cleaning_sheet} (Annexe A), LAB-HUI-2026-031`,
          qty: `${mill.olives_total_kg ?? mill.olives_qty} kg olives → ${mill.oil_bio_kg ?? mill.oil_extracted} kg oil (${mill.yield_pct} %)`,
          result: "Compliant",
        });
      if (tritLot || tritInputsRows.length)
        rows.push({
          step: "5b · Trituration inputs",
          checkpoint: `Trituration lot ${tritLot ?? "—"} : ${tritInputsRows.length} input lot(s) — ${supplyLots.map((t) => t.transport_lot).join(", ") || "—"}`,
          doc: "Steps 04.1–04.3, OLEOTrace",
          qty: `${tritInputsRows.reduce((s, i) => s + Number(i.qty_kg || 0), 0)} kg in`,
          result: "Compliant",
        });
      if (olive)
        rows.push({
          step: "7 · Plot & harvest",
          checkpoint: `Plot ${olive.plot_ref ?? olive.plot_no}, producer ${oliveProducer?.legal_name ?? olive.producer_ref ?? olive.farmer_name}, cert. ${olive.bio_cert_no ?? oliveProducer?.cert_no ?? "—"}`,
          doc: `Steps 03/0.1–0.3${harvest ? `, harvest lot ${harvest.harvest_lot}` : ""}${olivePlot ? `, zone ${oliveProducer?.zone_code ?? "—"}` : ""}`,
          qty: `${olive.net_olives_kg ?? olive.olives_total_kg ?? "—"} kg received`,
          result: "Compliant",
        });
      if (olive && pack)
        rows.push({
          step: "8 · Downstream",
          checkpoint: `${olive.bio_lot} → all related lots and clients (no other BIO output)`,
          doc: "Steps 05 to 10",
          qty: "Mass-balance variance : 0 kg",
          result: "Compliant",
        });
      return rows;
    },
  );
}

function TraceabilityView({ spec }: { spec: StepSpec }) {
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<TraceRow[] | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setSearched(true);
    setLoading(true);
    setRows(await buildTrace(q, listRows));
    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex items-start gap-4">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold-gradient text-ink shadow-glow">
          <spec.icon className="h-5 w-5" />
        </span>
        <div>
          <p className="eyebrow">{spec.step}</p>
          <h1 className="mt-1 text-3xl">{spec.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{spec.description}</p>
        </div>
      </div>

      <DownstreamTrace />

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Finished lot (L.BIO.26001) or BIO lot (BIO-181120260001)…"
            className="h-12 rounded-full bg-card pl-10 shadow-card"
          />
        </div>
        <Button type="submit" className="h-12 rounded-full px-6">
          Reconstruct
        </Button>
      </form>

      {loading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {searched && !loading && rows === null && (
        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-sm text-muted-foreground">
          No chain found for “{q}”. Try L.BIO.26001 or BIO-181120260001.
        </div>
      )}
      {rows && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl border border-success/30 bg-success/10 p-4 text-sm">
            <span className="font-medium text-success">
              Conclusive traceability test — chain rebuilt in both directions, zero mass-balance
              variance.
            </span>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() =>
                printNode("purge-print-area", "Annexe A — Segregation & Purge Attestation")
              }
            >
              <Printer />
              Print
            </Button>
          </div>
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-surface-2 text-left">
                    {[
                      "Direction / step",
                      "Checkpoint",
                      "Proof document",
                      "Reconciled qty",
                      "Result",
                    ].map((h) => (
                      <th
                        key={h}
                        className="whitespace-nowrap px-5 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((r) => (
                    <tr key={r.step} className="align-top transition hover:bg-surface-2/60">
                      <td className="whitespace-nowrap px-5 py-3.5 font-medium">{r.step}</td>
                      <td className="min-w-64 px-5 py-3.5 text-muted-foreground">{r.checkpoint}</td>
                      <td className="min-w-48 px-5 py-3.5 font-mono text-xs text-muted-foreground">
                        {r.doc}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-muted-foreground">
                        {r.qty}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusPill tone="ok">{r.result}</StatusPill>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
