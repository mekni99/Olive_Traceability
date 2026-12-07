import { useTable } from "@/lib/db";
import type { Field, Row } from "@/lib/traceability";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function FieldInput({
  field,
  value,
  onChange,
}: {
  field: Field;
  value: string | boolean;
  onChange: (v: string | boolean, refRow?: Row) => void;
}) {
  const { rows: refRows } = useTable(field.type === "ref" ? field.refTable : null);
  const ring = "bg-surface-2 focus-visible:ring-olive/40 focus:ring-olive/40";

  if (field.type === "checkbox") {
    return (
      <label
        className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
          value === true
            ? "border-olive/50 bg-olive/10 text-foreground"
            : "border-border bg-surface-2 hover:border-olive/40"
        }`}
      >
        <Checkbox checked={Boolean(value)} onCheckedChange={(v) => onChange(Boolean(v))} />
        <span>{field.label}</span>
      </label>
    );
  }

  const label = (
    <span className="block text-xs font-medium">
      {field.label}
      {field.compute && (
        <span className="ml-1.5 rounded bg-muted px-1 py-px align-middle font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
          auto
        </span>
      )}
      {field.note && (
        <span className="mt-0.5 block text-[10.5px] font-normal text-muted-foreground">
          {field.note}
        </span>
      )}
    </span>
  );

  if (field.type === "textarea") {
    return (
      <label className="block md:col-span-2">
        {label}
        <Textarea
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className={`mt-1.5 min-h-24 rounded-xl ${ring}`}
        />
      </label>
    );
  }
  if (field.type === "select" || field.type === "ref") {
    const options =
      field.type === "select"
        ? (field.options ?? [])
        : [...new Set(refRows.map((r) => String(r[field.refKey!] ?? "")).filter(Boolean))];
    const current = String(value ?? "");
    return (
      <label className="block">
        {label}
        <Select
          value={current}
          onValueChange={(v) =>
            onChange(
              v,
              field.type === "ref"
                ? refRows.find((r) => String(r[field.refKey!]) === v)
                : undefined,
            )
          }
        >
          <SelectTrigger className={`mt-1.5 rounded-xl ${ring}`}>
            <SelectValue
              placeholder={
                field.type === "ref"
                  ? options.length
                    ? "Select a record…"
                    : `No record yet in ${field.refTable}`
                  : (field.placeholder ?? "Select…")
              }
            />
          </SelectTrigger>
          <SelectContent>
            {current && !options.includes(current) && (
              <SelectItem value={current}>{current} (unknown)</SelectItem>
            )}
            {options.map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
    );
  }
  return (
    <label className="block">
      {label}
      <Input
        type={field.type ?? "text"}
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder ?? (field.compute ? "generated automatically" : undefined)}
        className={`mt-1.5 rounded-xl ${ring} ${field.compute ? "font-mono" : ""}`}
      />
    </label>
  );
}
