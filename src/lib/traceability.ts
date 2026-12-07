import {
  BadgeCheck,
  Boxes,
  Bug,
  Building2,
  Contact,
  Container,
  Cog,
  Cylinder,
  Droplets,
  Factory,
  FileCheck2,
  Filter,
  FlaskConical,
  Gauge,
  GlassWater,
  Handshake,
  LayoutDashboard,
  Layers,
  ListChecks,
  MapPin,
  Network,
  Package,
  PackageCheck,
  PackageOpen,
  Recycle,
  Route as RouteIcon,
  Scale,
  Ship,
  ShieldCheck,
  ShoppingBag,
  SprayCan,
  Sprout,
  Stethoscope,
  Tractor,
  Truck,
  Users,
  Warehouse,
  Wheat,
  Wrench,
  QrCode,
  type LucideIcon,
} from "lucide-react";

/* ------------------------------------------------------------------ types */

export const TABLES = [
  "olive_receptions",
  "purge_attestations",
  "trituration_logs",
  "mill_stocks",
  "tank_wash_certs",
  "bulk_loadings",
  "bottling_receptions",
  "blending_filtrations",
  "bottling_packaging",
  "coi_certificates",
  "export_shipments",
  "lab_analyses",
  "company_certificates",
  /* OLEOTrace alignment — 25 new tables */
  "producer_groups",
  "producers",
  "plots",
  "farming_operations",
  "intermediaries",
  "harvest_lots",
  "carriers",
  "transports",
  "transport_lots",
  "reception_items",
  "mills",
  "machines",
  "trituration_inputs",
  "trituration_process",
  "oil_production",
  "tanks",
  "packaging_supplies",
  "customers",
  "shipment_pallets",
  "cleaning_logs",
  "hygiene_controls",
  "pest_control",
  "maintenance_logs",
  "staff_medical",
  "water_quality",
] as const;
export type TableName = (typeof TABLES)[number];

export type Row = Record<string, string | number | boolean | null>;
export type Values = Record<string, string | boolean>;
export type Db = Partial<Record<TableName, Row[]>>;

export type Role = "admin" | "amont" | "huilerie" | "exploitation" | "production" | "logistique";
export const ROLES: { id: Role; label: string; hint: string; added?: boolean }[] = [
  { id: "admin", label: "Admin", hint: "All steps & records" },
  { id: "amont", label: "Amont (groupement)", hint: "Steps 0.1–0.4 — OLEOTrace", added: true },
  { id: "huilerie", label: "Huilerie (mill)", hint: "Steps 0.1–06 + annexes A/B + hygiene" },
  { id: "exploitation", label: "Exploitation", hint: "Steps 07–08.1 + lab + hygiene" },
  { id: "production", label: "Production", hint: "Steps 08.1–09 bottling" },
  { id: "logistique", label: "Logistique", hint: "Annexe C + step 10" },
];

export type FieldType =
  "text" | "number" | "date" | "time" | "textarea" | "checkbox" | "select" | "ref";

/** "new" = field to create · "changed" = existing field whose type or source changes (OLEOTrace). */
export type Mark = "new" | "changed";

export type Field = {
  key: string;
  label: string;
  type?: FieldType;
  placeholder?: string;
  options?: string[];
  refTable?: TableName;
  refKey?: string;
  mark?: Mark;
  /** Short explanation shown under the label (source, former key, guide sheet…). */
  note?: string;
  /** Renders a sub-heading before this field in the form. */
  section?: string;
  /** Only shown when another field has one of these values. */
  showWhen?: { key: string; in: string[] };
  /** Generated value (composite codes, balances). Recomputed on every change. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  compute?: (v: any, db: any) => string;
  /** For ref fields: copy columns of the selected row into this form ({ target: sourceColumn }). */
  fill?: Record<string, string>;
};

export type Check = { level: "error" | "warn"; msg: string };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type CheckCtx = { db: any; editing: Row | null };

export type Group = "Upstream" | "Chain" | "Annexes" | "Records" | "Hygiene" | "Reference";

export type StepSpec = {
  slug: string;
  step: string;
  title: string;
  table: TableName | null;
  roles: Role[];
  icon: LucideIcon;
  group: Group;
  description: string;
  fields: Field[];
  listColumns: string[];
  qrFrom?: string;
  /** "new" = whole step added by the OLEOTrace alignment · "extended" = existing step with added attributes. */
  mark?: "new" | "extended";
  /** OLEOTrace guide sheet(s). */
  guide?: string;
  /** Tables loaded while the form is open (for compute + checks). */
  needs?: TableName[];
  /** Automatic controls (section 7 of the OLEOTrace alignment). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  checks?: (v: any, ctx: CheckCtx) => Check[];
};

const f = (
  key: string,
  label: string,
  type: FieldType = "text",
  extra?: Partial<Field>,
): Field => ({ key, label, type, ...extra });
const nf = (key: string, label: string, type: FieldType = "text", extra?: Partial<Field>) =>
  f(key, label, type, { mark: "new", ...extra });
const cf = (key: string, label: string, type: FieldType, note: string, extra?: Partial<Field>) =>
  f(key, label, type, { mark: "changed", note, ...extra });
const ref = (refTable: TableName, refKey: string) => ({ refTable, refKey });

/* ---------------------------------------------------------------- helpers */

const s = (v: Values, k: string) => String(v[k] ?? "").trim();
const n = (v: Values | Row, k: string) => {
  const x = Number(String(v[k] ?? "").replace(",", "."));
  return Number.isFinite(x) ? x : 0;
};
const has = (v: Values, ...ks: string[]) => ks.every((k) => s(v, k) !== "");
const ddmm = (d: string) => {
  const m = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? (m[3] ?? "") + (m[2] ?? "") : "";
};
const pad = (x: string, w: number) => (x ? x.padStart(w, "0") : "");
const eq = (a: unknown, b: unknown) =>
  String(a ?? "")
    .trim()
    .toLowerCase() ===
  String(b ?? "")
    .trim()
    .toLowerCase();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const find = (db: Db, t: TableName, k: string, val: unknown): any =>
  (db[t] ?? []).find((r) => eq(r[k], val));
const dayDiff = (a: string, b: string) => {
  const da = Date.parse(a);
  const dbb = Date.parse(b);
  return Number.isFinite(da) && Number.isFinite(dbb) ? Math.round((dbb - da) / 86_400_000) : NaN;
};
const round = (x: number) => String(Math.round(x * 100) / 100);
const notEditing = (editing: Row | null) => (r: Row) =>
  !editing || JSON.stringify(r) !== JSON.stringify(editing);

export const isAdded = (spec: StepSpec, field: Field) => spec.mark === "new" || !!field.mark;
export const addedCount = (spec: StepSpec) =>
  spec.mark === "new" ? spec.fields.length : spec.fields.filter((x) => x.mark).length;

/* ------------------------------------------------------------- step specs */

const ALL_MILL: Role[] = ["huilerie"];
const UPSTREAM: Role[] = ["amont", "huilerie"];
const LAB_ROLES: Role[] = ["admin", "huilerie", "exploitation"];
const HYGIENE: Role[] = ["huilerie", "exploitation"];
const millRef = () => nf("mill_ref", "Mill", "ref", ref("mills", "mill_ref"));

export const STEPS: StepSpec[] = [
  /* ======================= UPSTREAM — OLEOTrace 0.1 → 0.4 ======================= */
  {
    slug: "producer-groups",
    step: "Step 0.1",
    title: "Producer groups & zones",
    table: "producer_groups",
    roles: UPSTREAM,
    icon: Network,
    group: "Upstream",
    mark: "new",
    guide: "P01",
    description: "Geographic zones and producer groups (groupements) — entered before the season.",
    fields: [
      f("group_code", "Group code", "text", {
        placeholder: "Z01A",
        note: "zone + group letter — parent of every producer code",
      }),
      f("group_name", "Group name", "text", { placeholder: "Groupement BIO Bir Ali" }),
      f("zone_code", "Zone code", "text", { placeholder: "Z01" }),
      f("zone_name", "Zone name", "text", { placeholder: "Sfax — Bir Ali" }),
      f("address", "Address", "text"),
    ],
    listColumns: ["group_code", "group_name", "zone_code", "zone_name"],
  },
  {
    slug: "producers-plots",
    step: "Step 0.1",
    title: "Producers",
    table: "producers",
    roles: UPSTREAM,
    icon: Users,
    group: "Upstream",
    mark: "new",
    guide: "P01",
    description: "Producer identity, group membership and organic certificate (EU 2018/848).",
    fields: [
      f("producer_code", "Producer code", "text", {
        note: "generated: group code + order no. (e.g. Z01A1001)",
        compute: (v) =>
          has(v, "group_ref", "order_no") ? s(v, "group_ref") + pad(s(v, "order_no"), 4) : "",
      }),
      f("last_name", "Last name"),
      f("first_name", "First name"),
      f("order_no", "Order no.", "number", { placeholder: "1001" }),
      f("group_ref", "Producer group", "ref", ref("producer_groups", "group_code")),
      f("address", "Address"),
      f("campaign", "Season", "text", { placeholder: "2026/2027" }),
      f("bio_cert_no", "BIO cert. no.", "text", {
        section: "Organic certification (bio)",
        placeholder: "CERT-BIO-2026-884",
      }),
      f("certifier", "Certifying body", "text", { placeholder: "Ecocert (TN-BIO-001)" }),
      f("cert_valid_to", "Certificate valid to", "date"),
      f("conversion_status", "Conversion status", "select", {
        options: ["Organic", "In conversion"],
      }),
    ],
    listColumns: [
      "producer_code",
      "last_name",
      "first_name",
      "group_ref",
      "cert_valid_to",
      "conversion_status",
    ],
  },
  {
    slug: "plots",
    step: "Step 0.1",
    title: "Plots (orchards)",
    table: "plots",
    roles: UPSTREAM,
    icon: MapPin,
    group: "Upstream",
    mark: "new",
    guide: "P02",
    description: "Orchard characteristics, varieties, surroundings and organic status per plot.",
    fields: [
      f("plot_ref", "Plot reference", "text", {
        note: "generated: producer code + plot no. (2 digits, max 99)",
        compute: (v) =>
          has(v, "producer_ref", "plot_no") ? s(v, "producer_ref") + pad(s(v, "plot_no"), 2) : "",
      }),
      f("plot_no", "Plot no.", "number", { placeholder: "1" }),
      f("producer_ref", "Producer", "ref", ref("producers", "producer_code")),
      f("area_ha", "Area (ha)", "number"),
      f("trees_count", "Number of trees", "number"),
      f("variety", "Variety", "text", { placeholder: "Chemlali" }),
      f("variety_pct", "Variety share (%)", "number"),
      f("plant_supplier", "Plant supplier"),
      f("planting_age_years", "Planting age (years)", "number"),
      f("responsible", "Plot responsible"),
      f("adjacent_crops", "Adjacent crops", "textarea"),
      f("intercrops", "Intercrops", "textarea"),
      f("bio_status", "Plot BIO status", "text", {
        section: "Organic status (bio)",
        placeholder: "Certified organic (100 %)",
      }),
      f("conversion_end_date", "Conversion end date", "date"),
      f("gps", "GPS coordinates", "text", { placeholder: "34.7406 N, 10.1012 E" }),
    ],
    listColumns: ["plot_ref", "producer_ref", "area_ha", "variety", "bio_status"],
  },
  {
    slug: "farming-operations",
    step: "Step 0.2",
    title: "Organic farming operations",
    table: "farming_operations",
    roles: UPSTREAM,
    icon: Sprout,
    group: "Upstream",
    mark: "new",
    guide: "E01",
    description: "Every intervention of the season per plot — to be entered before harvest.",
    fields: [
      f("plot_ref", "Plot", "ref", ref("plots", "plot_ref")),
      f("op_type", "Operation type", "select", {
        options: ["Soil work", "Irrigation", "Fertilisation", "Phytosanitary treatment", "Pruning"],
      }),
      f("op_no", "Operation no.", "number"),
      f("op_date", "Operation date", "date"),
      f("operator", "Operator"),
      f("technique", "Technique", "text", {
        section: "Operation details",
        showWhen: { key: "op_type", in: ["Soil work"] },
      }),
      f("irrigation_mode", "Irrigation mode", "text", {
        section: "Operation details",
        showWhen: { key: "op_type", in: ["Irrigation"] },
      }),
      f("water_origin", "Water origin", "text", {
        showWhen: { key: "op_type", in: ["Irrigation"] },
      }),
      f("frequency", "Frequency", "text", { showWhen: { key: "op_type", in: ["Irrigation"] } }),
      f("fertilizer_nature", "Fertilizer nature", "text", {
        section: "Operation details",
        showWhen: { key: "op_type", in: ["Fertilisation"] },
      }),
      f("treatment_object", "Treatment target", "text", {
        section: "Operation details",
        showWhen: { key: "op_type", in: ["Phytosanitary treatment"] },
      }),
      f("product", "Product", "text", {
        showWhen: { key: "op_type", in: ["Phytosanitary treatment"] },
      }),
      f("active_substance", "Active substance", "text", {
        showWhen: { key: "op_type", in: ["Phytosanitary treatment"] },
      }),
      f("dose", "Dose", "text", {
        showWhen: {
          key: "op_type",
          in: ["Irrigation", "Fertilisation", "Phytosanitary treatment"],
        },
      }),
      f("application_mode", "Application mode", "text", {
        showWhen: { key: "op_type", in: ["Fertilisation", "Phytosanitary treatment"] },
      }),
      f("supplier", "Supplier", "text", {
        showWhen: { key: "op_type", in: ["Fertilisation", "Phytosanitary treatment"] },
      }),
      f("storage_conditions", "Storage conditions", "text", {
        showWhen: { key: "op_type", in: ["Fertilisation", "Phytosanitary treatment"] },
      }),
      f("product_acquisition_date", "Product acquisition date", "date", {
        showWhen: { key: "op_type", in: ["Fertilisation", "Phytosanitary treatment"] },
      }),
      f("authorized_input", "Input authorised in organic farming (bio)", "checkbox", {
        showWhen: { key: "op_type", in: ["Phytosanitary treatment"] },
      }),
      f("pre_harvest_days", "Pre-harvest interval (days, bio)", "number", {
        showWhen: { key: "op_type", in: ["Phytosanitary treatment"] },
      }),
      f("pruning_type", "Pruning type", "text", {
        section: "Operation details",
        showWhen: { key: "op_type", in: ["Pruning"] },
      }),
    ],
    listColumns: ["plot_ref", "op_type", "op_date", "operator"],
    checks: (v) =>
      s(v, "op_type") === "Phytosanitary treatment" && v.authorized_input !== true
        ? [
            {
              level: "warn",
              msg: "Input not ticked as authorised in organic farming (EU 2018/848, Annex II).",
            },
          ]
        : [],
  },
  {
    slug: "harvest",
    step: "Step 0.3",
    title: "Harvest lots",
    table: "harvest_lots",
    roles: UPSTREAM,
    icon: Tractor,
    group: "Upstream",
    mark: "new",
    guide: "R01",
    description:
      "One harvest lot = olives of one plot picked on the same day. Several pickings give several lots.",
    fields: [
      f("harvest_lot", "Harvest lot", "text", {
        note: "generated: plot reference + ddmm",
        compute: (v) =>
          has(v, "plot_ref", "harvest_date") ? s(v, "plot_ref") + ddmm(s(v, "harvest_date")) : "",
      }),
      f("plot_ref", "Plot", "ref", ref("plots", "plot_ref")),
      f(
        "intermediary_ref",
        "Intermediary (if bought via one)",
        "ref",
        ref("intermediaries", "code"),
      ),
      f("harvest_date", "Harvest date", "date"),
      f("qty_kg", "Quantity (kg)", "number"),
      f("harvest_mode", "Harvest mode", "select", {
        options: ["Beating (gaulage)", "Comb", "Hand", "Mechanical"],
      }),
      f("harvest_conditions", "Harvest conditions"),
      f("farm_storage_days", "Farm storage (days)", "number"),
      f("farm_storage_conditions", "Farm storage conditions"),
      f("operator", "Operator"),
    ],
    listColumns: ["harvest_lot", "plot_ref", "harvest_date", "qty_kg", "harvest_mode"],
  },
  {
    slug: "intermediaries",
    step: "Step 0.3",
    title: "Intermediaries",
    table: "intermediaries",
    roles: UPSTREAM,
    icon: Handshake,
    group: "Upstream",
    mark: "new",
    guide: "R01",
    description:
      "Suppliers without plot data. Zone, group and harvest date are filled when known, else left empty.",
    fields: [
      f("code", "Code", "text", { placeholder: "INT-01" }),
      f("name", "Name"),
      f("address", "Address"),
      f("group_ref", "Producer group", "ref", ref("producer_groups", "group_code")),
      f("zone_code", "Zone code"),
    ],
    listColumns: ["code", "name", "group_ref", "zone_code"],
  },
  {
    slug: "transport",
    step: "Step 0.4",
    title: "Olive transports",
    table: "transports",
    roles: UPSTREAM,
    icon: Truck,
    group: "Upstream",
    mark: "new",
    guide: "A01",
    description:
      "Carrier identity and delivery to the mill. One truck can carry several harvest lots.",
    fields: [
      f("transport_ref", "Transport ref.", "number", { note: "incremented by 1 per delivery" }),
      f("carrier_ref", "Carrier", "ref", ref("carriers", "name")),
      f("delivery_date", "Delivery date", "date"),
      f("qty_kg", "Quantity (kg)", "number"),
      f("transport_mode", "Transport mode", "select", { options: ["Crates", "Bulk", "Sacks"] }),
      f("transport_means", "Transport means", "select", {
        options: ["Vehicle", "Trailer", "Truck"],
      }),
      f("plate", "Plate", "text", { placeholder: "100 TU 9100" }),
      f("destination", "Destination mill", "ref", ref("mills", "mill_ref")),
    ],
    listColumns: ["transport_ref", "delivery_date", "carrier_ref", "qty_kg", "plate"],
  },
  {
    slug: "transport-lots",
    step: "Step 0.4",
    title: "Supply lots (lots transported)",
    table: "transport_lots",
    roles: UPSTREAM,
    icon: Layers,
    group: "Upstream",
    mark: "new",
    guide: "A01",
    description: "A supply lot is a harvest lot carried by a given transport (many-to-many).",
    needs: ["harvest_lots", "transports"],
    fields: [
      f("transport_ref", "Transport", "ref", ref("transports", "transport_ref")),
      f("harvest_lot", "Harvest lot", "ref", {
        ...ref("harvest_lots", "harvest_lot"),
        fill: { qty_kg: "qty_kg" },
      }),
      f("qty_kg", "Quantity (kg)", "number"),
      f("supply_lot", "Supply lot", "text", {
        note: 'generated: harvest lot + "-" + transport ref.',
        compute: (v) =>
          has(v, "harvest_lot", "transport_ref")
            ? `${s(v, "harvest_lot")}-${s(v, "transport_ref")}`
            : "",
      }),
    ],
    listColumns: ["supply_lot", "transport_ref", "harvest_lot", "qty_kg"],
    checks: (v, { db }) => {
      const out: Check[] = [];
      const h = find(db, "harvest_lots", "harvest_lot", v.harvest_lot);
      const t = find(db, "transports", "transport_ref", v.transport_ref);
      if (h && t && dayDiff(String(h.harvest_date), String(t.delivery_date)) < 0)
        out.push({
          level: "error",
          msg: "Transport dated before the harvest — the harvest lot must exist before its transport.",
        });
      if (h && n(v, "qty_kg") > n(h, "qty_kg"))
        out.push({ level: "error", msg: `Quantity exceeds the harvest lot (${h.qty_kg} kg).` });
      return out;
    },
  },

  /* ============================ CHAIN 03 → 10 ============================ */
  {
    slug: "olive-reception",
    step: "Step 03",
    title: "BIO olive reception",
    table: "olive_receptions",
    roles: ALL_MILL,
    icon: Wheat,
    group: "Chain",
    mark: "extended",
    guide: "A02",
    description: "Plot check, upstream BIO certificates and weighbridge at the mill.",
    needs: ["producers"],
    fields: [
      f("reception_date", "Reception date", "date"),
      f("reception_time", "Time", "time"),
      f("bio_lot", "BIO lot no.", "text", { placeholder: "BIO-181120260001" }),
      cf("producer_ref", "Producer", "ref", "was farmer_name (text) — P01", {
        ...ref("producers", "producer_code"),
        fill: { bio_cert_no: "bio_cert_no", certifier: "certifier" },
      }),
      cf("plot_ref", "Plot", "ref", "was plot_no (text) — P02", {
        ...ref("plots", "plot_ref"),
        fill: { plot_bio_status: "bio_status", variety: "variety" },
      }),
      cf("plot_bio_status", "Plot BIO status", "text", "read from plots.bio_status"),
      cf("certifier", "Certifying body", "text", "read from producers"),
      cf(
        "bio_cert_no",
        "BIO cert. no. & validity",
        "text",
        "read from producers — validity checked at reception date",
      ),
      f("campaign", "Season", "text", { placeholder: "2026/2027" }),
      f("governorate", "Governorate", "text", { placeholder: "Sfax" }),
      f("delegation", "Delegation", "text", { placeholder: "Bir Ali" }),
      f("variety", "Variety", "text", { placeholder: "Chemlali" }),
      f("olive_state", "Olive condition", "text", { placeholder: "Healthy" }),
      nf("transport_ref", "Transport", "ref", {
        ...ref("transports", "transport_ref"),
        note: "A01",
        fill: { truck_plate: "plate" },
      }),
      nf("intermediary_ref", "Intermediary", "ref", {
        ...ref("intermediaries", "code"),
        note: "R01",
      }),
      f("truck_plate", "Truck plate", "text", { placeholder: "100 TU 9100" }),
      f("truck_full_kg", "Truck full (kg)", "number"),
      f("truck_empty_kg", "Truck empty (kg)", "number"),
      f("net_olives_kg", "Net olives (kg)", "number"),
    ],
    listColumns: [
      "bio_lot",
      "producer_ref",
      "plot_ref",
      "variety",
      "net_olives_kg",
      "reception_date",
    ],
    checks: (v, { db }) => {
      const out: Check[] = [];
      const p = find(db, "producers", "producer_code", v.producer_ref);
      if (
        p &&
        p.cert_valid_to &&
        s(v, "reception_date") &&
        s(v, "reception_date") > String(p.cert_valid_to)
      )
        out.push({
          level: "error",
          msg: `Producer BIO certificate expired on ${p.cert_valid_to} — before the reception date.`,
        });
      if (p && p.conversion_status === "In conversion")
        out.push({
          level: "warn",
          msg: "Producer is in conversion — lot cannot be sold as organic.",
        });
      if (
        has(v, "truck_full_kg", "truck_empty_kg", "net_olives_kg") &&
        n(v, "truck_full_kg") - n(v, "truck_empty_kg") !== n(v, "net_olives_kg")
      )
        out.push({ level: "warn", msg: "Net olives ≠ truck full − truck empty." });
      return out;
    },
  },
  {
    slug: "reception-items",
    step: "Step 03.1",
    title: "Reception items (supply lots received)",
    table: "reception_items",
    roles: ALL_MILL,
    icon: ListChecks,
    group: "Chain",
    mark: "new",
    guide: "A02",
    description:
      "One line per supply lot received — links the reception BIO lot to plots, with reception analyses.",
    needs: ["transport_lots"],
    fields: [
      f("bio_lot", "Reception BIO lot", "ref", ref("olive_receptions", "bio_lot")),
      f("supply_lot", "Supply lot", "ref", {
        ...ref("transport_lots", "supply_lot"),
        fill: { qty_delivered_kg: "qty_kg" },
      }),
      f("qty_delivered_kg", "Qty delivered (kg)", "number"),
      f("maturity_index", "Maturity index", "number", { section: "Reception analyses" }),
      f("acidity_pct", "Acidity (%)", "number"),
      f("oil_content_pct", "Oil content (%)", "number"),
      f("pesticide_screening", "Pesticide screening", "text", { placeholder: "Not detected" }),
      f("impurities_pct", "Impurities (%)", "number"),
      f("moisture_pct", "Moisture (%)", "number"),
      f("oil_loss_pomace_pct", "Oil loss in pomace (%)", "number"),
      f("mill_storage_days", "Mill storage (days)", "number", { section: "Storage at the mill" }),
      f("mill_storage_conditions", "Mill storage conditions"),
    ],
    listColumns: ["bio_lot", "supply_lot", "qty_delivered_kg", "maturity_index", "acidity_pct"],
    checks: (v, { db }) => {
      const t = find(db, "transport_lots", "supply_lot", v.supply_lot);
      return t && n(v, "qty_delivered_kg") > n(t, "qty_kg")
        ? [{ level: "error", msg: `Qty delivered exceeds the supply lot (${t.qty_kg} kg).` }]
        : [];
    },
  },
  {
    slug: "purge-attestation",
    step: "Annexe A",
    title: "Segregation & purge attestation",
    table: "purge_attestations",
    roles: ALL_MILL,
    icon: Recycle,
    group: "Annexes",
    mark: "extended",
    description: "EU 2018/848: line purge with dedicated BIO olives and downgrade of purge oil.",
    fields: [
      f("doc_no", "Document / sheet no.", "text", { placeholder: "NET-TRIT-2026-118" }),
      f("bio_lot", "Linked BIO lot", "ref", { refTable: "olive_receptions", refKey: "bio_lot" }),
      nf("trituration_lot", "Linked trituration lot", "ref", {
        ...ref("trituration_logs", "trituration_lot"),
        note: "links the attestation to the trituration lot",
      }),
      f("intervention_datetime", "Intervention date & time", "text", {
        placeholder: "18/11/2026 — 08:15 to 09:15",
      }),
      f("site", "Production site", "text", { placeholder: "Huilerie Baraka BIO — Bir Ali, Sfax" }),
      f("line_equipment", "Line / equipment", "text", {
        placeholder: "Machine 1 (POLAT) + malaxers 2–5",
      }),
      f("olive_split", "Olive split", "text", {
        placeholder: "5 500 kg : 500 kg purge + 5 000 kg BIO",
      }),
      f("purged_oil", "Downgraded purge oil", "text", { placeholder: "100 kg → tank CONV-04" }),
      f("cp_palox", "Reception zone & dedicated BIO palox", "checkbox"),
      f("cp_cleaning", "Prior mechanical cleaning", "checkbox"),
      f("cp_purge", "Active purge with 500 kg BIO olives", "checkbox"),
      f("cp_downgrade", "Purge oil downgraded to conventional", "checkbox"),
      f("cp_switch", "Circuit switched to dedicated BIO tank", "checkbox"),
      f("quality_decision", "Quality decision & status", "text", {
        placeholder: "Validated — zero mixing",
      }),
      f("operator", "Cleaning operator (name, visa)", "text"),
      f("quality_manager", "Quality manager (name, visa)", "text"),
    ],
    listColumns: [
      "doc_no",
      "bio_lot",
      "trituration_lot",
      "intervention_datetime",
      "quality_decision",
    ],
  },
  {
    slug: "milling",
    step: "Step 04",
    title: "BIO milling log",
    table: "trituration_logs",
    roles: ALL_MILL,
    icon: Factory,
    group: "Chain",
    mark: "extended",
    guide: "U01, T01",
    description:
      "Physical segregation, purge and extraction on the dedicated BIO line. Lot composition goes through 04.1.",
    fields: [
      nf("trituration_lot", "Trituration lot", "text", {
        note: "generated: mill + machine + ddmm + hhmm (T01)",
        compute: (v) =>
          has(v, "mill_ref", "machine_ref", "date", "time")
            ? `${s(v, "mill_ref")}-${s(v, "machine_ref")}-${ddmm(s(v, "date"))}-${s(v, "time").replace(":", "").slice(0, 4)}`
            : "",
      }),
      f("date", "Date", "date"),
      f("time", "Start time", "time"),
      nf("end_time", "End time", "time", { note: "T01" }),
      f("bio_lot", "BIO lot", "ref", {
        refTable: "olive_receptions",
        refKey: "bio_lot",
        note: "kept as main lot — composition via 04.1",
      }),
      nf("mill_ref", "Mill", "ref", { ...ref("mills", "mill_ref"), note: "U01" }),
      cf(
        "machine_ref",
        "Milling machine",
        "ref",
        "was machine (text) — U01",
        ref("machines", "machine_no"),
      ),
      f("bio_pass_mode", "BIO pass mode", "text", { placeholder: "Purge 500 kg BIO + BIO pass" }),
      f("cleaning_sheet", "Cleaning / purge sheet no.", "ref", {
        refTable: "purge_attestations",
        refKey: "doc_no",
      }),
      cf("olives_total_kg", "Olives milled (kg)", "number", "was olives_qty (text)", {
        section: "Quantities",
      }),
      nf("purge_olives_kg", "of which purge olives (kg)", "number", { note: "bio" }),
      nf("bio_olives_kg", "of which BIO olives (kg)", "number", { note: "bio" }),
      f("palox_nos", "Dedicated BIO palox nos", "text", { placeholder: "BIO-1 to BIO-12" }),
      f("speed_th", "Speed (t/h)", "number", { section: "Machine settings" }),
      f("malaxing_temp", "Malaxing temp. (°C)", "number"),
      f("water_pressure", "Water pressure (L/h)", "number"),
      f("malaxer_no", "Malaxer no.", "text"),
      cf("oil_bio_kg", "BIO oil extracted (kg)", "number", "was oil_extracted (text)", {
        section: "Output",
      }),
      nf("oil_purge_kg", "Downgraded purge oil (kg)", "number", { note: "bio" }),
      f("bio_tank", "Dedicated BIO tank", "text", { placeholder: "Pile-BIO-01" }),
      f("yield_pct", "Yield (%)", "number"),
      f("separation_status", "Separation status", "text", { placeholder: "Validated zero mixing" }),
    ],
    listColumns: [
      "trituration_lot",
      "bio_lot",
      "date",
      "machine_ref",
      "oil_bio_kg",
      "yield_pct",
      "separation_status",
    ],
    checks: (v) =>
      has(v, "olives_total_kg", "purge_olives_kg", "bio_olives_kg") &&
      n(v, "purge_olives_kg") + n(v, "bio_olives_kg") !== n(v, "olives_total_kg")
        ? [{ level: "warn", msg: "Purge olives + BIO olives ≠ olives milled." }]
        : [],
  },
  {
    slug: "trituration-inputs",
    step: "Step 04.1",
    title: "Trituration lot composition",
    table: "trituration_inputs",
    roles: ALL_MILL,
    icon: Boxes,
    group: "Chain",
    mark: "new",
    guide: "T01",
    description:
      "Supply lots composing a trituration lot and quantity of each. Replaces the single bio_lot link of step 04.",
    needs: ["trituration_logs", "transport_lots", "transports"],
    fields: [
      f("trituration_lot", "Trituration lot", "ref", ref("trituration_logs", "trituration_lot")),
      f("supply_lot", "Supply lot", "ref", {
        ...ref("transport_lots", "supply_lot"),
        fill: { qty_delivered_kg: "qty_kg" },
      }),
      f("qty_delivered_kg", "Qty delivered (kg)", "number"),
      f("qty_triturated_kg", "Qty triturated (kg)", "number"),
      f("mill_storage_days", "Mill storage (days)", "number", {
        note: "calculated: delivery date → trituration date",
        compute: (v, db) => {
          const tl = find(db, "trituration_logs", "trituration_lot", v.trituration_lot);
          const sl = find(db, "transport_lots", "supply_lot", v.supply_lot);
          const tr = sl && find(db, "transports", "transport_ref", sl.transport_ref);
          const d = tl && tr ? dayDiff(String(tr.delivery_date), String(tl.date)) : NaN;
          return Number.isFinite(d) ? String(d) : "";
        },
      }),
      f("selection_criterion", "Selection criterion", "select", {
        options: ["Origin", "Acidity", "Maturity"],
      }),
    ],
    listColumns: [
      "trituration_lot",
      "supply_lot",
      "qty_delivered_kg",
      "qty_triturated_kg",
      "mill_storage_days",
    ],
    checks: (v) =>
      has(v, "qty_delivered_kg", "qty_triturated_kg") &&
      n(v, "qty_triturated_kg") > n(v, "qty_delivered_kg")
        ? [{ level: "error", msg: "Qty triturated exceeds qty delivered (input ≤ stock)." }]
        : [],
  },
  {
    slug: "trituration-process",
    step: "Step 04.2",
    title: "Process parameters",
    table: "trituration_process",
    roles: ALL_MILL,
    icon: Gauge,
    group: "Chain",
    mark: "new",
    guide: "T02",
    description:
      "Technical parameters and operator of each extraction phase, per trituration lot. Unused phases stay empty.",
    fields: [
      f("trituration_lot", "Trituration lot", "ref", ref("trituration_logs", "trituration_lot")),
      f("defoliation_mode", "Defoliation mode", "text", { section: "Defoliation" }),
      f("leaf_rate_pct", "Leaf rate (%)", "number"),
      f("defoliation_operator", "Operator"),
      f("wash_mode", "Wash mode", "text", { section: "Washing" }),
      f("wash_water_l", "Wash water (L)", "number"),
      f("wash_water_quality", "Wash water quality"),
      f("wash_operator", "Operator"),
      f("crush_duration_min", "Crushing duration (min)", "number", { section: "Crushing" }),
      f("crush_operator", "Operator"),
      f("malax_duration_min", "Malaxing duration (min)", "number", { section: "Malaxing" }),
      f("malax_temp_c", "Malaxing temperature (°C)", "number"),
      f("malax_operator", "Operator"),
      f("press_duration_min", "Pressing duration (min)", "number", { section: "Pressing" }),
      f("scourtins_count", "Scourtins (mats) used", "number"),
      f("press_operator", "Operator"),
      f("centrifuge_water_added_l", "Water added (L)", "number", { section: "Centrifugation" }),
      f("centrifuge_qty_kg", "Qty centrifuged (kg)", "number"),
      f("centrifuge_duration_min", "Duration (min)", "number"),
      f("centrifuge_operator", "Operator"),
      f("decant_duration_min", "Decantation duration (min)", "number", {
        section: "Decantation / filtration",
      }),
      f("filters_count", "Filters used", "number"),
      f("decant_operator", "Operator"),
    ],
    listColumns: ["trituration_lot", "malax_duration_min", "malax_temp_c", "centrifuge_qty_kg"],
    checks: (v) =>
      has(v, "malax_temp_c") && n(v, "malax_temp_c") > 27
        ? [
            {
              level: "warn",
              msg: "Malaxing above 27 °C — 'cold extraction' mention no longer allowed.",
            },
          ]
        : [],
  },
  {
    slug: "oil-production",
    step: "Step 04.3",
    title: "Oil production & mass balance",
    table: "oil_production",
    roles: ALL_MILL,
    icon: Scale,
    group: "Chain",
    mark: "new",
    guide: "T03",
    description: "Quantities produced, by-products and oil quality, with calculated mass balance.",
    fields: [
      f("trituration_lot", "Trituration lot", "ref", ref("trituration_logs", "trituration_lot")),
      f("production_date", "Production date", "date"),
      f("olives_kg", "Olives (kg)", "number", { section: "Mass balance" }),
      f("oil_produced_kg", "Oil produced (kg)", "number"),
      f("oil_stored_kg", "Oil stored (kg)", "number"),
      f("oil_selfconsumed_kg", "Oil self-consumed (kg)", "number"),
      f("pomace_kg", "Pomace (kg)", "number"),
      f("vegetation_water_kg", "Vegetation water (kg)", "number"),
      f("mass_balance_gap_kg", "Mass balance gap (kg)", "number", {
        note: "calculated: olives − oil − pomace − vegetation water",
        compute: (v) =>
          has(v, "olives_kg")
            ? round(
                n(v, "olives_kg") -
                  n(v, "oil_produced_kg") -
                  n(v, "pomace_kg") -
                  n(v, "vegetation_water_kg"),
              )
            : "",
      }),
      f("oil_content_pct", "Oil content (%)", "number", { section: "Oil quality" }),
      f("acidity", "Acidity (% oleic)", "number"),
      f("peroxide", "Peroxide (meq O₂/kg)", "number"),
      f("pesticides", "Pesticides", "text", { placeholder: "Not detected (< LOQ)" }),
      f("lab_report_ref", "Lab report", "ref", ref("lab_analyses", "report_no")),
      f(
        "production_lot",
        "Production lot (tank fill)",
        "ref",
        ref("mill_stocks", "production_lot"),
      ),
    ],
    listColumns: [
      "trituration_lot",
      "production_date",
      "olives_kg",
      "oil_produced_kg",
      "mass_balance_gap_kg",
    ],
    checks: (v) => {
      if (!has(v, "olives_kg", "oil_produced_kg")) return [];
      const gap =
        n(v, "olives_kg") -
        n(v, "oil_produced_kg") -
        n(v, "pomace_kg") -
        n(v, "vegetation_water_kg");
      const out: Check[] = [];
      if (gap < 0)
        out.push({ level: "error", msg: "Negative mass balance — outputs exceed olives milled." });
      else if (gap > n(v, "olives_kg") * 0.05)
        out.push({ level: "warn", msg: "Mass balance gap above 5 % of olives." });
      if (n(v, "oil_stored_kg") + n(v, "oil_selfconsumed_kg") > n(v, "oil_produced_kg"))
        out.push({ level: "error", msg: "Oil stored + self-consumed exceeds oil produced." });
      return out;
    },
  },
  {
    slug: "mill-stock",
    step: "Step 05",
    title: "Mill stock — BIO tanks",
    table: "mill_stocks",
    roles: ALL_MILL,
    icon: Cylinder,
    group: "Chain",
    mark: "extended",
    guide: "T04",
    description:
      "Material accounting in 100 % BIO-dedicated tanks, with production lot per tank fill.",
    needs: ["tanks", "mill_stocks"],
    fields: [
      nf("production_lot", "Production lot", "text", {
        note: "generated: mill + tank + fill no. (T04)",
        compute: (v) =>
          has(v, "mill_ref", "tank_no", "fill_no")
            ? `${s(v, "mill_ref")}-${pad(s(v, "tank_no").replace(/\D/g, ""), 2)}-${pad(s(v, "fill_no"), 3)}`
            : "",
      }),
      f("date", "Date", "date"),
      nf("mill_ref", "Mill", "ref", {
        ...ref("mills", "mill_ref"),
        note: "needed by the production lot code",
      }),
      f("tank_no", "BIO tank no.", "text", { placeholder: "Pile-BIO-01" }),
      f("tank_assignment", "Tank assignment", "text", { placeholder: "100 % BIO dedicated" }),
      nf("fill_no", "Tank fill no.", "number"),
      nf("trituration_lot", "Trituration lot poured", "ref", {
        ...ref("trituration_logs", "trituration_lot"),
        fill: { bio_lot: "bio_lot" },
      }),
      nf("fill_start_date", "Fill start", "date"),
      nf("fill_end_date", "Fill end", "date"),
      f("in_kg", "In (kg)", "number"),
      f("out_kg", "Out (kg)", "number"),
      f("bio_lot", "BIO lot", "ref", { refTable: "olive_receptions", refKey: "bio_lot" }),
      f("balance_kg", "BIO tank balance (kg)", "number"),
      nf("acidity_min", "Acidity lower limit", "number"),
      nf("acidity_max", "Acidity upper limit", "number"),
      nf("initial_serial_no", "Initial unit serial no.", "number"),
    ],
    listColumns: ["production_lot", "date", "tank_no", "in_kg", "out_kg", "balance_kg", "bio_lot"],
    checks: (v, { db, editing }) => {
      const out: Check[] = [];
      const tank = find(db, "tanks", "tank_no", v.tank_no);
      if (tank && tank.kind === "CONV" && /bio/i.test(s(v, "bio_lot")))
        out.push({
          level: "error",
          msg: `Tank ${tank.tank_no} is CONV — BIO lots only go into BIO tanks.`,
        });
      if (has(v, "tank_no", "out_kg")) {
        const prior = (db.mill_stocks ?? [])
          .filter(notEditing(editing))
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .filter((r: any) => eq(r.tank_no, v.tank_no))
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .reduce((acc: number, r: any) => acc + n(r, "in_kg") - n(r, "out_kg"), 0);
        if (n(v, "out_kg") > prior + n(v, "in_kg"))
          out.push({
            level: "error",
            msg: `Tank output exceeds the tank balance (${round(prior + n(v, "in_kg"))} kg).`,
          });
      }
      return out;
    },
  },
  {
    slug: "tank-wash",
    step: "Annexe B",
    title: "Tanker wash certificate",
    table: "tank_wash_certs",
    roles: ALL_MILL,
    icon: Droplets,
    group: "Annexes",
    mark: "extended",
    description: "CIP wash certificate for food-grade tankers before BIO bulk transport.",
    fields: [
      f("cert_no", "Wash cert. no.", "text", { placeholder: "LAV-CIT-2026-045" }),
      nf("carrier_ref", "Carrier", "ref", ref("carriers", "name")),
      f("wash_datetime", "Wash date & time", "text", {
        placeholder: "18/11/2026 — 11:30 to 12:15",
      }),
      f("wash_station", "Approved wash station", "text", {
        placeholder: "Agro-Clean Sfax — TN-LAV-014",
      }),
      f("carrier_driver", "Carrier / driver", "text", { placeholder: "Trans-Olives Sud / RAMI" }),
      f("tractor_tanker", "Tractor / tanker plate", "text", {
        placeholder: "100 TU 1001 / tanker 123456",
      }),
      f("previous_load", "Previous load", "text", { placeholder: "Extra virgin olive oil" }),
      f("prewash_ok", "Hot-water pre-wash (≥ 50 °C)", "checkbox"),
      f("prewash_value", "Pre-wash value", "text", { placeholder: "55 °C / 10 min" }),
      f("detergent_ok", "Alkaline food-safe wash", "checkbox"),
      f("detergent_value", "Detergent value", "text", { placeholder: "1.5 % / 75 °C / 15 min" }),
      f("disinfection_ok", "Food-safe disinfection", "checkbox"),
      f("disinfection_value", "Disinfection value", "text", {
        placeholder: "Peracetic 0.2 % / 10 min",
      }),
      f("rinse_ok", "Final rinse & drying", "checkbox"),
      f("rinse_value", "Rinse value (pH)", "text", { placeholder: "pH 7.1 — dry, odourless" }),
      f("sealing_ok", "Post-wash sealing", "checkbox"),
      f("seal_nos", "Seal nos.", "text", { placeholder: "SC-9012 / SC-9013" }),
      f("quality_decision", "Quality decision & status", "text"),
      f("station_signature", "Station stamp & signature", "text"),
      f("seals_check", "Seal check at load / reception", "text", {
        placeholder: "SC-9012 / SC-9013 intact",
      }),
    ],
    listColumns: ["cert_no", "carrier_ref", "wash_datetime", "wash_station", "seal_nos"],
  },
  {
    slug: "bulk-loading",
    step: "Step 06",
    title: "BIO bulk loading",
    table: "bulk_loadings",
    roles: ALL_MILL,
    icon: Truck,
    group: "Chain",
    mark: "extended",
    guide: "A01",
    description:
      "Tanker inspection, wash certificate, seals and departure weighing — mill to packing plant.",
    fields: [
      f("date", "Date", "date"),
      nf("production_lot", "Production lot loaded", "ref", {
        ...ref("mill_stocks", "production_lot"),
        fill: { bio_tank: "tank_no", bio_lot: "bio_lot" },
      }),
      nf("carrier_ref", "Carrier", "ref", ref("carriers", "name")),
      nf("transport_mode", "Transport mode", "select", {
        options: ["Bulk tanker", "IBC", "Drums"],
      }),
      nf("destination", "Destination", "text", { placeholder: "ISQL packing unit — Sousse" }),
      f("vehicle_cleanliness", "Vehicle cleanliness", "text", { placeholder: "Clean" }),
      f("wash_cert_no", "Tanker wash cert. no.", "ref", {
        refTable: "tank_wash_certs",
        refKey: "cert_no",
      }),
      f("seal_nos", "Seal nos. (plombs)", "text", { placeholder: "SC-9012 / SC-9013" }),
      f("truck_plate", "Truck plate", "text"),
      f("tanker_no", "Tanker no.", "text", { placeholder: "123456" }),
      f("driver", "Driver name", "text"),
      f("bio_tank", "BIO tank sampled", "text", { placeholder: "Pile-BIO-01" }),
      f("bio_lot", "BIO lot", "ref", { refTable: "olive_receptions", refKey: "bio_lot" }),
      f("truck_empty_kg", "Truck empty (kg)", "number"),
      f("truck_full_kg", "Truck full (kg)", "number"),
      f("net_qty_kg", "Net qty (kg)", "number"),
      f("bio_validation", "BIO quality validation", "text", { placeholder: "BIO compliant" }),
    ],
    listColumns: [
      "date",
      "production_lot",
      "bio_lot",
      "carrier_ref",
      "net_qty_kg",
      "bio_validation",
    ],
    checks: (v) =>
      has(v, "truck_full_kg", "truck_empty_kg", "net_qty_kg") &&
      n(v, "truck_full_kg") - n(v, "truck_empty_kg") !== n(v, "net_qty_kg")
        ? [{ level: "warn", msg: "Net qty ≠ truck full − truck empty." }]
        : [],
  },
  {
    slug: "packing-reception",
    step: "Step 07",
    title: "BIO oil reception — packing plant",
    table: "bottling_receptions",
    roles: ["exploitation"],
    icon: PackageCheck,
    group: "Chain",
    mark: "extended",
    description: "Transaction certificate check, seal integrity and unloading into dedicated tank.",
    fields: [
      f("date", "Date", "date"),
      f("supplier", "BIO oil supplier", "text", { placeholder: "Huilerie Baraka BIO" }),
      f("supplier_address", "Supplier address", "text", { placeholder: "Bir Ali, Sfax" }),
      f("supplier_cert", "Supplier BIO cert. no.", "text", {
        placeholder: "CERT-HUIL-BIO-2026-12",
      }),
      f("transaction_cert", "BIO transaction cert. no.", "text", { placeholder: "TN-2026-00419" }),
      f("seals_integrity", "Seal integrity", "text", { placeholder: "Intact (SC-9012 / SC-9013)" }),
      f("truck_plate", "Truck plate", "text"),
      f("driver", "Driver name", "text"),
      f("origin_lot", "Origin mill lot", "ref", {
        refTable: "olive_receptions",
        refKey: "bio_lot",
      }),
      f("reception_lot", "BIO reception lot code", "text", { placeholder: "R-BIO-18112026-01" }),
      f("storage_tank", "BIO storage tank", "text", { placeholder: "C-BIO-01" }),
      f("truck_full_kg", "Truck full (kg)", "number"),
      f("truck_empty_kg", "Truck empty (kg)", "number"),
      f("net_qty_kg", "Net qty (kg)", "number"),
      nf("lab_report_ref", "Reception lab report", "ref", {
        ...ref("lab_analyses", "report_no"),
        note: "e.g. LAB-INT-2026-018",
      }),
      f("release_status", "Release status", "text", { placeholder: "BIO released" }),
    ],
    listColumns: [
      "reception_lot",
      "date",
      "supplier",
      "net_qty_kg",
      "lab_report_ref",
      "release_status",
    ],
  },
  {
    slug: "blending-filtration",
    step: "Step 08",
    title: "Blending & filtration — BIO line",
    table: "blending_filtrations",
    roles: ["exploitation"],
    icon: Filter,
    group: "Chain",
    mark: "extended",
    guide: "T02",
    description: "Purge validation, filtration losses and filtered BIO lot attribution.",
    fields: [
      f("date", "Blending / filtration date", "date"),
      f("qty_engaged", "Qty engaged (kg)", "number"),
      f("tanks_used", "BIO tanks used", "text", { placeholder: "C-BIO-01" }),
      f("blended_lot", "Blended oil lot", "ref", {
        refTable: "bottling_receptions",
        refKey: "reception_lot",
      }),
      f("filter_line", "BIO line / filter", "text", { placeholder: "FILTRE-BIO-01" }),
      f("purge_validation", "Purge / dedicated line validation", "text", {
        placeholder: "Purge 50 kg + new plates validated",
      }),
      f("filtration_tank", "BIO filtration tank", "text", { placeholder: "CF-BIO-01" }),
      cf("filtration_loss_kg", "Filtration loss (kg)", "number", "was filtration_loss (text)"),
      nf("purge_loss_kg", "of which purge loss (kg)", "number"),
      f("loss_pct", "Loss (%)", "number"),
      nf("filters_count", "Filters used", "number", { note: "T02" }),
      nf("filtration_duration_min", "Filtration duration (min)", "number", { note: "T02" }),
      nf("operator", "Operator", "text", { note: "T02" }),
      f("filtered_qty", "Filtered oil (kg)", "number"),
      f("filtered_lot", "Filtered lot code", "text", { placeholder: "F-BIO-18112026-01" }),
      nf("lab_report_ref", "Post-filtration lab report", "ref", ref("lab_analyses", "report_no")),
      f("quality_status", "Quality status", "text", { placeholder: "BIO compliant" }),
    ],
    listColumns: [
      "filtered_lot",
      "date",
      "filtered_qty",
      "filtration_loss_kg",
      "loss_pct",
      "quality_status",
    ],
    checks: (v) => {
      const out: Check[] = [];
      if (
        has(v, "purge_loss_kg", "filtration_loss_kg") &&
        n(v, "purge_loss_kg") > n(v, "filtration_loss_kg")
      )
        out.push({ level: "error", msg: "Purge loss exceeds total filtration loss." });
      if (
        has(v, "qty_engaged", "filtered_qty", "filtration_loss_kg") &&
        n(v, "qty_engaged") - n(v, "filtration_loss_kg") !== n(v, "filtered_qty")
      )
        out.push({ level: "warn", msg: "Filtered oil ≠ qty engaged − filtration loss." });
      return out;
    },
  },
  {
    slug: "packaging-supplies",
    step: "Step 08.1",
    title: "Packaging material reception",
    table: "packaging_supplies",
    roles: ["exploitation", "production"],
    icon: PackageOpen,
    group: "Chain",
    mark: "new",
    guide: "C01",
    description:
      "Supplier and food-contact compliance of bottles, caps and cartons before bottling.",
    fields: [
      f("supplier_code", "Supplier code", "text", { placeholder: "EMB-01" }),
      f("supplier", "Supplier"),
      f("delivery_date", "Delivery date", "date"),
      f("lot_no", "Packaging lot no.", "text", { placeholder: "VRL-2026-1102" }),
      f("packaging_type", "Packaging type", "select", {
        options: ["Glass", "Aluminium", "Stainless steel", "Plastic", "Carton"],
      }),
      f("unit_volume_ml", "Unit volume (ml)", "number"),
      f("global_migration", "Global migration", "text", { section: "Food contact compliance" }),
      f("specific_migration", "Specific migration"),
      f("food_contact_declaration", "Food-contact declaration", "text", {
        placeholder: "Compliant — Reg. (EU) 10/2011",
      }),
      f("storage_conditions", "Storage conditions"),
    ],
    listColumns: ["supplier_code", "supplier", "lot_no", "packaging_type", "delivery_date"],
  },
  {
    slug: "packaging",
    step: "Step 09",
    title: "Bottling & BIO labeling",
    table: "bottling_packaging",
    roles: ["production"],
    icon: Package,
    group: "Chain",
    mark: "extended",
    guide: "C02",
    description: "Bottling, Euroleaf logo check, body code and finished-lot attribution.",
    fields: [
      f("production_date", "Production date", "date"),
      f("filtration_tank", "Filtration tank", "text", { placeholder: "CF-BIO-01" }),
      f("filtered_lot", "Filtered BIO lot", "ref", {
        refTable: "blending_filtrations",
        refKey: "filtered_lot",
      }),
      f("sales_order", "Sales order no.", "text", { placeholder: "CV42-BIO" }),
      f("article", "BIO article name", "text", {
        placeholder: "Dorica 250 ×12 ('Brand X') glass bottle BIO",
      }),
      f("bottles", "Bottles qty", "number"),
      f("destination", "Destination", "text", { placeholder: "France" }),
      f("dating_format", "Dating format (PD / ED)", "text", {
        placeholder: "PD 11/2026 — ED 11/2028",
      }),
      f("pallets", "Pallets", "number"),
      f("cartons", "Cartons", "number"),
      f("finished_lot", "Finished BIO lot", "text", { placeholder: "L.BIO.26001" }),
      nf("packaging_supply_ref", "Packaging lot used", "ref", {
        ...ref("packaging_supplies", "lot_no"),
        section: "Units & serial numbers",
        fill: { unit_volume_ml: "unit_volume_ml" },
      }),
      nf("serial_start", "Serial no. — start", "number"),
      nf("serial_end", "Serial no. — end", "number"),
      nf("traceability_code", "Unit traceability code", "text", {
        note: "generated: finished lot + initial serial",
        compute: (v) =>
          has(v, "finished_lot", "serial_start")
            ? `${s(v, "finished_lot")}-${pad(s(v, "serial_start"), 4)}`
            : "",
      }),
      nf("unit_volume_ml", "Unit volume (ml)", "number"),
      nf("bottles_per_carton", "Bottles per carton", "number"),
      nf("carton_nos", "Carton nos. (range)", "text", { placeholder: "C-0001 → C-0256" }),
      nf("acidity_max_limit", "Acidity upper limit", "number"),
      f("bottle", "Bottle / container", "text", {
        placeholder: "Dorica glass 250 ml",
        section: "Packaging & label",
      }),
      f("cap", "Cap / closure", "text", { placeholder: "Alu capsule 31.5×24 mm" }),
      f("label", "Label (lot & version)", "text", { placeholder: "Green FR-BIO label" }),
      nf("brand", "Brand", "text"),
      nf("denomination", "Oil denomination", "text", {
        placeholder: "Extra virgin olive oil — organic",
      }),
      nf("net_content", "Net content", "text", { placeholder: "250 ml" }),
      nf("manufacturer_address", "Manufacturer name & address", "text"),
      nf("storage_instructions", "Storage instructions", "text"),
      nf("organoleptic", "Organoleptic characteristics", "text", { note: "C02" }),
      f("euroleaf", "Euroleaf logo & body code", "text", {
        placeholder: "Euroleaf + TN-BIO-001 / CCPB (TN-BIO-008)",
      }),
      f("origin_mention", "Farming origin mention", "text", { placeholder: "Agriculture Tunisia" }),
      f("labeling_check", "BIO labeling check", "text", { placeholder: "EU 2018/848 compliant" }),
      cf(
        "filtered_kg",
        "Mass balance — filtered (kg)",
        "number",
        "was mass_balance (textarea) → 3 numbers",
        { section: "Mass balance" },
      ),
      cf("bottled_kg", "Mass balance — bottled (kg)", "number", "was mass_balance (textarea)"),
      cf(
        "remainder_kg",
        "Mass balance — tank remainder (kg)",
        "number",
        "calculated: filtered − bottled",
        {
          compute: (v) =>
            has(v, "filtered_kg", "bottled_kg")
              ? round(n(v, "filtered_kg") - n(v, "bottled_kg"))
              : "",
        },
      ),
    ],
    listColumns: ["finished_lot", "traceability_code", "production_date", "bottles", "destination"],
    qrFrom: "finished_lot",
    checks: (v) => {
      const out: Check[] = [];
      if (has(v, "filtered_kg", "bottled_kg") && n(v, "bottled_kg") > n(v, "filtered_kg"))
        out.push({ level: "error", msg: "Bottled quantity exceeds filtered quantity." });
      if (
        has(v, "serial_start", "serial_end", "bottles") &&
        n(v, "serial_end") - n(v, "serial_start") + 1 !== n(v, "bottles")
      )
        out.push({ level: "warn", msg: "Serial range does not match the bottles quantity." });
      if (
        has(v, "bottles", "bottles_per_carton", "cartons") &&
        n(v, "bottles") !== n(v, "bottles_per_carton") * n(v, "cartons")
      )
        out.push({ level: "warn", msg: "Bottles ≠ cartons × bottles per carton." });
      return out;
    },
  },
  {
    slug: "coi",
    step: "Annexe C",
    title: "Certificate of Inspection (COI / TRACES NT)",
    table: "coi_certificates",
    roles: ["logistique"],
    icon: FileCheck2,
    group: "Annexes",
    mark: "extended",
    description:
      "EU TRACES NT certificate of inspection issued by the control body for organic export.",
    needs: ["shipment_pallets"],
    fields: [
      f("coi_no", "COI no. & issue date", "text", {
        placeholder: "TN-COI-2026-00419 — 18/11/2026",
      }),
      f("control_body", "Issuing control body", "text", { placeholder: "Ecocert SA (TN-BIO-001)" }),
      f("origin_country", "Origin country", "text", { placeholder: "Tunisia" }),
      f("destination_country", "Destination country", "text", { placeholder: "France (EU)" }),
      f("exporter", "Exporter / preparer", "text", {
        placeholder: "ISQL Olive Oil Export — Sousse",
      }),
      f("importer", "Importer / first consignee", "text", {
        placeholder: "EuroBio Distribution SAS — Marseille",
      }),
      f("transport", "Transport & container", "text", { placeholder: "Sea — container MSNU45123" }),
      nf("shipment_ref", "Shipment covered", "ref", ref("export_shipments", "shipment_code")),
      cf(
        "finished_lot",
        "Linked finished lot(s)",
        "text",
        "a COI can cover several lots — list read from shipment_pallets",
        {
          compute: (v, db) =>
            [
              ...new Set(
                (db.shipment_pallets ?? [])
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  .filter((p: any) => eq(p.shipment_code, v.shipment_ref))
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  .map((p: any) => String(p.finished_lot)),
              ),
            ].join(", "),
        },
      ),
      f("transaction_ref", "Linked transaction cert.", "text", { placeholder: "TN-2026-00419" }),
      f("qty_weight", "Qty / net oil weight", "text", { placeholder: "3 072 bottles / 703.5 kg" }),
      f("org_declaration", "Body declaration / e-Seal", "text", {
        placeholder: "EU 2018/848 compliant — e-Seal TRACES NT",
      }),
      f("export_visa", "Export & quality visa", "text"),
    ],
    listColumns: ["coi_no", "control_body", "shipment_ref", "finished_lot", "destination_country"],
  },
  {
    slug: "export",
    step: "Step 10",
    title: "Export loading, packing list & invoice",
    table: "export_shipments",
    roles: ["logistique"],
    icon: Ship,
    group: "Chain",
    mark: "extended",
    guide: "X01",
    description:
      "Container inspection, quantity coherence, COI, packing list and commercial invoice.",
    fields: [
      nf("shipment_code", "Shipment code", "text", {
        note: "generated: SHP + container + ddmm",
        compute: (v) =>
          has(v, "container_no", "load_date")
            ? `SHP-${s(v, "container_no")}-${ddmm(s(v, "load_date"))}`
            : "",
      }),
      f("load_date", "Loading date", "date"),
      nf("departure_time", "Factory departure time", "time"),
      nf("consignee_ref", "Consignee", "ref", ref("customers", "code")),
      nf("carrier_ref", "Carrier", "ref", ref("carriers", "name")),
      nf("transport_means", "Transport means", "text", { placeholder: "Container truck" }),
      nf("transport_plate", "Transport plate", "text"),
      nf("transport_conditions", "Transport conditions", "text", {
        placeholder: "Dry container, 15–25 °C",
      }),
      nf("oil_total_kg", "Total oil shipped (kg)", "number"),
      f("article", "BIO article", "text"),
      f("destination", "Destination", "text"),
      f("bottles_ordered", "Bottles ordered", "number"),
      f("production_date", "Production date", "date"),
      cf(
        "finished_lot",
        "Finished BIO lot",
        "ref",
        "now optional — lots go through shipment pallets (10.1)",
        {
          refTable: "bottling_packaging",
          refKey: "finished_lot",
        },
      ),
      f("container_state", "Container condition", "text", { placeholder: "Clean & dry" }),
      f("container_no", "Container no.", "text", { placeholder: "MSNU45123" }),
      f("pallets", "Pallets", "number"),
      f("bottles_shipped", "Bottles shipped", "number"),
      f("coi_ref", "Export COI certificate", "ref", {
        refTable: "coi_certificates",
        refKey: "coi_no",
      }),
      f("export_validation", "BIO shipment validation", "text", {
        placeholder: "BIO shipment validated",
      }),
      f("pl_ref", "Packing list ref.", "text", { placeholder: "PL-EXP-2026-089" }),
      f("pl_date", "Packing list date", "date"),
      f("pl_details", "Packing details & weights", "textarea", {
        placeholder:
          "1 filmed pallet | 256 cartons (12×250 ml) | net oil 703.5 kg | gross 1 450 kg",
      }),
      f("pl_status", "Packing list status", "text", { placeholder: "Compliant" }),
      f("inv_ref", "Invoice ref.", "text", { placeholder: "INV-EXP-2026-142" }),
      f("inv_date", "Invoice date", "date"),
      f("inv_details", "Client & invoice details (HS code)", "textarea", {
        placeholder: "Order CV42-BIO | EuroBio Distribution SAS | NC 1509 20 00",
      }),
      f("inv_status", "Invoice status", "text", { placeholder: "Validated for export" }),
    ],
    listColumns: ["shipment_code", "load_date", "container_no", "consignee_ref", "bottles_shipped"],
    checks: (v) =>
      has(v, "bottles_ordered", "bottles_shipped") &&
      n(v, "bottles_shipped") > n(v, "bottles_ordered")
        ? [{ level: "warn", msg: "More bottles shipped than ordered." }]
        : [],
  },
  {
    slug: "shipment-pallets",
    step: "Step 10.1",
    title: "Shipment pallets",
    table: "shipment_pallets",
    roles: ["logistique"],
    icon: Container,
    group: "Chain",
    mark: "new",
    guide: "X01",
    description:
      "Pallet-by-pallet content of each shipment — one shipment can contain several finished lots.",
    fields: [
      f("shipment_code", "Shipment", "ref", ref("export_shipments", "shipment_code")),
      f("pallet_no", "Pallet no.", "number"),
      f("finished_lot", "Finished lot", "ref", {
        ...ref("bottling_packaging", "finished_lot"),
        fill: {
          traceability_code: "traceability_code",
          carton_nos: "carton_nos",
          cartons_count: "cartons",
          bottles_per_carton: "bottles_per_carton",
          unit_volume_ml: "unit_volume_ml",
        },
      }),
      f(
        "traceability_code",
        "Traceability code",
        "ref",
        ref("bottling_packaging", "traceability_code"),
      ),
      f("carton_nos", "Carton nos.", "text"),
      f("cartons_count", "Cartons", "number"),
      f("bottles_per_carton", "Bottles per carton", "number"),
      f("unit_volume_ml", "Unit volume (ml)", "number"),
    ],
    listColumns: ["shipment_code", "pallet_no", "finished_lot", "cartons_count", "carton_nos"],
  },

  /* ============================== RECORDS ============================== */
  {
    slug: "lab-analyses",
    step: "Shared",
    title: "Laboratory analyses",
    table: "lab_analyses",
    roles: LAB_ROLES,
    icon: FlaskConical,
    group: "Records",
    mark: "extended",
    description: "Physico-chemical, sensory and purity reports linked to each chain step.",
    fields: [
      cf("stage", "Analysis step", "select", "options added: Olives — reception · Washing water", {
        options: [
          "Olives — reception",
          "Washing water",
          "Post-milling",
          "Packing reception",
          "Post-filtration",
          "External — finished lot",
        ],
      }),
      f("report_no", "Report no.", "text", { placeholder: "LAB-HUI-2026-031" }),
      f("linked_lot", "Linked lot", "text", { placeholder: "BIO-181120260001" }),
      f("tank", "Tank / pile", "text", { placeholder: "Pile-BIO-01" }),
      nf("sample_ref", "Sampled tank", "ref", ref("tanks", "tank_no")),
      f("sampling_date", "Sampling date", "date"),
      f("acidity", "Free acidity (% oleic)", "number"),
      f("k232", "K232", "number"),
      f("k270", "K270", "number"),
      f("delta_k", "Delta K", "number"),
      f("peroxide", "Peroxide (meq O₂/kg)", "number"),
      f("defects_median", "Defects median", "number"),
      f("fruity_median", "Fruity median", "number"),
      nf("oil_content_pct", "Oil content (%)", "number"),
      nf("maturity_index", "Maturity index", "number"),
      nf("moisture_pct", "Moisture (%)", "number"),
      nf("impurities_pct", "Impurities (%)", "number"),
      f("pesticides", "Pesticide multi-residues", "text", { placeholder: "Not detected (< LOQ)" }),
      nf("heavy_metals", "Heavy metals", "text", { placeholder: "Pb < 0.1 mg/kg" }),
      f("phthalates", "Phthalates", "text", { placeholder: "Not detected (< LOQ 0.05 mg/kg)" }),
      f("mosh_moah", "MOSH / MOAH", "text", { placeholder: "< LOQ" }),
      f("verdict", "Verdict / decision", "text", { placeholder: "Compliant — extra virgin BIO" }),
    ],
    listColumns: ["report_no", "stage", "linked_lot", "acidity", "verdict"],
  },
  {
    slug: "company-certificates",
    step: "Shared",
    title: "Company certificates",
    table: "company_certificates",
    roles: ["admin"],
    icon: BadgeCheck,
    group: "Records",
    mark: "extended",
    description:
      "BIO certificates of upstream producers, the mill, the packing unit and the exporter.",
    fields: [
      cf("type", "Type", "select", "options added: Producer · Producer group · Mill", {
        options: ["Producer", "Producer group", "Mill", "Packing unit", "Exporter"],
      }),
      f("cert", "Cert. no. & validity", "text", {
        placeholder: "CERT-BIO-COND-2026-057 (valid 31/12/2026)",
      }),
      f("certifier", "Certifying body", "text", { placeholder: "Ecocert (TN-BIO-001)" }),
      nf("producer_ref", "Producer (if upstream)", "ref", ref("producers", "producer_code")),
      nf("valid_from", "Valid from", "date"),
      nf("valid_to", "Valid to", "date"),
      f("status", "Status", "text", { placeholder: "Valid" }),
    ],
    listColumns: ["type", "cert", "certifier", "valid_to", "status"],
    checks: (v) =>
      has(v, "valid_from", "valid_to") && s(v, "valid_to") < s(v, "valid_from")
        ? [{ level: "error", msg: "Valid-to date is before valid-from date." }]
        : [],
  },
  {
    slug: "traceability",
    step: "Annexe D",
    title: "Full traceability test",
    table: null,
    roles: ["admin"],
    icon: RouteIcon,
    group: "Annexes",
    mark: "extended",
    description:
      "Reconstruct the whole chain from a finished lot or a BIO lot — and downstream from any upstream entry point (recall simulation).",
    fields: [],
    listColumns: [],
  },

  /* ======================= HYGIENE & MAINTENANCE (H01–H07) ======================= */
  {
    slug: "cleaning-logs",
    step: "H01–H02",
    title: "Cleaning & disinfection",
    table: "cleaning_logs",
    roles: HYGIENE,
    icon: SprayCan,
    group: "Hygiene",
    mark: "new",
    guide: "H01 + H02",
    description: "Cleaning and disinfection of areas and equipment, with products and procedure.",
    fields: [
      millRef(),
      f("op_type", "Operation", "select", { options: ["Cleaning", "Disinfection"] }),
      f("area_or_equipment", "Area / equipment"),
      f("op_date", "Date", "date"),
      f("frequency", "Frequency"),
      f("equipment_used", "Equipment used"),
      f("product_used", "Product used", "text", { section: "Product" }),
      f("product_lot_no", "Product lot no."),
      f("product_supplier", "Product supplier"),
      f("concentration", "Concentration"),
      f("procedure", "Procedure", "textarea"),
      f("product_storage_conditions", "Product storage conditions"),
      f("operator", "Operator"),
    ],
    listColumns: ["op_date", "op_type", "area_or_equipment", "product_used", "operator"],
  },
  {
    slug: "hygiene-controls",
    step: "H03",
    title: "Hygiene controls",
    table: "hygiene_controls",
    roles: HYGIENE,
    icon: ShieldCheck,
    group: "Hygiene",
    mark: "new",
    guide: "H03",
    description: "Hygiene control points, results, deviations and corrective actions.",
    fields: [
      millRef(),
      f("control_point", "Control point"),
      f("control_date", "Control date", "date"),
      f("conformity_criterion", "Conformity criterion"),
      f("result", "Result", "text", { placeholder: "Compliant" }),
      f("deviation", "Deviation"),
      f("corrective_action", "Corrective action", "textarea"),
      f("controller", "Controller"),
    ],
    listColumns: ["control_date", "control_point", "result", "controller"],
  },
  {
    slug: "pest-control",
    step: "H04",
    title: "Pest control",
    table: "pest_control",
    roles: HYGIENE,
    icon: Bug,
    group: "Hygiene",
    mark: "new",
    guide: "H04",
    description: "Traps, locations, inspection frequency and biocide products used.",
    fields: [
      millRef(),
      f("trap_type", "Trap type"),
      f("location", "Location"),
      f("check_frequency", "Check frequency"),
      f("op_date", "Date", "date"),
      f("product_name", "Product name"),
      f("product_supplier", "Product supplier"),
      f("active_substance", "Active substance"),
      f("operator", "Operator"),
    ],
    listColumns: ["op_date", "trap_type", "location", "product_name", "operator"],
  },
  {
    slug: "maintenance-logs",
    step: "H05",
    title: "Maintenance log",
    table: "maintenance_logs",
    roles: HYGIENE,
    icon: Wrench,
    group: "Hygiene",
    mark: "new",
    guide: "H05",
    description: "Equipment interventions, downtime and result.",
    fields: [
      millRef(),
      f("equipment", "Equipment"),
      f("equipment_id", "Equipment ID"),
      f("intervention_date", "Intervention date", "date"),
      f("intervention_time", "Intervention time", "time"),
      f("downtime_min", "Downtime (min)", "number"),
      f("purpose", "Purpose"),
      f("result", "Result"),
      f("operator", "Operator"),
    ],
    listColumns: ["intervention_date", "equipment", "downtime_min", "result", "operator"],
  },
  {
    slug: "staff-medical",
    step: "H06",
    title: "Staff medical checks",
    table: "staff_medical",
    roles: ["admin"],
    icon: Stethoscope,
    group: "Hygiene",
    mark: "new",
    guide: "H06",
    description: "Health data — restricted to admin; to be documented in the privacy policy.",
    fields: [
      millRef(),
      f("full_name", "Full name"),
      f("function", "Function"),
      f("visit_place", "Visit place"),
      f("visit_date", "Visit date", "date"),
      f("doctor", "Doctor"),
      f("result", "Result", "text", { placeholder: "Fit" }),
      f("prescriptions", "Prescriptions", "textarea"),
    ],
    listColumns: ["visit_date", "full_name", "function", "result"],
  },
  {
    slug: "water-quality",
    step: "H07",
    title: "Water quality",
    table: "water_quality",
    roles: HYGIENE,
    icon: GlassWater,
    group: "Hygiene",
    mark: "new",
    guide: "H07",
    description: "Process water sampling — physico-chemical and microbiological criteria.",
    fields: [
      millRef(),
      f("plant", "Plant"),
      f("identifier", "Sample identifier"),
      f("sample_date", "Sample date", "date"),
      f("sample_time", "Sample time", "time"),
      f("controller", "Controller"),
      f("qa_manager", "QA manager"),
      f("production_manager", "Production manager"),
      f("water_origin", "Water origin"),
      f("physicochemical_criteria", "Physico-chemical criteria", "textarea"),
      f("microbiological_criteria", "Microbiological criteria", "textarea"),
    ],
    listColumns: ["sample_date", "identifier", "water_origin", "controller"],
  },

  /* =========================== REFERENCE DATA =========================== */
  {
    slug: "mills",
    step: "Ref",
    title: "Mills",
    table: "mills",
    roles: ALL_MILL,
    icon: Building2,
    group: "Reference",
    mark: "new",
    guide: "U01",
    description:
      "Mill identity (approval number) — referenced by machines, tanks, transports and hygiene logs.",
    fields: [
      f("mill_ref", "Mill ref. (approval no.)", "text", { placeholder: "MIL01" }),
      f("name", "Name"),
      f("full_name", "Full name"),
      f("address", "Address"),
      f("creation_date", "Creation date", "date"),
      f("legal_name", "Legal name"),
      f("machines_count", "Machines count", "number"),
      f("phone", "Phone"),
      f("fax", "Fax"),
      f("email", "Email"),
    ],
    listColumns: ["mill_ref", "name", "address", "machines_count"],
  },
  {
    slug: "machines",
    step: "Ref",
    title: "Machines",
    table: "machines",
    roles: ALL_MILL,
    icon: Cog,
    group: "Reference",
    mark: "new",
    guide: "U01",
    description: "Extraction machines and their capacities.",
    fields: [
      f("machine_no", "Machine no.", "text", { placeholder: "1" }),
      f("mill_ref", "Mill", "ref", ref("mills", "mill_ref")),
      f("machine_type", "Machine type", "text", { placeholder: "Continuous 2-phase" }),
      f("crush_capacity", "Crushing capacity", "text", { section: "Capacities" }),
      f("crush_power_kw", "Crushing power (kW)", "number"),
      f("rotation_speed", "Rotation speed"),
      f("malax_capacity", "Malaxing capacity"),
      f("press_capacity", "Press capacity"),
      f("press_pressure", "Press pressure"),
      f("centrifuge_capacity", "Centrifuge capacity"),
      f("centrifuge_speed", "Centrifuge speed"),
      f("supplier", "Supplier"),
    ],
    listColumns: ["machine_no", "mill_ref", "machine_type", "crush_capacity", "supplier"],
  },
  {
    slug: "tanks",
    step: "Ref",
    title: "Tanks",
    table: "tanks",
    roles: ALL_MILL,
    icon: Warehouse,
    group: "Reference",
    mark: "new",
    guide: "T04",
    description: "Storage tanks — kind BIO or CONV. A BIO lot is refused in a CONV tank.",
    fields: [
      f("tank_no", "Tank no.", "text", { placeholder: "Pile-BIO-01" }),
      f("mill_ref", "Mill", "ref", ref("mills", "mill_ref")),
      f("capacity_l", "Capacity (L)", "number"),
      f("kind", "Kind", "select", { options: ["BIO", "CONV"] }),
      f("assignment", "Assignment", "text", { placeholder: "100 % BIO dedicated" }),
    ],
    listColumns: ["tank_no", "mill_ref", "capacity_l", "kind", "assignment"],
  },
  {
    slug: "carriers",
    step: "Ref",
    title: "Carriers",
    table: "carriers",
    roles: ["amont", "huilerie", "logistique"],
    icon: Contact,
    group: "Reference",
    mark: "new",
    guide: "A01",
    description: "Carriers used for olive transport, bulk oil and export.",
    fields: [f("name", "Name"), f("company", "Company"), f("phone", "Phone")],
    listColumns: ["name", "company", "phone"],
  },
  {
    slug: "customers",
    step: "Ref",
    title: "Customers (consignees)",
    table: "customers",
    roles: ["logistique"],
    icon: Users,
    group: "Reference",
    mark: "new",
    guide: "X01",
    description: "Consignees of shipments — used by downstream traceability and recall simulation.",
    fields: [
      f("code", "Code", "text", { placeholder: "CLI-FR-001" }),
      f("legal_name", "Legal name"),
      f("entity_type", "Entity type", "select", { options: ["Natural person", "Legal entity"] }),
      f("address", "Address"),
      f("country", "Country"),
      f("phone", "Phone"),
    ],
    listColumns: ["code", "legal_name", "country", "entity_type"],
  },
];

export const UPSTREAM_STEPS = STEPS.filter((x) => x.group === "Upstream");
export const CHAIN_STEPS = STEPS.filter((x) => x.group === "Chain");
export const RECORD_STEPS = STEPS.filter((x) => x.group === "Records");
export const ANNEXE_STEPS = STEPS.filter((x) => x.group === "Annexes");
export const HYGIENE_STEPS = STEPS.filter((x) => x.group === "Hygiene");
export const REFERENCE_STEPS = STEPS.filter((x) => x.group === "Reference");

export const PUBLIC_LINKS = [
  { title: "Store", icon: ShoppingBag, to: "/products" as const },
  { title: "Verify a bottle", icon: QrCode, to: "/passport" as const },
];
export const DashboardIcon = LayoutDashboard;

export const getStep = (slug: string) => STEPS.find((x) => x.slug === slug);
export const stepVisible = (st: StepSpec, role: Role) =>
  role === "admin" || st.roles.includes(role);

export const fieldLabel = (st: StepSpec, key: string) =>
  st.fields.find((x) => x.key === key)?.label ?? key;
export const fieldOf = (st: StepSpec, key: string) => st.fields.find((x) => x.key === key);

/** Compact nav badge: "Step 04.1" → "04.1", "Annexe A" → "A", "H01–H02" → "H01", "Ref" → "◆". */
export function stepBadge(step: string) {
  const m =
    step.match(/^Step\s+([\d.]+)$/i) ??
    step.match(/^Annexe\s+([A-D])$/i) ??
    step.match(/^(H\d{2})/);
  if (m) return (m[1] ?? "").toUpperCase();
  return step === "Ref" ? "◆" : "•";
}

export function statusTone(v: string): "ok" | "warn" | "bad" | "neutral" {
  const x = v.toLowerCase();
  if (/(non-compliant|failed|alert|inactive|incomplete|rejected|downgraded)/.test(x)) return "bad";
  if (
    /(pending|progress|draft|soon|review|preparing|open|invited|transit|conversion|shipped)/.test(x)
  )
    return "warn";
  if (
    /(complete|compliant|anchored|active|valid|sealed|pressed|delivered|success|normal|organic|extra|control|intact|released|conforme|fit)/.test(
      x,
    )
  )
    return "ok";
  return "neutral";
}

/* ------------------------------------------------------------------ seeds */

const MILL = "MIL01";
const PRODUCER = "Z01A1001";
const PLOT = "Z01A100101";
const HARVEST = "Z01A1001011711";
const SUPPLY = "Z01A1001011711-1";
const TRIT = "MIL01-1-1811-0920";
const PROD_LOT = "MIL01-01-001";
const SHIPMENT = "SHP-MSNU45123-1811";

export const SEED: Record<TableName, Row[]> = {
  olive_receptions: [
    {
      reception_date: "2026-11-18",
      reception_time: "07:45",
      bio_lot: "BIO-181120260001",
      producer_ref: PRODUCER,
      plot_ref: PLOT,
      plot_bio_status: "Certified organic (100 %)",
      certifier: "Ecocert (TN-BIO-001) / CCPB (TN-BIO-008)",
      bio_cert_no: "CERT-BIO-2026-884 (valid 31/12/2026)",
      campaign: "2026/2027",
      governorate: "Sfax",
      delegation: "Bir Ali",
      variety: "Chemlali",
      olive_state: "Healthy",
      transport_ref: "1",
      intermediary_ref: null,
      truck_plate: "100 TU 9100",
      truck_full_kg: 7000,
      truck_empty_kg: 1500,
      net_olives_kg: 5500,
    },
  ],
  purge_attestations: [
    {
      doc_no: "NET-TRIT-2026-118 / SEP-BIO-018",
      bio_lot: "BIO-181120260001",
      trituration_lot: TRIT,
      intervention_datetime: "18/11/2026 — 08:15 to 09:15",
      site: "Huilerie Baraka BIO — Bir Ali, Sfax (Tunisia)",
      line_equipment: "Machine 1 (POLAT) + malaxers 2, 3, 4 & 5 + decanter",
      olive_split: "5 500 kg received : 500 kg purge + 5 000 kg BIO",
      purged_oil: "100 kg → downgraded extra virgin conventional (tank CONV-04)",
      cp_palox: true,
      cp_cleaning: true,
      cp_purge: true,
      cp_downgrade: true,
      cp_switch: true,
      quality_decision: "Validated zero mixing — 5 000 kg BIO pressed, 1 000 kg oil to Pile-BIO-01",
      operator: "M. Karim Trabelsi — 18/11/2026 09:05 (signed)",
      quality_manager: "Mill quality manager — 18/11/2026 09:15 (validated)",
    },
  ],
  trituration_logs: [
    {
      trituration_lot: TRIT,
      date: "2026-11-18",
      time: "09:20",
      end_time: "11:05",
      bio_lot: "BIO-181120260001",
      mill_ref: MILL,
      machine_ref: "1",
      bio_pass_mode: "Purge 500 kg BIO + BIO pass",
      cleaning_sheet: "NET-TRIT-2026-118 / SEP-BIO-018",
      olives_total_kg: 5500,
      purge_olives_kg: 500,
      bio_olives_kg: 5000,
      palox_nos: "BIO-1 to BIO-12",
      speed_th: 2,
      malaxing_temp: 27,
      water_pressure: 200,
      malaxer_no: "2, 3, 4, 5",
      oil_bio_kg: 1000,
      oil_purge_kg: 100,
      bio_tank: "Pile-BIO-01",
      yield_pct: 20.0,
      separation_status: "Validated zero mixing (500 kg purge)",
    },
  ],
  mill_stocks: [
    {
      production_lot: PROD_LOT,
      date: "2026-11-18",
      mill_ref: MILL,
      tank_no: "Pile-BIO-01",
      tank_assignment: "100 % BIO dedicated",
      fill_no: 1,
      trituration_lot: TRIT,
      fill_start_date: "2026-11-18",
      fill_end_date: "2026-11-18",
      in_kg: 1000,
      out_kg: 0,
      bio_lot: "BIO-181120260001",
      balance_kg: 1000,
      acidity_min: 0.2,
      acidity_max: 0.8,
      initial_serial_no: 1,
    },
    {
      production_lot: PROD_LOT,
      date: "2026-11-18",
      mill_ref: MILL,
      tank_no: "Pile-BIO-01",
      tank_assignment: "100 % BIO dedicated",
      fill_no: 1,
      trituration_lot: TRIT,
      fill_start_date: "2026-11-18",
      fill_end_date: "2026-11-18",
      in_kg: 0,
      out_kg: 1000,
      bio_lot: "BIO-181120260001",
      balance_kg: 0,
      acidity_min: 0.2,
      acidity_max: 0.8,
      initial_serial_no: 1,
    },
  ],
  tank_wash_certs: [
    {
      cert_no: "LAV-CIT-2026-045",
      carrier_ref: "Trans-Olives Sud",
      wash_datetime: "18/11/2026 — 11:30 to 12:15",
      wash_station: "Agro-Clean Sfax — approval TN-LAV-014",
      carrier_driver: "Trans-Olives Sud / RAMI",
      tractor_tanker: "100 TU 1001 / stainless tanker 123456 (1 compartment)",
      previous_load: "Extra virgin olive oil (compatible food product)",
      prewash_ok: true,
      prewash_value: "55 °C / 10 min",
      detergent_ok: true,
      detergent_value: "Food-safe soda 1.5 % / 75 °C / 15 min",
      disinfection_ok: true,
      disinfection_value: "Peracetic acid 0.2 % / 10 min contact",
      rinse_ok: true,
      rinse_value: "pH 7.1 — tank dry & odourless",
      sealing_ok: true,
      seal_nos: "SC-9012 / SC-9013",
      quality_decision:
        "Tank clean, odourless, dry — fit for BIO bulk olive oil (lot BIO-181120260001, 1 000 kg)",
      station_signature: "Agro-Clean Sfax — operator H. Mejri (stamped)",
      seals_check: "SC-9012 / SC-9013 intact at load & reception (validated)",
    },
  ],
  bulk_loadings: [
    {
      date: "2026-11-18",
      production_lot: PROD_LOT,
      carrier_ref: "Trans-Olives Sud",
      transport_mode: "Bulk tanker",
      destination: "ISQL packing unit — Sousse",
      vehicle_cleanliness: "Clean",
      wash_cert_no: "LAV-CIT-2026-045",
      seal_nos: "SC-9012 / SC-9013",
      truck_plate: "100 TU 1001",
      tanker_no: "123456",
      driver: "RAMI",
      bio_tank: "Pile-BIO-01",
      bio_lot: "BIO-181120260001",
      truck_empty_kg: 13000,
      truck_full_kg: 14000,
      net_qty_kg: 1000,
      bio_validation: "BIO compliant",
    },
  ],
  bottling_receptions: [
    {
      date: "2026-11-18",
      supplier: "Huilerie Baraka BIO",
      supplier_address: "Bir Ali, Sfax",
      supplier_cert: "CERT-HUIL-BIO-2026-12",
      transaction_cert: "TN-2026-00419",
      seals_integrity: "Intact (SC-9012 / SC-9013)",
      truck_plate: "100 TU 1001",
      driver: "RAMI",
      origin_lot: "BIO-181120260001",
      reception_lot: "R-BIO-18112026-01",
      storage_tank: "C-BIO-01",
      truck_full_kg: 14000,
      truck_empty_kg: 13000,
      net_qty_kg: 1000,
      lab_report_ref: "LAB-INT-2026-018",
      release_status: "BIO released",
    },
  ],
  blending_filtrations: [
    {
      date: "2026-11-18",
      qty_engaged: 1000,
      tanks_used: "C-BIO-01",
      blended_lot: "R-BIO-18112026-01",
      filter_line: "FILTRE-BIO-01",
      purge_validation: "Purge 50 kg + new plates validated",
      filtration_tank: "CF-BIO-01",
      filtration_loss_kg: 70,
      purge_loss_kg: 50,
      loss_pct: 7.0,
      filters_count: 4,
      filtration_duration_min: 95,
      operator: "S. Gharbi",
      filtered_qty: 930,
      filtered_lot: "F-BIO-18112026-01",
      lab_report_ref: "LAB-INT-2026-019",
      quality_status: "BIO compliant",
    },
  ],
  bottling_packaging: [
    {
      production_date: "2026-11-18",
      filtration_tank: "CF-BIO-01",
      filtered_lot: "F-BIO-18112026-01",
      sales_order: "CV42-BIO",
      article: "Dorica 250 ×12 ('Brand X') glass bottle BIO",
      bottles: 3072,
      destination: "France",
      dating_format: "PD 11/2026 — ED 11/2028",
      pallets: 1,
      cartons: 256,
      finished_lot: "L.BIO.26001",
      packaging_supply_ref: "VRL-2026-1102",
      serial_start: 1,
      serial_end: 3072,
      traceability_code: "L.BIO.26001-0001",
      unit_volume_ml: 250,
      bottles_per_carton: 12,
      carton_nos: "C-0001 → C-0256",
      acidity_max_limit: 0.8,
      bottle: "Dorica glass bottle 250 ml",
      cap: "Alu capsule 31.5×24 mm",
      label: "Green FR-BIO label",
      brand: "Brand X",
      denomination: "Extra virgin olive oil — organic",
      net_content: "250 ml",
      manufacturer_address: "ISQL Olive Oil Export — Sousse, Tunisia",
      storage_instructions: "Store away from light and heat",
      organoleptic: "Medium green fruity (3.5), light bitterness, no defects",
      euroleaf: "Euroleaf + TN-BIO-001 / CCPB (TN-BIO-008)",
      origin_mention: "Agriculture Tunisia",
      labeling_check: "EU 2018/848 compliant",
      filtered_kg: 930,
      bottled_kg: 703.5,
      remainder_kg: 226.5,
    },
  ],
  coi_certificates: [
    {
      coi_no: "TN-COI-2026-00419 — 18/11/2026 (TRACES NT)",
      control_body: "Ecocert SA (TN-BIO-001)",
      origin_country: "Tunisia",
      destination_country: "France (EU)",
      exporter: "ISQL Olive Oil Export — Sousse, Tunisia",
      importer: "EuroBio Distribution SAS — Marseille, France",
      transport: "Sea — container MSNU45123 (clean & dry)",
      shipment_ref: SHIPMENT,
      finished_lot: "L.BIO.26001",
      transaction_ref: "TN-2026-00419",
      qty_weight: "3 072 bottles / 703.5 kg net oil",
      org_declaration: "EU 2018/848 compliant — qualified electronic e-Seal (TRACES NT)",
      export_visa: "Lot L.BIO.26001 — validated",
    },
  ],
  export_shipments: [
    {
      shipment_code: SHIPMENT,
      load_date: "2026-11-18",
      departure_time: "16:30",
      consignee_ref: "CLI-FR-001",
      carrier_ref: "Sousse Logistique",
      transport_means: "Container truck",
      transport_plate: "200 TU 4455",
      transport_conditions: "Dry container, 15–25 °C",
      oil_total_kg: 703.5,
      article: "Dorica 250 ×12 ('Brand X') glass bottle BIO",
      destination: "France",
      bottles_ordered: 3072,
      production_date: "2026-11-18",
      finished_lot: "L.BIO.26001",
      container_state: "Clean & dry",
      container_no: "MSNU45123",
      pallets: 1,
      bottles_shipped: 3072,
      coi_ref: "TN-COI-2026-00419 — 18/11/2026 (TRACES NT)",
      export_validation: "BIO shipment validated",
      pl_ref: "PL-EXP-2026-089",
      pl_date: "2026-11-18",
      pl_details:
        "1 filmed pallet | 256 cartons (12 × 250 ml) | 3 072 Dorica BIO bottles | net oil 703.5 kg | goods gross 1 450 kg | container tare MSNU45123 2 300 kg | gross 3 750 kg",
      pl_status: "Compliant (3 072 bottles / 1 pal. / 256 cartons)",
      inv_ref: "INV-EXP-2026-142",
      inv_date: "2026-11-18",
      inv_details:
        "Order CV42-BIO | Client: EuroBio Distribution SAS (France) | 3 072 bottles extra virgin BIO olive oil (HS 1509 20 00) | lot L.BIO.26001 | linked COI",
      inv_status: "Compliant (validated for BIO export)",
    },
  ],
  lab_analyses: [
    {
      stage: "Olives — reception",
      report_no: "LAB-REC-2026-007",
      linked_lot: "BIO-181120260001",
      tank: null,
      sample_ref: null,
      sampling_date: "2026-11-18",
      acidity: 0.2,
      oil_content_pct: 20.4,
      maturity_index: 3.5,
      moisture_pct: 48.2,
      impurities_pct: 1.2,
      pesticides: "Not detected (< LOQ)",
      heavy_metals: null,
      verdict: "Compliant — olives accepted for BIO milling",
    },
    {
      stage: "Post-milling",
      report_no: "LAB-HUI-2026-031",
      linked_lot: "BIO-181120260001",
      tank: "Pile-BIO-01",
      sample_ref: "Pile-BIO-01",
      sampling_date: "2026-11-18",
      acidity: 0.22,
      k232: 1.7,
      k270: 0.13,
      delta_k: null,
      peroxide: 6.9,
      defects_median: null,
      fruity_median: null,
      pesticides: null,
      phthalates: null,
      mosh_moah: null,
      verdict: "Compliant — extra virgin BIO; storage allowed in Pile-BIO-01",
    },
    {
      stage: "Packing reception",
      report_no: "LAB-INT-2026-018",
      linked_lot: "R-BIO-18112026-01",
      tank: "C-BIO-01",
      sampling_date: "2026-11-18",
      acidity: 0.25,
      k232: 1.71,
      k270: 0.13,
      delta_k: null,
      peroxide: 7.4,
      defects_median: null,
      fruity_median: null,
      pesticides: null,
      phthalates: null,
      mosh_moah: null,
      verdict: "Compliant — low drift vs LAB-HUI-2026-031; unloading allowed",
    },
    {
      stage: "Post-filtration",
      report_no: "LAB-INT-2026-019",
      linked_lot: "F-BIO-18112026-01",
      tank: "CF-BIO-01",
      sampling_date: "2026-11-18",
      acidity: 0.27,
      k232: 1.72,
      k270: 0.14,
      delta_k: null,
      peroxide: 7.8,
      defects_median: null,
      fruity_median: null,
      pesticides: null,
      phthalates: null,
      mosh_moah: null,
      verdict: "Compliant — released for bottling",
    },
    {
      stage: "External — finished lot",
      report_no: "RA-EXT-BIO-26001",
      linked_lot: "L.BIO.26001",
      tank: null,
      sampling_date: "2026-11-18",
      acidity: 0.28,
      k232: 1.75,
      k270: 0.15,
      delta_k: 0.001,
      peroxide: 8.2,
      defects_median: 0,
      fruity_median: 3.5,
      pesticides: "Not detected (< LOQ ; LOQ ≤ 0.01 mg/kg)",
      heavy_metals: "Pb < 0.02 mg/kg · As < 0.02 mg/kg",
      phthalates: "Not detected (< LOQ = 0.05 mg/kg)",
      mosh_moah: "< LOQ (MOSH < 1.0 ; MOAH < 0.5 mg/kg)",
      verdict: "Compliant — IOC/T.15/NC No 3/Rev.22/2026",
    },
  ],
  company_certificates: [
    {
      type: "Producer",
      cert: "CERT-BIO-2026-884 (valid 31/12/2026) — Salah Ben Ali",
      certifier: "Ecocert (TN-BIO-001) — EU 2018/848",
      producer_ref: PRODUCER,
      valid_from: "2026-01-01",
      valid_to: "2026-12-31",
      status: "Valid",
    },
    {
      type: "Mill",
      cert: "CERT-HUIL-BIO-2026-12 (valid 31/12/2026) — Huilerie Baraka BIO",
      certifier: "Ecocert (TN-BIO-001) — EU 2018/848",
      valid_from: "2026-01-01",
      valid_to: "2026-12-31",
      status: "Valid",
    },
    {
      type: "Packing unit",
      cert: "CERT-BIO-COND-2026-057 (valid 31/12/2026) — ISQL packing unit",
      certifier: "Ecocert (TN-BIO-001) — EU 2018/848",
      valid_from: "2026-01-01",
      valid_to: "2026-12-31",
      status: "Valid",
    },
    {
      type: "Exporter",
      cert: "CERT-BIO-EXP-2026-031 (valid 31/12/2026) — ISQL Olive Oil Export, Sousse",
      certifier: "Ecocert (TN-BIO-001) — EU 2018/848",
      valid_from: "2026-01-01",
      valid_to: "2026-12-31",
      status: "Valid",
    },
  ],

  /* ---------------- OLEOTrace alignment — new tables ---------------- */
  producer_groups: [
    {
      group_code: "Z01A",
      group_name: "Groupement BIO Bir Ali",
      zone_code: "Z01",
      zone_name: "Sfax — Bir Ali",
      address: "Route de Gafsa km 42, Bir Ali, Sfax",
    },
  ],
  producers: [
    {
      producer_code: PRODUCER,
      last_name: "Ben Ali",
      first_name: "Salah",
      order_no: 1001,
      group_ref: "Z01A",
      address: "Bir Ali, Sfax",
      campaign: "2026/2027",
      bio_cert_no: "CERT-BIO-2026-884 (valid 31/12/2026)",
      certifier: "Ecocert (TN-BIO-001) / CCPB (TN-BIO-008)",
      cert_valid_to: "2026-12-31",
      conversion_status: "Organic",
    },
  ],
  plots: [
    {
      plot_ref: PLOT,
      plot_no: 1,
      producer_ref: PRODUCER,
      area_ha: 12.5,
      trees_count: 1250,
      variety: "Chemlali",
      variety_pct: 100,
      plant_supplier: "Pépinière régionale de Sfax",
      planting_age_years: 35,
      responsible: "Salah Ben Ali",
      adjacent_crops: "Organic almond trees (north), fallow land (south)",
      intercrops: "None",
      bio_status: "Certified organic (100 %)",
      conversion_end_date: "2019-11-30",
      gps: "34.7406 N, 10.1012 E",
    },
  ],
  farming_operations: [
    {
      plot_ref: PLOT,
      op_type: "Pruning",
      op_no: 1,
      op_date: "2026-02-20",
      operator: "Salah Ben Ali",
      pruning_type: "Maintenance pruning",
    },
    {
      plot_ref: PLOT,
      op_type: "Fertilisation",
      op_no: 2,
      op_date: "2026-03-12",
      operator: "Salah Ben Ali",
      fertilizer_nature: "Organic compost (sheep manure)",
      dose: "5 t/ha",
      application_mode: "Spreading under canopy",
      supplier: "Coop. Bir Ali",
      storage_conditions: "Covered, dry",
      product_acquisition_date: "2026-03-01",
    },
    {
      plot_ref: PLOT,
      op_type: "Phytosanitary treatment",
      op_no: 3,
      op_date: "2026-05-15",
      operator: "Salah Ben Ali",
      treatment_object: "Olive leaf spot (Cycloconium)",
      product: "Bouillie bordelaise 20 %",
      active_substance: "Copper (Bordeaux mixture)",
      supplier: "AgroBio Sfax",
      dose: "2 kg/hl",
      application_mode: "Spraying",
      storage_conditions: "Locked phyto store",
      product_acquisition_date: "2026-05-02",
      authorized_input: true,
      pre_harvest_days: 186,
    },
  ],
  intermediaries: [
    {
      code: "INT-01",
      name: "Collecteur Sfax Sud",
      address: "Agareb, Sfax",
      group_ref: null,
      zone_code: null,
    },
  ],
  harvest_lots: [
    {
      harvest_lot: HARVEST,
      plot_ref: PLOT,
      intermediary_ref: null,
      harvest_date: "2026-11-17",
      qty_kg: 5500,
      harvest_mode: "Comb",
      harvest_conditions: "Dry weather, nets under trees",
      farm_storage_days: 1,
      farm_storage_conditions: "Ventilated BIO palox, shaded",
      operator: "Salah Ben Ali",
    },
  ],
  carriers: [
    { name: "Transport Agricole Bir Ali", company: "TAB SARL", phone: "+216 74 000 101" },
    { name: "Trans-Olives Sud", company: "Trans-Olives Sud SA", phone: "+216 74 000 202" },
    { name: "Sousse Logistique", company: "Sousse Logistique SA", phone: "+216 73 000 303" },
  ],
  transports: [
    {
      transport_ref: 1,
      carrier_ref: "Transport Agricole Bir Ali",
      delivery_date: "2026-11-18",
      qty_kg: 5500,
      transport_mode: "Crates",
      transport_means: "Truck",
      plate: "100 TU 9100",
      destination: MILL,
    },
  ],
  transport_lots: [{ transport_ref: "1", harvest_lot: HARVEST, qty_kg: 5500, supply_lot: SUPPLY }],
  reception_items: [
    {
      bio_lot: "BIO-181120260001",
      supply_lot: SUPPLY,
      qty_delivered_kg: 5500,
      maturity_index: 3.5,
      acidity_pct: 0.2,
      oil_content_pct: 20.4,
      pesticide_screening: "Not detected",
      impurities_pct: 1.2,
      moisture_pct: 48.2,
      oil_loss_pomace_pct: 4.5,
      mill_storage_days: 0,
      mill_storage_conditions: "Dedicated BIO palox zone, ventilated",
    },
  ],
  mills: [
    {
      mill_ref: MILL,
      name: "Huilerie Baraka BIO",
      full_name: "Huilerie Baraka BIO — unité de trituration",
      address: "Bir Ali, Sfax, Tunisia",
      creation_date: "2008-09-01",
      legal_name: "Baraka BIO SARL",
      machines_count: 1,
      phone: "+216 74 000 400",
      fax: "+216 74 000 401",
      email: "contact@baraka-bio.tn",
    },
  ],
  machines: [
    {
      machine_no: "1",
      mill_ref: MILL,
      machine_type: "Continuous 2-phase (POLAT)",
      crush_capacity: "2 t/h",
      crush_power_kw: 30,
      rotation_speed: "3 000 rpm",
      malax_capacity: "4 × 1 500 kg",
      press_capacity: "—",
      press_pressure: "—",
      centrifuge_capacity: "2.5 t/h",
      centrifuge_speed: "3 600 rpm",
      supplier: "POLAT Makina",
    },
  ],
  trituration_inputs: [
    {
      trituration_lot: TRIT,
      supply_lot: SUPPLY,
      qty_delivered_kg: 5500,
      qty_triturated_kg: 5500,
      mill_storage_days: 0,
      selection_criterion: "Origin",
    },
  ],
  trituration_process: [
    {
      trituration_lot: TRIT,
      defoliation_mode: "Blower defoliator",
      leaf_rate_pct: 1.5,
      defoliation_operator: "A. Kammoun",
      wash_mode: "Recirculating water washer",
      wash_water_l: 800,
      wash_water_quality: "Potable (H07 compliant)",
      wash_operator: "A. Kammoun",
      crush_duration_min: 165,
      crush_operator: "K. Trabelsi",
      malax_duration_min: 45,
      malax_temp_c: 27,
      malax_operator: "K. Trabelsi",
      press_duration_min: null,
      scourtins_count: null,
      press_operator: null,
      centrifuge_water_added_l: 0,
      centrifuge_qty_kg: 5500,
      centrifuge_duration_min: 165,
      centrifuge_operator: "K. Trabelsi",
      decant_duration_min: 60,
      filters_count: 0,
      decant_operator: "K. Trabelsi",
    },
  ],
  oil_production: [
    {
      trituration_lot: TRIT,
      production_date: "2026-11-18",
      olives_kg: 5500,
      oil_produced_kg: 1100,
      oil_stored_kg: 1100,
      oil_selfconsumed_kg: 0,
      pomace_kg: 2950,
      vegetation_water_kg: 1400,
      mass_balance_gap_kg: 50,
      oil_content_pct: 20,
      acidity: 0.22,
      peroxide: 6.9,
      pesticides: "Not detected (< LOQ)",
      lab_report_ref: "LAB-HUI-2026-031",
      production_lot: PROD_LOT,
    },
  ],
  tanks: [
    {
      tank_no: "Pile-BIO-01",
      mill_ref: MILL,
      capacity_l: 5000,
      kind: "BIO",
      assignment: "100 % BIO dedicated",
    },
    {
      tank_no: "Pile-BIO-02",
      mill_ref: MILL,
      capacity_l: 5000,
      kind: "BIO",
      assignment: "100 % BIO dedicated",
    },
    {
      tank_no: "CONV-04",
      mill_ref: MILL,
      capacity_l: 3000,
      kind: "CONV",
      assignment: "Downgraded purge oil",
    },
  ],
  packaging_supplies: [
    {
      supplier_code: "EMB-01",
      supplier: "Verrerie Méditerranée",
      delivery_date: "2026-11-10",
      lot_no: "VRL-2026-1102",
      packaging_type: "Glass",
      unit_volume_ml: 250,
      global_migration: "< 10 mg/dm² (compliant)",
      specific_migration: "Pb, Cd below limits",
      food_contact_declaration: "Compliant — Reg. (EU) 10/2011 & 1935/2004",
      storage_conditions: "Dry, dust-free, filmed pallets",
    },
    {
      supplier_code: "EMB-02",
      supplier: "Capsules Sahel",
      delivery_date: "2026-11-10",
      lot_no: "ALU-2026-0877",
      packaging_type: "Aluminium",
      unit_volume_ml: null,
      global_migration: "< 10 mg/dm² (compliant)",
      specific_migration: "—",
      food_contact_declaration: "Compliant — Reg. (EU) 10/2011",
      storage_conditions: "Closed cartons",
    },
  ],
  customers: [
    {
      code: "CLI-FR-001",
      legal_name: "EuroBio Distribution SAS",
      entity_type: "Legal entity",
      address: "12 quai de la Joliette, 13002 Marseille",
      country: "France",
      phone: "+33 4 91 00 00 00",
    },
  ],
  shipment_pallets: [
    {
      shipment_code: SHIPMENT,
      pallet_no: 1,
      finished_lot: "L.BIO.26001",
      traceability_code: "L.BIO.26001-0001",
      carton_nos: "C-0001 → C-0256",
      cartons_count: 256,
      bottles_per_carton: 12,
      unit_volume_ml: 250,
    },
  ],
  cleaning_logs: [
    {
      mill_ref: MILL,
      op_type: "Cleaning",
      area_or_equipment: "Milling line 1 (crusher, malaxers, decanter)",
      op_date: "2026-11-18",
      frequency: "Before each BIO pass",
      equipment_used: "High-pressure hot-water cleaner",
      product_used: "Alkaline food-safe detergent",
      product_lot_no: "DET-2611",
      product_supplier: "Hygiène Sud",
      concentration: "1 %",
      procedure: "Dry scrape → hot-water rinse 60 °C → detergent → potable rinse",
      product_storage_conditions: "Chemical store, locked",
      operator: "M. Karim Trabelsi",
    },
  ],
  hygiene_controls: [
    {
      mill_ref: MILL,
      control_point: "Malaxer surfaces after cleaning",
      control_date: "2026-11-18",
      conformity_criterion: "No residue, ATP < 150 RLU",
      result: "Compliant (ATP 82 RLU)",
      deviation: "None",
      corrective_action: "—",
      controller: "Mill quality manager",
    },
  ],
  pest_control: [
    {
      mill_ref: MILL,
      trap_type: "Rodent bait station",
      location: "Olive reception yard — 6 stations",
      check_frequency: "Weekly",
      op_date: "2026-11-16",
      product_name: "Non-toxic monitoring block",
      product_supplier: "Anti-Nuisibles Sfax",
      active_substance: "None (monitoring)",
      operator: "Anti-Nuisibles Sfax — technician",
    },
  ],
  maintenance_logs: [
    {
      mill_ref: MILL,
      equipment: "Decanter",
      equipment_id: "DEC-01",
      intervention_date: "2026-11-10",
      intervention_time: "14:00",
      downtime_min: 90,
      purpose: "Pre-season bearing check & lubrication (food-grade grease)",
      result: "OK",
      operator: "POLAT service technician",
    },
  ],
  staff_medical: [
    {
      mill_ref: MILL,
      full_name: "Karim Trabelsi",
      function: "Line operator",
      visit_place: "Occupational health centre, Sfax",
      visit_date: "2026-10-05",
      doctor: "Dr. N. Haddad",
      result: "Fit",
      prescriptions: "—",
    },
  ],
  water_quality: [
    {
      mill_ref: MILL,
      plant: "Huilerie Baraka BIO",
      identifier: "EAU-2026-11-01",
      sample_date: "2026-11-15",
      sample_time: "08:30",
      controller: "Lab. régional Sfax",
      qa_manager: "Mill quality manager",
      production_manager: "Production manager",
      water_origin: "SONEDE public network",
      physicochemical_criteria: "pH 7.4 · conductivity 1 150 µS/cm · nitrates 18 mg/L — compliant",
      microbiological_criteria: "E. coli 0/100 ml · enterococci 0/100 ml — compliant",
    },
  ],
};

/* Public consumer table — Étape 01 COI/IOC parameters for the finished lot */
export const TRACE_ANALYSES = [
  ["Free acidity (% oleic)", "0.28", "≤ 0.80 %"],
  ["K270 extinction", "0.15", "≤ 0.22"],
  ["K232 extinction", "1.75", "≤ 2.50"],
  ["Delta K (ΔK)", "0.001", "≤ 0.01"],
  ["Peroxide index (meq O₂/kg)", "8.2", "≤ 20.0"],
  ["Defects median (panel test)", "0", "0"],
  ["Fruity median (panel test)", "3.5", "> 0.0"],
  ["Pesticide multi-residues", "Not detected (< LOQ)", "MRL 0.01 mg/kg (EC 396/2005)"],
  ["Phthalates", "Not detected (< LOQ 0.05 mg/kg)", "EU 10/2011 migration limits"],
  ["Hydrocarbons (MOSH/MOAH)", "< LOQ", "Rec. EU 2017/84"],
] as const;
