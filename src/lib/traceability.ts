import {
  BadgeCheck,
  Cylinder,
  Droplets,
  Factory,
  FileCheck2,
  Filter,
  FlaskConical,
  LayoutDashboard,
  Package,
  PackageCheck,
  Recycle,
  Route as RouteIcon,
  Ship,
  ShoppingBag,
  Truck,
  Wheat,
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
] as const;
export type TableName = (typeof TABLES)[number];

export type Row = Record<string, string | number | boolean | null>;

export type Role = "admin" | "huilerie" | "exploitation" | "production" | "logistique";
export const ROLES: { id: Role; label: string; hint: string }[] = [
  { id: "admin", label: "Admin", hint: "All steps & records" },
  { id: "huilerie", label: "Huilerie (mill)", hint: "Steps 03–06 + annexes A/B" },
  { id: "exploitation", label: "Exploitation", hint: "Steps 07–08 + lab" },
  { id: "production", label: "Production", hint: "Step 09 bottling" },
  { id: "logistique", label: "Logistique", hint: "Annexe C + step 10" },
];

export type FieldType =
  "text" | "number" | "date" | "time" | "textarea" | "checkbox" | "select" | "ref";
export type Field = {
  key: string;
  label: string;
  type?: FieldType;
  placeholder?: string;
  options?: string[];
  refTable?: TableName;
  refKey?: string;
};

export type StepSpec = {
  slug: string;
  step: string;
  title: string;
  table: TableName | null;
  roles: Role[];
  icon: LucideIcon;
  group: "Chain" | "Records" | "Annexes";
  description: string;
  fields: Field[];
  listColumns: string[];
  qrFrom?: string;
};

const f = (
  key: string,
  label: string,
  type: FieldType = "text",
  extra?: Partial<Field>,
): Field => ({ key, label, type, ...extra });

/* -------------------------------------------------------------- step specs */

const ALL_MILL: Role[] = ["huilerie"];
const LAB_ROLES: Role[] = ["admin", "huilerie", "exploitation"];

export const STEPS: StepSpec[] = [
  {
    slug: "olive-reception",
    step: "Step 03",
    title: "BIO olive reception",
    table: "olive_receptions",
    roles: ALL_MILL,
    icon: Wheat,
    group: "Chain",
    description: "Plot check, upstream BIO certificates and weighbridge at the mill.",
    fields: [
      f("reception_date", "Reception date", "date"),
      f("reception_time", "Time", "time"),
      f("bio_lot", "BIO lot no.", "text", { placeholder: "BIO-181120260001" }),
      f("plot_no", "Plot no.", "text", { placeholder: "P-01" }),
      f("farmer_name", "Farmer name"),
      f("plot_bio_status", "Plot BIO status", "text", { placeholder: "Certified organic (100 %)" }),
      f("certifier", "Certifying body", "text", { placeholder: "Ecocert (TN-BIO-001)" }),
      f("bio_cert_no", "BIO cert. no. & validity", "text", {
        placeholder: "CERT-BIO-2026-884 (valid 31/12/2026)",
      }),
      f("campaign", "Season", "text", { placeholder: "2026/2027" }),
      f("governorate", "Governorate", "text", { placeholder: "Sfax" }),
      f("delegation", "Delegation", "text", { placeholder: "Bir Ali" }),
      f("variety", "Variety", "text", { placeholder: "Chemlali" }),
      f("olive_state", "Olive condition", "text", { placeholder: "Healthy" }),
      f("truck_plate", "Truck plate", "text", { placeholder: "100 TU 9100" }),
      f("truck_full_kg", "Truck full (kg)", "number"),
      f("truck_empty_kg", "Truck empty (kg)", "number"),
      f("net_olives_kg", "Net olives (kg)", "number"),
    ],
    listColumns: [
      "bio_lot",
      "plot_no",
      "farmer_name",
      "variety",
      "net_olives_kg",
      "reception_date",
    ],
  },
  {
    slug: "purge-attestation",
    step: "Annexe A",
    title: "Segregation & purge attestation",
    table: "purge_attestations",
    roles: ALL_MILL,
    icon: Recycle,
    group: "Annexes",
    description: "EU 2018/848: line purge with dedicated BIO olives and downgrade of purge oil.",
    fields: [
      f("doc_no", "Document / sheet no.", "text", { placeholder: "NET-TRIT-2026-118" }),
      f("bio_lot", "Linked BIO lot", "ref", { refTable: "olive_receptions", refKey: "bio_lot" }),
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
    listColumns: ["doc_no", "bio_lot", "intervention_datetime", "quality_decision"],
  },
  {
    slug: "milling",
    step: "Step 04",
    title: "BIO milling log",
    table: "trituration_logs",
    roles: ALL_MILL,
    icon: Factory,
    group: "Chain",
    description: "Physical segregation, purge and extraction on the dedicated BIO line.",
    fields: [
      f("date", "Date", "date"),
      f("time", "Time", "time"),
      f("bio_lot", "BIO lot", "ref", { refTable: "olive_receptions", refKey: "bio_lot" }),
      f("bio_pass_mode", "BIO pass mode", "text", { placeholder: "Purge 500 kg BIO + BIO pass" }),
      f("cleaning_sheet", "Cleaning / purge sheet no.", "ref", {
        refTable: "purge_attestations",
        refKey: "doc_no",
      }),
      f("olives_qty", "Olives qty (kg)", "text", { placeholder: "5 500 (500 purge + 5 000 BIO)" }),
      f("palox_nos", "Dedicated BIO palox nos", "text", { placeholder: "BIO-1 to BIO-12" }),
      f("machine", "Milling machine", "text", { placeholder: "Machine 1 (POLAT)" }),
      f("speed_th", "Speed (t/h)", "number"),
      f("malaxing_temp", "Malaxing temp. (°C)", "number"),
      f("water_pressure", "Water pressure (L/h)", "number"),
      f("malaxer_no", "Malaxer no.", "text"),
      f("oil_extracted", "Oil extracted (kg)", "text", { placeholder: "1 000 BIO (+100 conv.)" }),
      f("bio_tank", "Dedicated BIO tank", "text", { placeholder: "Pile-BIO-01" }),
      f("yield_pct", "Yield (%)", "number"),
      f("separation_status", "Separation status", "text", { placeholder: "Validated zero mixing" }),
    ],
    listColumns: ["bio_lot", "date", "machine", "oil_extracted", "yield_pct", "separation_status"],
  },
  {
    slug: "mill-stock",
    step: "Step 05",
    title: "Mill stock — BIO tanks",
    table: "mill_stocks",
    roles: ALL_MILL,
    icon: Cylinder,
    group: "Chain",
    description: "Material accounting in 100 % BIO-dedicated tanks.",
    fields: [
      f("date", "Date", "date"),
      f("tank_no", "BIO tank no.", "text", { placeholder: "Pile-BIO-01" }),
      f("tank_assignment", "Tank assignment", "text", { placeholder: "100 % BIO dedicated" }),
      f("in_kg", "In (kg)", "number"),
      f("out_kg", "Out (kg)", "number"),
      f("bio_lot", "BIO lot", "ref", { refTable: "olive_receptions", refKey: "bio_lot" }),
      f("balance_kg", "BIO tank balance (kg)", "number"),
    ],
    listColumns: ["date", "tank_no", "in_kg", "out_kg", "balance_kg", "bio_lot"],
  },
  {
    slug: "tank-wash",
    step: "Annexe B",
    title: "Tanker wash certificate",
    table: "tank_wash_certs",
    roles: ALL_MILL,
    icon: Droplets,
    group: "Annexes",
    description: "CIP wash certificate for food-grade tankers before BIO bulk transport.",
    fields: [
      f("cert_no", "Wash cert. no.", "text", { placeholder: "LAV-CIT-2026-045" }),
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
    listColumns: ["cert_no", "wash_datetime", "wash_station", "seal_nos"],
  },
  {
    slug: "bulk-loading",
    step: "Step 06",
    title: "BIO bulk loading",
    table: "bulk_loadings",
    roles: ALL_MILL,
    icon: Truck,
    group: "Chain",
    description:
      "Tanker inspection, wash certificate, seals and departure weighing — mill to packing plant.",
    fields: [
      f("date", "Date", "date"),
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
    listColumns: ["date", "bio_lot", "truck_plate", "net_qty_kg", "bio_validation"],
  },
  {
    slug: "packing-reception",
    step: "Step 07",
    title: "BIO oil reception — packing plant",
    table: "bottling_receptions",
    roles: ["exploitation"],
    icon: PackageCheck,
    group: "Chain",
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
      f("release_status", "Release status", "text", { placeholder: "BIO released" }),
    ],
    listColumns: ["reception_lot", "date", "supplier", "net_qty_kg", "release_status"],
  },
  {
    slug: "blending-filtration",
    step: "Step 08",
    title: "Blending & filtration — BIO line",
    table: "blending_filtrations",
    roles: ["exploitation"],
    icon: Filter,
    group: "Chain",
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
      f("filtration_loss", "Filtration loss (kg)", "text", {
        placeholder: "70 (50 purge + 20 filt.)",
      }),
      f("loss_pct", "Loss (%)", "number"),
      f("filtered_qty", "Filtered oil (kg)", "number"),
      f("filtered_lot", "Filtered lot code", "text", { placeholder: "F-BIO-18112026-01" }),
      f("quality_status", "Quality status", "text", { placeholder: "BIO compliant" }),
    ],
    listColumns: ["filtered_lot", "date", "filtered_qty", "loss_pct", "quality_status"],
  },
  {
    slug: "packaging",
    step: "Step 09",
    title: "Bottling & BIO labeling",
    table: "bottling_packaging",
    roles: ["production"],
    icon: Package,
    group: "Chain",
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
      f("bottle", "Bottle / container", "text", { placeholder: "Dorica glass 250 ml" }),
      f("cap", "Cap / closure", "text", { placeholder: "Alu capsule 31.5×24 mm" }),
      f("label", "Label (lot & version)", "text", { placeholder: "Green FR-BIO label" }),
      f("euroleaf", "Euroleaf logo & body code", "text", {
        placeholder: "Euroleaf + TN-BIO-001 / CCPB (TN-BIO-008)",
      }),
      f("origin_mention", "Farming origin mention", "text", { placeholder: "Agriculture Tunisia" }),
      f("labeling_check", "BIO labeling check", "text", { placeholder: "EU 2018/848 compliant" }),
      f("mass_balance", "Mass balance / tank remainder (kg)", "textarea", {
        placeholder: "930 kg filtered − 703.5 kg bottled = 226.5 kg remainder in CF-BIO-01",
      }),
    ],
    listColumns: ["finished_lot", "production_date", "bottles", "destination"],
    qrFrom: "finished_lot",
  },
  {
    slug: "coi",
    step: "Annexe C",
    title: "Certificate of Inspection (COI / TRACES NT)",
    table: "coi_certificates",
    roles: ["logistique"],
    icon: FileCheck2,
    group: "Annexes",
    description:
      "EU TRACES NT certificate of inspection issued by the control body for organic export.",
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
      f("finished_lot", "Linked finished lot", "ref", {
        refTable: "bottling_packaging",
        refKey: "finished_lot",
      }),
      f("transaction_ref", "Linked transaction cert.", "text", { placeholder: "TN-2026-00419" }),
      f("qty_weight", "Qty / net oil weight", "text", { placeholder: "3 072 bottles / 703.5 kg" }),
      f("org_declaration", "Body declaration / e-Seal", "text", {
        placeholder: "EU 2018/848 compliant — e-Seal TRACES NT",
      }),
      f("export_visa", "Export & quality visa", "text"),
    ],
    listColumns: ["coi_no", "control_body", "finished_lot", "destination_country"],
  },
  {
    slug: "export",
    step: "Step 10",
    title: "Export loading, packing list & invoice",
    table: "export_shipments",
    roles: ["logistique"],
    icon: Ship,
    group: "Chain",
    description:
      "Container inspection, quantity coherence, COI, packing list and commercial invoice.",
    fields: [
      f("load_date", "Loading date", "date"),
      f("article", "BIO article", "text"),
      f("destination", "Destination", "text"),
      f("bottles_ordered", "Bottles ordered", "number"),
      f("production_date", "Production date", "date"),
      f("finished_lot", "Finished BIO lot", "ref", {
        refTable: "bottling_packaging",
        refKey: "finished_lot",
      }),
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
    listColumns: ["load_date", "container_no", "finished_lot", "bottles_shipped"],
  },
  {
    slug: "lab-analyses",
    step: "Shared",
    title: "Laboratory analyses",
    table: "lab_analyses",
    roles: LAB_ROLES,
    icon: FlaskConical,
    group: "Records",
    description: "Physico-chemical, sensory and purity reports linked to each chain step.",
    fields: [
      f("stage", "Analysis step", "select", {
        options: [
          "Post-milling",
          "Packing reception",
          "Post-filtration",
          "External — finished lot",
        ],
      }),
      f("report_no", "Report no.", "text", { placeholder: "LAB-HUI-2026-031" }),
      f("linked_lot", "Linked lot", "text", { placeholder: "BIO-181120260001" }),
      f("tank", "Tank / pile", "text", { placeholder: "Pile-BIO-01" }),
      f("sampling_date", "Sampling date", "date"),
      f("acidity", "Free acidity (% oleic)", "number"),
      f("k232", "K232", "number"),
      f("k270", "K270", "number"),
      f("delta_k", "Delta K", "number"),
      f("peroxide", "Peroxide (meq O₂/kg)", "number"),
      f("defects_median", "Defects median", "number"),
      f("fruity_median", "Fruity median", "number"),
      f("pesticides", "Pesticide multi-residues", "text", { placeholder: "Not detected (< LOQ)" }),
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
    description: "BIO certificates of the packing unit and the exporter.",
    fields: [
      f("type", "Type", "select", { options: ["Packing unit", "Exporter"] }),
      f("cert", "Cert. no. & validity", "text", {
        placeholder: "CERT-BIO-COND-2026-057 (valid 31/12/2026)",
      }),
      f("certifier", "Certifying body", "text", { placeholder: "Ecocert (TN-BIO-001)" }),
      f("status", "Status", "text", { placeholder: "Valid" }),
    ],
    listColumns: ["type", "cert", "certifier", "status"],
  },
  {
    slug: "traceability",
    step: "Annexe D",
    title: "Full traceability test",
    table: null,
    roles: ["admin"],
    icon: RouteIcon,
    group: "Annexes",
    description: "Reconstruct the whole chain from a finished lot or a BIO lot — both directions.",
    fields: [],
    listColumns: [],
  },
];

export const CHAIN_STEPS = STEPS.filter((s) => s.group === "Chain");
export const RECORD_STEPS = STEPS.filter((s) => s.group === "Records");
export const ANNEXE_STEPS = STEPS.filter((s) => s.group === "Annexes");

export const PUBLIC_LINKS = [
  { title: "Store", icon: ShoppingBag, to: "/products" as const },
  { title: "Verify a bottle", icon: QrCode, to: "/passport" as const },
];
export const DashboardIcon = LayoutDashboard;

export const getStep = (slug: string) => STEPS.find((s) => s.slug === slug);
export const stepVisible = (s: StepSpec, role: Role) => role === "admin" || s.roles.includes(role);

export const fieldLabel = (s: StepSpec, key: string) =>
  s.fields.find((x) => x.key === key)?.label ?? key;

export function statusTone(v: string): "ok" | "warn" | "bad" | "neutral" {
  const s = v.toLowerCase();
  if (/(non-compliant|failed|alert|inactive|incomplete|rejected|downgraded)/.test(s)) return "bad";
  if (
    /(pending|progress|draft|soon|review|preparing|open|invited|transit|conversion|shipped)/.test(s)
  )
    return "warn";
  if (
    /(complete|compliant|anchored|active|valid|sealed|pressed|delivered|success|normal|organic|extra|control|intact|released|conforme)/.test(
      s,
    )
  )
    return "ok";
  return "neutral";
}

/* ------------------------------------------------------------------ seeds */

export const SEED: Record<TableName, Row[]> = {
  olive_receptions: [
    {
      reception_date: "2026-11-18",
      reception_time: "07:45",
      bio_lot: "BIO-181120260001",
      plot_no: "P-01",
      farmer_name: "Salah Ben Ali",
      plot_bio_status: "Certified organic (100 %)",
      certifier: "Ecocert (TN-BIO-001) / CCPB (TN-BIO-008)",
      bio_cert_no: "CERT-BIO-2026-884 (valid 31/12/2026)",
      campaign: "2026/2027",
      governorate: "Sfax",
      delegation: "Bir Ali",
      variety: "Chemlali",
      olive_state: "Healthy",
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
      date: "2026-11-18",
      time: "09:20",
      bio_lot: "BIO-181120260001",
      bio_pass_mode: "Purge 500 kg BIO + BIO pass",
      cleaning_sheet: "NET-TRIT-2026-118 / SEP-BIO-018",
      olives_qty: "5 500 (500 purge + 5 000 BIO)",
      palox_nos: "BIO-1 to BIO-12",
      machine: "Machine 1 (POLAT)",
      speed_th: 2,
      malaxing_temp: 27,
      water_pressure: 200,
      malaxer_no: "2, 3, 4, 5",
      oil_extracted: "1 000 BIO (+100 conv.)",
      bio_tank: "Pile-BIO-01",
      yield_pct: 20.0,
      separation_status: "Validated zero mixing (500 kg purge)",
    },
  ],
  mill_stocks: [
    {
      date: "2026-11-18",
      tank_no: "Pile-BIO-01",
      tank_assignment: "100 % BIO dedicated",
      in_kg: 1000,
      out_kg: 0,
      bio_lot: "BIO-181120260001",
      balance_kg: 1000,
    },
    {
      date: "2026-11-18",
      tank_no: "Pile-BIO-01",
      tank_assignment: "100 % BIO dedicated",
      in_kg: 0,
      out_kg: 1000,
      bio_lot: "BIO-181120260001",
      balance_kg: 0,
    },
  ],
  tank_wash_certs: [
    {
      cert_no: "LAV-CIT-2026-045",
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
      filtration_loss: "70 (50 purge + 20 filt.)",
      loss_pct: 7.0,
      filtered_qty: 930,
      filtered_lot: "F-BIO-18112026-01",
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
      bottle: "Dorica glass bottle 250 ml",
      cap: "Alu capsule 31.5×24 mm",
      label: "Green FR-BIO label",
      euroleaf: "Euroleaf + TN-BIO-001 / CCPB (TN-BIO-008)",
      origin_mention: "Agriculture Tunisia",
      labeling_check: "EU 2018/848 compliant",
      mass_balance:
        "930 kg filtered (F-BIO-18112026-01) − 703.5 kg bottled (3 072 × 250 ml = 768 L) = 226.5 kg remainder kept in CF-BIO-01 (BIO stock, outside lot L.BIO.26001)",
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
      finished_lot: "L.BIO.26001",
      transaction_ref: "TN-2026-00419",
      qty_weight: "3 072 bottles / 703.5 kg net oil",
      org_declaration: "EU 2018/848 compliant — qualified electronic e-Seal (TRACES NT)",
      export_visa: "Lot L.BIO.26001 — validated",
    },
  ],
  export_shipments: [
    {
      load_date: "2026-11-18",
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
      stage: "Post-milling",
      report_no: "LAB-HUI-2026-031",
      linked_lot: "BIO-181120260001",
      tank: "Pile-BIO-01",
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
      phthalates: "Not detected (< LOQ = 0.05 mg/kg)",
      mosh_moah: "< LOQ (MOSH < 1.0 ; MOAH < 0.5 mg/kg)",
      verdict: "Compliant — IOC/T.15/NC No 3/Rev.22/2026",
    },
  ],
  company_certificates: [
    {
      type: "Packing unit",
      cert: "CERT-BIO-COND-2026-057 (valid 31/12/2026) — ISQL packing unit",
      certifier: "Ecocert (TN-BIO-001) — EU 2018/848",
      status: "Valid",
    },
    {
      type: "Exporter",
      cert: "CERT-BIO-EXP-2026-031 (valid 31/12/2026) — ISQL Olive Oil Export, Sousse",
      certifier: "Ecocert (TN-BIO-001) — EU 2018/848",
      status: "Valid",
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
