import { useCallback, useEffect, useState } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SEED, type Row, type TableName } from "@/lib/traceability";

/*
 * Storage layer for the traceability records.
 *
 * - If VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are set, records are read from
 *   and written to Supabase (see supabase/schema.sql for the DDL).
 * - Otherwise a localStorage-backed store seeded with the ISQL L.BIO.26001
 *   dossier is used, so the app works fully offline/demo.
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const usingSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY);

/* v2: OLEOTrace alignment (new tables + renamed/numeric fields). */
const LS_KEY = "veritrace-traceability-db-v2";

interface Store {
  list(table: TableName): Promise<Row[]>;
  insert(table: TableName, row: Row): Promise<void>;
  update(table: TableName, original: Row, row: Row): Promise<void>;
  remove(table: TableName, row: Row): Promise<void>;
}

const sameRow = (a: Row, b: Row) => JSON.stringify(a) === JSON.stringify(b);

function seedClone(): Record<TableName, Row[]> {
  return JSON.parse(JSON.stringify(SEED));
}

class LocalStore implements Store {
  private read(): Record<TableName, Row[]> {
    if (typeof window === "undefined") return seedClone();
    try {
      const raw = window.localStorage.getItem(LS_KEY);
      if (!raw) return seedClone();
      const parsed = JSON.parse(raw) as Partial<Record<TableName, Row[]>>;
      const base = seedClone();
      for (const t of Object.keys(base) as TableName[]) base[t] = parsed[t] ?? base[t];
      return base;
    } catch {
      return seedClone();
    }
  }
  private write(db: Record<TableName, Row[]>) {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(LS_KEY, JSON.stringify(db));
  }
  async list(table: TableName) {
    return this.read()[table];
  }
  async insert(table: TableName, row: Row) {
    const db = this.read();
    db[table] = [...db[table], row];
    this.write(db);
  }
  async update(table: TableName, original: Row, row: Row) {
    const db = this.read();
    db[table] = db[table].map((r) => (sameRow(r, original) ? row : r));
    this.write(db);
  }
  async remove(table: TableName, row: Row) {
    const db = this.read();
    const idx = db[table].findIndex((r) => sameRow(r, row));
    if (idx >= 0) db[table] = db[table].filter((_, i) => i !== idx);
    this.write(db);
  }
}

class SupabaseStore implements Store {
  constructor(private client: SupabaseClient) {}
  async list(table: TableName) {
    const { data, error } = await this.client.from(table).select("*");
    if (error) throw error;
    return (data ?? []) as Row[];
  }
  async insert(table: TableName, row: Row) {
    const clean = Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v === "" ? null : v]));
    const { error } = await this.client.from(table).insert(clean);
    if (error) throw error;
  }
  async update(table: TableName, original: Row, row: Row) {
    const id = original.id ?? row.id;
    if (id == null) throw new Error("Cannot update a row without id in Supabase");
    const clean = Object.fromEntries(
      Object.entries(row)
        .filter(([k]) => k !== "id")
        .map(([k, v]) => [k, v === "" ? null : v]),
    );
    const { error } = await this.client
      .from(table)
      .update(clean)
      .eq("id", id as string);
    if (error) throw error;
  }
  async remove(table: TableName, row: Row) {
    if (row.id == null) throw new Error("Cannot delete a row without id in Supabase");
    const { error } = await this.client
      .from(table)
      .delete()
      .eq("id", row.id as string);
    if (error) throw error;
  }
}

export const store: Store = usingSupabase
  ? new SupabaseStore(createClient(SUPABASE_URL!, SUPABASE_KEY!))
  : new LocalStore();

export const listRows = (table: TableName) => store.list(table);

export function useTable(table: TableName | null | undefined) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!table) {
      setRows([]);
      setLoading(false);
      return;
    }
    try {
      setRows(await store.list(table));
    } catch (e) {
      console.error(`Failed to load ${table}`, e);
    } finally {
      setLoading(false);
    }
  }, [table]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = useCallback(
    async (row: Row) => {
      if (!table) return;
      await store.insert(table, row);
      await refresh();
    },
    [table, refresh],
  );

  const edit = useCallback(
    async (original: Row, row: Row) => {
      if (!table) return;
      await store.update(table, original, row);
      await refresh();
    },
    [table, refresh],
  );

  const remove = useCallback(
    async (row: Row) => {
      if (!table) return;
      await store.remove(table, row);
      await refresh();
    },
    [table, refresh],
  );

  return { rows, add, edit, remove, loading, refresh };
}
