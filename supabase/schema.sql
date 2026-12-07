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

-- ============================================
-- OLEOTrace alignment — new tables & columns
-- ============================================

-- Step 0.1 — Producer groups & zones
create table if not exists producer_groups (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  group_code text,
  group_name text,
  zone_code text,
  zone_name text,
  address text
);

-- Step 0.1 — Producers
create table if not exists producers (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  producer_code text,
  last_name text,
  first_name text,
  order_no numeric,
  group_ref text,
  address text,
  campaign text,
  bio_cert_no text,
  certifier text,
  cert_valid_to date,
  conversion_status text
);

-- Step 0.1 — Plots (orchards)
create table if not exists plots (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  plot_ref text,
  plot_no numeric,
  producer_ref text,
  area_ha numeric,
  trees_count numeric,
  variety text,
  variety_pct numeric,
  plant_supplier text,
  planting_age_years numeric,
  responsible text,
  adjacent_crops text,
  intercrops text,
  bio_status text,
  conversion_end_date date,
  gps text
);

-- Step 0.2 — Organic farming operations
create table if not exists farming_operations (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  plot_ref text,
  op_type text,
  op_no numeric,
  op_date date,
  operator text,
  technique text,
  irrigation_mode text,
  water_origin text,
  frequency text,
  fertilizer_nature text,
  treatment_object text,
  product text,
  active_substance text,
  dose text,
  application_mode text,
  supplier text,
  storage_conditions text,
  product_acquisition_date date,
  authorized_input boolean,
  pre_harvest_days numeric,
  pruning_type text
);

-- Step 0.3 — Harvest lots
create table if not exists harvest_lots (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  harvest_lot text,
  plot_ref text,
  intermediary_ref text,
  harvest_date date,
  qty_kg numeric,
  harvest_mode text,
  harvest_conditions text,
  farm_storage_days numeric,
  farm_storage_conditions text,
  operator text
);

-- Step 0.3 — Intermediaries
create table if not exists intermediaries (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  code text,
  name text,
  address text,
  group_ref text,
  zone_code text
);

-- Step 0.4 — Olive transports
create table if not exists transports (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  transport_ref numeric,
  carrier_ref text,
  delivery_date date,
  qty_kg numeric,
  transport_mode text,
  transport_means text,
  plate text,
  destination text
);

-- Step 0.4 — Supply lots (lots transported)
create table if not exists transport_lots (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  transport_ref text,
  harvest_lot text,
  qty_kg numeric,
  supply_lot text
);
alter table olive_receptions add column if not exists producer_ref text;
alter table olive_receptions add column if not exists plot_ref text;
alter table olive_receptions add column if not exists transport_ref text;
alter table olive_receptions add column if not exists intermediary_ref text;

-- Step 03.1 — Reception items (supply lots received)
create table if not exists reception_items (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  bio_lot text,
  supply_lot text,
  qty_delivered_kg numeric,
  maturity_index numeric,
  acidity_pct numeric,
  oil_content_pct numeric,
  pesticide_screening text,
  impurities_pct numeric,
  moisture_pct numeric,
  oil_loss_pomace_pct numeric,
  mill_storage_days numeric,
  mill_storage_conditions text
);
alter table purge_attestations add column if not exists trituration_lot text;
alter table trituration_logs add column if not exists trituration_lot text;
alter table trituration_logs add column if not exists end_time time;
alter table trituration_logs add column if not exists mill_ref text;
alter table trituration_logs add column if not exists machine_ref text;
alter table trituration_logs add column if not exists olives_total_kg numeric;
alter table trituration_logs add column if not exists purge_olives_kg numeric;
alter table trituration_logs add column if not exists bio_olives_kg numeric;
alter table trituration_logs add column if not exists oil_bio_kg numeric;
alter table trituration_logs add column if not exists oil_purge_kg numeric;

-- Step 04.1 — Trituration lot composition
create table if not exists trituration_inputs (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  trituration_lot text,
  supply_lot text,
  qty_delivered_kg numeric,
  qty_triturated_kg numeric,
  mill_storage_days numeric,
  selection_criterion text
);

-- Step 04.2 — Process parameters
create table if not exists trituration_process (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  trituration_lot text,
  defoliation_mode text,
  leaf_rate_pct numeric,
  defoliation_operator text,
  wash_mode text,
  wash_water_l numeric,
  wash_water_quality text,
  wash_operator text,
  crush_duration_min numeric,
  crush_operator text,
  malax_duration_min numeric,
  malax_temp_c numeric,
  malax_operator text,
  press_duration_min numeric,
  scourtins_count numeric,
  press_operator text,
  centrifuge_water_added_l numeric,
  centrifuge_qty_kg numeric,
  centrifuge_duration_min numeric,
  centrifuge_operator text,
  decant_duration_min numeric,
  filters_count numeric,
  decant_operator text
);

-- Step 04.3 — Oil production & mass balance
create table if not exists oil_production (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  trituration_lot text,
  production_date date,
  olives_kg numeric,
  oil_produced_kg numeric,
  oil_stored_kg numeric,
  oil_selfconsumed_kg numeric,
  pomace_kg numeric,
  vegetation_water_kg numeric,
  mass_balance_gap_kg numeric,
  oil_content_pct numeric,
  acidity numeric,
  peroxide numeric,
  pesticides text,
  lab_report_ref text,
  production_lot text
);
alter table mill_stocks add column if not exists production_lot text;
alter table mill_stocks add column if not exists mill_ref text;
alter table mill_stocks add column if not exists fill_no numeric;
alter table mill_stocks add column if not exists trituration_lot text;
alter table mill_stocks add column if not exists fill_start_date date;
alter table mill_stocks add column if not exists fill_end_date date;
alter table mill_stocks add column if not exists acidity_min numeric;
alter table mill_stocks add column if not exists acidity_max numeric;
alter table mill_stocks add column if not exists initial_serial_no numeric;
alter table tank_wash_certs add column if not exists carrier_ref text;
alter table bulk_loadings add column if not exists production_lot text;
alter table bulk_loadings add column if not exists carrier_ref text;
alter table bulk_loadings add column if not exists transport_mode text;
alter table bulk_loadings add column if not exists destination text;
alter table bottling_receptions add column if not exists lab_report_ref text;
alter table blending_filtrations add column if not exists filtration_loss_kg numeric;
alter table blending_filtrations add column if not exists purge_loss_kg numeric;
alter table blending_filtrations add column if not exists filters_count numeric;
alter table blending_filtrations add column if not exists filtration_duration_min numeric;
alter table blending_filtrations add column if not exists operator text;
alter table blending_filtrations add column if not exists lab_report_ref text;

-- Step 08.1 — Packaging material reception
create table if not exists packaging_supplies (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  supplier_code text,
  supplier text,
  delivery_date date,
  lot_no text,
  packaging_type text,
  unit_volume_ml numeric,
  global_migration text,
  specific_migration text,
  food_contact_declaration text,
  storage_conditions text
);
alter table bottling_packaging add column if not exists packaging_supply_ref text;
alter table bottling_packaging add column if not exists serial_start numeric;
alter table bottling_packaging add column if not exists serial_end numeric;
alter table bottling_packaging add column if not exists traceability_code text;
alter table bottling_packaging add column if not exists unit_volume_ml numeric;
alter table bottling_packaging add column if not exists bottles_per_carton numeric;
alter table bottling_packaging add column if not exists carton_nos text;
alter table bottling_packaging add column if not exists acidity_max_limit numeric;
alter table bottling_packaging add column if not exists brand text;
alter table bottling_packaging add column if not exists denomination text;
alter table bottling_packaging add column if not exists net_content text;
alter table bottling_packaging add column if not exists manufacturer_address text;
alter table bottling_packaging add column if not exists storage_instructions text;
alter table bottling_packaging add column if not exists organoleptic text;
alter table bottling_packaging add column if not exists filtered_kg numeric;
alter table bottling_packaging add column if not exists bottled_kg numeric;
alter table bottling_packaging add column if not exists remainder_kg numeric;
alter table coi_certificates add column if not exists shipment_ref text;
alter table export_shipments add column if not exists shipment_code text;
alter table export_shipments add column if not exists departure_time time;
alter table export_shipments add column if not exists consignee_ref text;
alter table export_shipments add column if not exists carrier_ref text;
alter table export_shipments add column if not exists transport_means text;
alter table export_shipments add column if not exists transport_plate text;
alter table export_shipments add column if not exists transport_conditions text;
alter table export_shipments add column if not exists oil_total_kg numeric;

-- Step 10.1 — Shipment pallets
create table if not exists shipment_pallets (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  shipment_code text,
  pallet_no numeric,
  finished_lot text,
  traceability_code text,
  carton_nos text,
  cartons_count numeric,
  bottles_per_carton numeric,
  unit_volume_ml numeric
);
alter table lab_analyses add column if not exists sample_ref text;
alter table lab_analyses add column if not exists oil_content_pct numeric;
alter table lab_analyses add column if not exists maturity_index numeric;
alter table lab_analyses add column if not exists moisture_pct numeric;
alter table lab_analyses add column if not exists impurities_pct numeric;
alter table lab_analyses add column if not exists heavy_metals text;
alter table company_certificates add column if not exists producer_ref text;
alter table company_certificates add column if not exists valid_from date;
alter table company_certificates add column if not exists valid_to date;

-- H01–H02 — Cleaning & disinfection
create table if not exists cleaning_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  mill_ref text,
  op_type text,
  area_or_equipment text,
  op_date date,
  frequency text,
  equipment_used text,
  product_used text,
  product_lot_no text,
  product_supplier text,
  concentration text,
  procedure text,
  product_storage_conditions text,
  operator text
);

-- H03 — Hygiene controls
create table if not exists hygiene_controls (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  mill_ref text,
  control_point text,
  control_date date,
  conformity_criterion text,
  result text,
  deviation text,
  corrective_action text,
  controller text
);

-- H04 — Pest control
create table if not exists pest_control (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  mill_ref text,
  trap_type text,
  location text,
  check_frequency text,
  op_date date,
  product_name text,
  product_supplier text,
  active_substance text,
  operator text
);

-- H05 — Maintenance log
create table if not exists maintenance_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  mill_ref text,
  equipment text,
  equipment_id text,
  intervention_date date,
  intervention_time time,
  downtime_min numeric,
  purpose text,
  result text,
  operator text
);

-- H06 — Staff medical checks
create table if not exists staff_medical (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  mill_ref text,
  full_name text,
  function text,
  visit_place text,
  visit_date date,
  doctor text,
  result text,
  prescriptions text
);

-- H07 — Water quality
create table if not exists water_quality (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  mill_ref text,
  plant text,
  identifier text,
  sample_date date,
  sample_time time,
  controller text,
  qa_manager text,
  production_manager text,
  water_origin text,
  physicochemical_criteria text,
  microbiological_criteria text
);

-- Ref — Mills
create table if not exists mills (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  mill_ref text,
  name text,
  full_name text,
  address text,
  creation_date date,
  legal_name text,
  machines_count numeric,
  phone text,
  fax text,
  email text
);

-- Ref — Machines
create table if not exists machines (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  machine_no text,
  mill_ref text,
  machine_type text,
  crush_capacity text,
  crush_power_kw numeric,
  rotation_speed text,
  malax_capacity text,
  press_capacity text,
  press_pressure text,
  centrifuge_capacity text,
  centrifuge_speed text,
  supplier text
);

-- Ref — Tanks
create table if not exists tanks (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  tank_no text,
  mill_ref text,
  capacity_l numeric,
  kind text,
  assignment text
);

-- Ref — Carriers
create table if not exists carriers (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  name text,
  company text,
  phone text
);

-- Ref — Customers (consignees)
create table if not exists customers (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  code text,
  legal_name text,
  entity_type text,
  address text,
  country text,
  phone text
);
