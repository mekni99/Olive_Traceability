import { useEffect, useState } from "react";
import { listRows, store } from "@/lib/db";
import { STEPS, TABLES, type Row, type TableName } from "@/lib/traceability";

/* Unified audit view — aggregates every register table into flat records
   for the dashboard KPIs, supply-chain flow and audit table. */

export type AuditStatus = "Conforme" | "Pending" | "Hold";

export type AuditRecord = {
  table: TableName;
  slug: string;
  stepLabel: string;
  id: string;
  lot: string;
  qty: string;
  date: string;
  status: AuditStatus;
  row: Row;
};

const STATUS_KEYS = [
  "quality_decision",
  "status",
  "verdict",
  "release_status",
  "quality_status",
  "separation_status",
  "pl_status",
  "inv_status",
];

export function normStatus(v: unknown): AuditStatus {
  const s = String(v ?? "").toLowerCase();
  if (/hold|reject|non.?conform|alert|refus/.test(s)) return "Hold";
  if (/pending|review|await|attente|contrôle|inspection/.test(s)) return "Pending";
  return "Conforme";
}

function pick(row: Row, pred: (k: string) => boolean): string {
  for (const [k, v] of Object.entries(row)) {
    if (pred(k) && v != null && String(v).trim() !== "") return String(v);
  }
  return "—";
}

const ID_RE = /(_no|_id|_ref|number|reference|code|^id$)/i;
const LOT_RE = /(lot|finished_lot|bio_lot|linked_lot)/i;
const QTY_RE = /(kg|liter|litre|bottle|carton|qty|quantity|volume|mass)/i;
const DATE_RE = /(date|datetime|time|timestamp)/i;

export function toAuditRecord(table: TableName, row: Row): AuditRecord {
  const spec = STEPS.find((s) => s.table === table);
  const statusKey = STATUS_KEYS.find((k) => row[k] != null && String(row[k]).trim() !== "");
  return {
    table,
    slug: spec?.slug ?? table,
    stepLabel: spec ? `${spec.step} · ${spec.title}` : table,
    id: pick(row, (k) => ID_RE.test(k) && !LOT_RE.test(k)),
    lot: pick(row, (k) => LOT_RE.test(k)),
    qty: pick(row, (k) => QTY_RE.test(k)),
    date: pick(row, (k) => DATE_RE.test(k)),
    status: statusKey ? normStatus(row[statusKey]) : "Conforme",
    row,
  };
}

const RANK: Record<AuditStatus, number> = { Conforme: 0, Pending: 1, Hold: 2 };
export const worstStatus = (list: AuditStatus[]): AuditStatus =>
  list.reduce<AuditStatus>((w, s) => (RANK[s] > RANK[w] ? s : w), "Conforme");

export function useAuditData() {
  const [records, setRecords] = useState<AuditRecord[] | null>(null);
  useEffect(() => {
    let alive = true;
    Promise.all(TABLES.map((t) => store.list(t).catch(() => [] as Row[]))).then((all) => {
      if (!alive) return;
      const out: AuditRecord[] = [];
      TABLES.forEach((t, i) => {
        for (const row of all[i]) out.push(toAuditRecord(t, row));
      });
      setRecords(out);
    });
    return () => {
      alive = false;
    };
  }, []);
  return records;
}

export { listRows };
