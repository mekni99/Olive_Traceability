-- Veritrace · ISQL BIO traceability — Supabase schema
-- One table per form; one column per field key (see src/lib/traceability.ts).
-- Everything is nullable on purpose: the spec asks for free-form capture
-- without strict validation blocks.

-- Step 03 — Réception Olives BIO
create table if not exists olive_receptions (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  reception_date date,
  reception_time time,
  bio_lot text,
  plot_no text,
  farmer_name text,
  plot_bio_status text,
  certifier text,
  bio_cert_no text,
  campaign text,
  governorate text,
  delegation text,
  variety text,
  olive_state text,
  truck_plate text,
  truck_full_kg numeric,
  truck_empty_kg numeric,
  net_olives_kg numeric
);

-- Annexe A — Attestation de séparation & purge
create table if not exists purge_attestations (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  doc_no text,
  bio_lot text,
  intervention_datetime text,
  site text,
  line_equipment text,
  olive_split text,
  purged_oil text,
  cp_palox boolean,
  cp_cleaning boolean,
  cp_purge boolean,
  cp_downgrade boolean,
  cp_switch boolean,
  quality_decision text,
  operator text,
  quality_manager text
);

-- Step 04 — Suivi de trituration BIO
create table if not exists trituration_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  date date,
  time time,
  bio_lot text,
  bio_pass_mode text,
  cleaning_sheet text,
  olives_qty text,
  palox_nos text,
  machine text,
  speed_th numeric,
  malaxing_temp numeric,
  water_pressure numeric,
  malaxer_no text,
  oil_extracted text,
  bio_tank text,
  yield_pct numeric,
  separation_status text
);

-- Step 05 — Stock en huilerie (citernes BIO)
create table if not exists mill_stocks (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  date date,
  tank_no text,
  tank_assignment text,
  in_kg numeric,
  out_kg numeric,
  bio_lot text,
  balance_kg numeric
);

-- Annexe B — Certificat de lavage citerne
create table if not exists tank_wash_certs (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  cert_no text,
  wash_datetime text,
  wash_station text,
  carrier_driver text,
  tractor_tanker text,
  previous_load text,
  prewash_ok boolean,
  prewash_value text,
  detergent_ok boolean,
  detergent_value text,
  disinfection_ok boolean,
  disinfection_value text,
  rinse_ok boolean,
  rinse_value text,
  sealing_ok boolean,
  seal_nos text,
  quality_decision text,
  station_signature text,
  seals_check text
);

-- Step 06 — Chargement vrac BIO
create table if not exists bulk_loadings (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  date date,
  vehicle_cleanliness text,
  wash_cert_no text,
  seal_nos text,
  truck_plate text,
  tanker_no text,
  driver text,
  bio_tank text,
  bio_lot text,
  truck_empty_kg numeric,
  truck_full_kg numeric,
  net_qty_kg numeric,
  bio_validation text
);

-- Step 07 — Réception huile BIO (usine de conditionnement)
create table if not exists bottling_receptions (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  date date,
  supplier text,
  supplier_address text,
  supplier_cert text,
  transaction_cert text,
  seals_integrity text,
  truck_plate text,
  driver text,
  origin_lot text,
  reception_lot text,
  storage_tank text,
  truck_full_kg numeric,
  truck_empty_kg numeric,
  net_qty_kg numeric,
  release_status text
);

-- Step 08 — Coupage et filtration BIO
create table if not exists blending_filtrations (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  date date,
  qty_engaged numeric,
  tanks_used text,
  blended_lot text,
  filter_line text,
  purge_validation text,
  filtration_tank text,
  filtration_loss text,
  loss_pct numeric,
  filtered_qty numeric,
  filtered_lot text,
  quality_status text
);

-- Step 09 — Conditionnement & étiquetage BIO
create table if not exists bottling_packaging (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  production_date date,
  filtration_tank text,
  filtered_lot text,
  sales_order text,
  article text,
  bottles numeric,
  destination text,
  dating_format text,
  pallets numeric,
  cartons numeric,
  finished_lot text,
  bottle text,
  cap text,
  label text,
  euroleaf text,
  origin_mention text,
  labeling_check text,
  mass_balance text
);

-- Annexe C — Certificat d'inspection (COI / TRACES NT)
create table if not exists coi_certificates (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  coi_no text,
  control_body text,
  origin_country text,
  destination_country text,
  exporter text,
  importer text,
  transport text,
  finished_lot text,
  transaction_ref text,
  qty_weight text,
  org_declaration text,
  export_visa text
);

-- Step 10 — Chargement export, packing list & facture
create table if not exists export_shipments (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  load_date date,
  article text,
  destination text,
  bottles_ordered numeric,
  production_date date,
  finished_lot text,
  container_state text,
  container_no text,
  pallets numeric,
  bottles_shipped numeric,
  coi_ref text,
  export_validation text,
  pl_ref text,
  pl_date date,
  pl_details text,
  pl_status text,
  inv_ref text,
  inv_date date,
  inv_details text,
  inv_status text
);

-- Shared — Rapports d'analyses laboratoire
create table if not exists lab_analyses (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  stage text,
  report_no text,
  linked_lot text,
  tank text,
  sampling_date date,
  acidity numeric,
  k232 numeric,
  k270 numeric,
  delta_k numeric,
  peroxide numeric,
  defects_median numeric,
  fruity_median numeric,
  pesticides text,
  phthalates text,
  mosh_moah text,
  verdict text
);

-- Admin — Certificats entreprise
create table if not exists company_certificates (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  type text,
  cert text,
  certifier text,
  status text
);
