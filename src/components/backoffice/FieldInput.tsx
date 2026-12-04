import { useTable } from "@/lib/db";
import type { Field } from "@/lib/traceability";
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
  onChange: (v: string | boolean) => void;
}) {
  const { rows: refRows } = useTable(field.type === "ref" ? field.refTable : null);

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
        {field.label}
      </label>
    );
  }
  const label = <span className="text-xs font-medium">{field.label}</span>;
  if (field.type === "textarea") {
    return (
      <label className="block md:col-span-2">
        {label}
        <Textarea
          value={String(value ?? "")}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          className="mt-1.5 min-h-24 rounded-xl bg-surface-2 focus-visible:ring-olive/40"
        />
      </label>
    );
  }
  if (field.type === "select") {
    return (
      <label className="block">
        {label}
        <Select value={String(value ?? "")} onValueChange={onChange}>
          <SelectTrigger className="mt-1.5 rounded-xl bg-surface-2 focus:ring-olive/40">
            <SelectValue placeholder={field.placeholder ?? "Select…"} />
          </SelectTrigger>
          <SelectContent>
            {(field.options ?? []).map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </label>
    );
  }
  if (field.type === "ref") {
    const options = refRows.map((r) => String(r[field.refKey!] ?? "")).filter(Boolean);
    return (
      <label className="block">
        {label}
        <Select value={String(value ?? "")} onValueChange={onChange}>
          <SelectTrigger className="mt-1.5 rounded-xl bg-surface-2 focus:ring-olive/40">
            <SelectValue placeholder="Select a record…" />
          </SelectTrigger>
          <SelectContent>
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
        placeholder={field.placeholder}
        className="mt-1.5 rounded-xl bg-surface-2 focus-visible:ring-olive/40"
      />
    </label>
  );
}
