/* eslint-disable @typescript-eslint/no-explicit-any -- dynamic row access across 38 traceability tables */
import { useEffect, useMemo, useState } from "react";
import { ArrowDownToLine, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusPill } from "@/components/backoffice/StatusPill";
import { listRows } from "@/lib/db";
import { TABLES, type TableName } from "@/lib/traceability";

type AnyRow = any;

type AnyDb = any;

type EntryKind = "zone" | "producer" | "plot" | "packaging" | "tankfill" | "finished";

const ENTRY_TABLES: Record<EntryKind, { table: TableName; key: string; label: string }> = {
  zone: { table: "producer_groups", key: "zone_code", label: "Zone (e.g. Z01)" },
  producer: { table: "producers", key: "producer_code", label: "Producer (e.g. Z01A1001)" },
  plot: { table: "plots", key: "plot_ref", label: "Plot (e.g. Z01A100101)" },
  packaging: {
    table: "packaging_supplies",
    key: "lot_no",
    label: "Packaging lot (e.g. VRL-2026-1102)",
  },
  tankfill: { table: "mill_stocks", key: "production_lot", label: "Tank fill (e.g. MIL01-01-001)" },
  finished: {
    table: "bottling_packaging",
    key: "finished_lot",
    label: "Finished lot (e.g. L.BIO.26001)",
  },
};

const eq = (a: unknown, b: unknown) =>
  String(a ?? "")
    .trim()
    .toLowerCase() ===
  String(b ?? "")
    .trim()
    .toLowerCase();
const find = (db: AnyDb, t: TableName, k: string, v: unknown) =>
  (db[t] ?? []).find((r: any) => eq(r[k], v));

type OutRow = {
  lot: string;
  consignee: string;
  date: string;
  qty: string;
  shipment: string;
};

function downstreamLots(kind: EntryKind, code: string, db: AnyDb): string[] {
  const lots = new Set<string>();
  const addFinished = (fl: unknown) => {
    if (fl) lots.add(String(fl));
  };
  const bioLots = new Set<string>();
  const addBio = (v: unknown) => {
    if (v) bioLots.add(String(v));
  };

  if (kind === "finished") {
    const p = find(db, "bottling_packaging", "finished_lot", code);
    if (p) addFinished(p.finished_lot);
  } else if (kind === "packaging") {
    const sup = find(db, "packaging_supplies", "lot_no", code);
    if (sup)
      for (const b of db.bottling_packaging ?? [])
        if (eq(b.packaging_supply_ref, sup.lot_no)) addFinished(b.finished_lot);
  } else {
    /* upstream entry → resolve to reception BIO lots */
    const bioReceptions = new Set<string>();
    const plots = new Set<string>();
    const producers = new Set<string>();

    if (kind === "zone") {
      for (const g of db.producer_groups ?? [])
        if (eq(g.zone_code, code))
          for (const p of db.producers ?? [])
            if (eq(p.group_ref, g.group_code)) producers.add(String(p.producer_code));
    } else if (kind === "producer") producers.add(code);
    else if (kind === "plot") {
      const pl = find(db, "plots", "plot_ref", code);
      if (pl) producers.add(String(pl.producer_ref));
      plots.add(code);
    } else if (kind === "tankfill") {
      const fill = find(db, "mill_stocks", "production_lot", code);
      if (fill) addBio(fill.bio_lot);
    }

    for (const pr of producers) {
      for (const pl of db.plots ?? []) if (eq(pl.producer_ref, pr)) plots.add(String(pl.plot_ref));
    }
    for (const ol of db.olive_receptions ?? []) {
      if (plots.has(String(ol.plot_ref)) || producers.has(String(ol.producer_ref)))
        bioReceptions.add(String(ol.bio_lot));
    }
    for (const b of bioReceptions) addBio(b);
    /* tank fills carry the bio lot too */
    for (const m of db.mill_stocks ?? [])
      if (bioReceptions.has(String(m.bio_lot))) addBio(m.bio_lot);
  }

  /* bio lots → finished lots via the whole chain */
  for (const bio of bioLots) {
    const recep = (db.bottling_receptions ?? []).find((r: any) => eq(r.origin_lot, bio));
    const blend =
      recep &&
      (db.blending_filtrations ?? []).find((r: any) => eq(r.blended_lot, recep.reception_lot));
    const pack =
      blend &&
      (db.bottling_packaging ?? []).find((r: any) => eq(r.filtered_lot, blend.filtered_lot));
    if (pack) addFinished(pack.finished_lot);
  }
  return [...lots];
}

function shipmentsFor(finished: string[], db: AnyDb): OutRow[] {
  const out: OutRow[] = [];
  for (const fl of finished) {
    const pack = find(db, "bottling_packaging", "finished_lot", fl);
    const customers = db.customers ?? [];
    const cois = (db.coi_certificates ?? []).filter((c: any) => eq(c.finished_lot, fl));
    const direct = (db.export_shipments ?? []).filter((e: any) => eq(e.finished_lot, fl));
    const pallets = (db.shipment_pallets ?? []).filter((p: any) => eq(p.finished_lot, fl));
    const codes = new Set<string>();
    for (const e of direct) codes.add(String(e.shipment_code ?? e.container_no ?? "—"));
    for (const p of pallets) codes.add(String(p.shipment_code));
    for (const e of direct) {
      const consignee = customers.find((c: any) => eq(c.code, e.consignee_ref)) ?? customers[0];
      out.push({
        lot: fl,
        consignee: String(consignee?.legal_name ?? e.destination ?? "—"),
        date: String(e.load_date ?? "—"),
        qty: `${e.bottles_shipped ?? pack?.bottles ?? "—"} bottles`,
        shipment: String(e.shipment_code ?? e.container_no ?? "—"),
      });
    }
    for (const p of pallets) {
      if (direct.some((e: any) => eq(e.shipment_code, p.shipment_code))) continue;
      const ship = (db.export_shipments ?? []).find((e: any) =>
        eq(e.shipment_code, p.shipment_code),
      );
      const consignee = customers.find((c: any) => eq(c.code, ship?.consignee_ref)) ?? customers[0];
      out.push({
        lot: fl,
        consignee: String(consignee?.legal_name ?? ship?.destination ?? "—"),
        date: String(ship?.load_date ?? "—"),
        qty: `${p.cartons_count ?? "—"} cartons`,
        shipment: String(p.shipment_code),
      });
    }
    if (!out.some((o: any) => o.lot === fl) && cois.length)
      out.push({
        lot: fl,
        consignee: String(cois[0].importer ?? "—"),
        date: "—",
        qty: String(cois[0].qty_weight ?? "—"),
        shipment: String(cois[0].coi_no ?? "—"),
      });
  }
  return out;
}

export function DownstreamTrace() {
  const [kind, setKind] = useState<EntryKind>("finished");
  const [code, setCode] = useState("");
  const [options, setOptions] = useState<string[]>([]);
  const [rows, setRows] = useState<OutRow[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const entry = ENTRY_TABLES[kind];

  useEffect(() => {
    let alive = true;
    listRows(entry.table)
      .then((rs: any) => {
        if (!alive) return;
        setOptions([
          ...new Set<string>(rs.map((r: any) => String(r[entry.key] ?? "")).filter(Boolean)),
        ]);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [entry.table, entry.key]);

  const run = async () => {
    setSearched(true);
    setLoading(true);
    const all = await Promise.all(TABLES.map((t: any) => listRows(t).catch(() => [] as AnyRow[])));
    const db = Object.fromEntries(TABLES.map((t: any, i: any) => [t, all[i]])) as AnyDb;
    const lots = downstreamLots(kind, code, db);
    setRows(lots.length ? shipmentsFor(lots, db) : []);
    setLoading(false);
    if (!lots.length)
      toast.error("No downstream lots found", { description: `Nothing linked to “${code}”.` });
  };

  const lotsCount = useMemo(() => rows?.length ?? 0, [rows]);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
      <p className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <ArrowDownToLine className="h-3.5 w-3.5" /> Downstream traceability — recall simulation
        (OLEOTrace)
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Pick an upstream entry point → get every shipment, consignee and quantity it reached.
      </p>
      <form
        className="mt-4 flex flex-wrap items-center gap-2"
        onSubmit={(e: any) => {
          e.preventDefault();
          run();
        }}
      >
        <Select
          value={kind}
          onValueChange={(v: any) => {
            setKind(v as EntryKind);
            setRows(null);
            setSearched(false);
            setCode("");
          }}
        >
          <SelectTrigger className="h-10 w-56 rounded-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="zone">Zone</SelectItem>
            <SelectItem value="producer">Producer</SelectItem>
            <SelectItem value="plot">Plot</SelectItem>
            <SelectItem value="packaging">Packaging supplier lot</SelectItem>
            <SelectItem value="tankfill">Tank fill (production lot)</SelectItem>
            <SelectItem value="finished">Finished lot</SelectItem>
          </SelectContent>
        </Select>
        <Select value={code} onValueChange={setCode}>
          <SelectTrigger className="h-10 w-64 rounded-full">
            <SelectValue placeholder={entry.label} />
          </SelectTrigger>
          <SelectContent>
            {options.map((o: any) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          value={code}
          onChange={(e: any) => setCode(e.target.value)}
          placeholder={entry.label}
          className="hidden h-10 rounded-full"
        />
        <Button type="submit" size="sm" className="h-10 rounded-full px-5" disabled={!code.trim()}>
          <Search className="h-4 w-4" /> Trace downstream
        </Button>
      </form>

      {loading && <p className="mt-4 text-sm text-muted-foreground">Tracing…</p>}
      {searched && !loading && rows !== null && (
        <div className="mt-4 overflow-hidden rounded-xl border border-border bg-card">
          {lotsCount === 0 ? (
            <p className="px-5 py-6 text-center text-sm text-muted-foreground">
              No shipment reached from “{code}”.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-surface-2 text-left">
                  {["Finished lot", "Shipment", "Consignee", "Date", "Qty", "Result"].map(
                    (h: any) => (
                      <th
                        key={h}
                        className="whitespace-nowrap px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r: any, i: any) => (
                  <tr key={i} className="transition hover:bg-surface-2/60">
                    <td className="px-4 py-2.5 font-mono text-xs">{r.lot}</td>
                    <td className="px-4 py-2.5 font-mono text-xs">{r.shipment}</td>
                    <td className="px-4 py-2.5">{r.consignee}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{r.date}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{r.qty}</td>
                    <td className="px-4 py-2.5">
                      <StatusPill tone="ok">Traced</StatusPill>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
