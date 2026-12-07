# Veritrace — Workspace Specification (admin role)

> Generated from `src/lib/traceability.ts` — all chain steps, annexes, records, hygiene registers and reference data, including the OLEOTrace alignment. Admin sees every step (`stepVisible()`).

## Roles & access

| Role | Scope |
|---|---|
| **Admin** | All steps & records |
| **Amont (groupement)** | Steps 0.1–0.4 — OLEOTrace |
| **Huilerie (mill)** | Steps 0.1–06 + annexes A/B + hygiene |
| **Exploitation** | Steps 07–08.1 + lab + hygiene |
| **Production** | Steps 08.1–09 bottling |
| **Logistique** | Annexe C + step 10 |

## Data model — 38 tables

`olive_receptions` · `purge_attestations` · `trituration_logs` · `mill_stocks` · `tank_wash_certs` · `bulk_loadings` · `bottling_receptions` · `blending_filtrations` · `bottling_packaging` · `coi_certificates` · `export_shipments` · `lab_analyses` · `company_certificates` · `producer_groups` · `producers` · `plots` · `farming_operations` · `intermediaries` · `harvest_lots` · `carriers` · `transports` · `transport_lots` · `reception_items` · `mills` · `machines` · `trituration_inputs` · `trituration_process` · `oil_production` · `tanks` · `packaging_supplies` · `customers` · `shipment_pallets` · `cleaning_logs` · `hygiene_controls` · `pest_control` · `maintenance_logs` · `staff_medical` · `water_quality`

Field types: `text` · `number` · `date` · `time` · `textarea` · `checkbox` · `select` (options) · `ref` (dropdown from another table). Extra field features: `note` (helper text), `section` (form sub-heading), `showWhen` (conditional), `compute` (auto-generated code/balance), `fill` (auto-fill from selected ref), `checks` (automatic blocking controls).

## Upstream (8)

### Step 0.1 — Producer groups & zones

- **Slug:** `/workspace/producer-groups`
- **Table:** `producer_groups`
- **Roles:** amont, huilerie
- **OLEOTrace:** new step · guide P01
- Geographic zones and producer groups (groupements) — entered before the season.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `group_code` | Group code | text |  | zone + group letter — parent of every producer code |
| 2 | `group_name` | Group name | text |  |  |
| 3 | `zone_code` | Zone code | text |  |  |
| 4 | `zone_name` | Zone name | text |  |  |
| 5 | `address` | Address | text |  |  |

**List columns:** `group_code`, `group_name`, `zone_code`, `zone_name`

### Step 0.1 — Producers

- **Slug:** `/workspace/producers-plots`
- **Table:** `producers`
- **Roles:** amont, huilerie
- **OLEOTrace:** new step · guide P01
- Producer identity, group membership and organic certificate (EU 2018/848).

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `producer_code` | Producer code | text |  | auto · generated: group code + order no. (e.g. Z01A1001) |
| 2 | `last_name` | Last name | text |  |  |
| 3 | `first_name` | First name | text |  |  |
| 4 | `order_no` | Order no. | number |  |  |
| 5 | `group_ref` | Producer group | ref | → producer_groups.group_code |  |
| 6 | `address` | Address | text |  |  |
| 7 | `campaign` | Season | text |  |  |
| 8 | `bio_cert_no` | BIO cert. no. | text |  | § Organic certification (bio) |
| 9 | `certifier` | Certifying body | text |  |  |
| 10 | `cert_valid_to` | Certificate valid to | date |  |  |
| 11 | `conversion_status` | Conversion status | select | Organic, In conversion |  |

**List columns:** `producer_code`, `last_name`, `first_name`, `group_ref`, `cert_valid_to`, `conversion_status`

### Step 0.1 — Plots (orchards)

- **Slug:** `/workspace/plots`
- **Table:** `plots`
- **Roles:** amont, huilerie
- **OLEOTrace:** new step · guide P02
- Orchard characteristics, varieties, surroundings and organic status per plot.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `plot_ref` | Plot reference | text |  | auto · generated: producer code + plot no. (2 digits, max 99) |
| 2 | `plot_no` | Plot no. | number |  |  |
| 3 | `producer_ref` | Producer | ref | → producers.producer_code |  |
| 4 | `area_ha` | Area (ha) | number |  |  |
| 5 | `trees_count` | Number of trees | number |  |  |
| 6 | `variety` | Variety | text |  |  |
| 7 | `variety_pct` | Variety share (%) | number |  |  |
| 8 | `plant_supplier` | Plant supplier | text |  |  |
| 9 | `planting_age_years` | Planting age (years) | number |  |  |
| 10 | `responsible` | Plot responsible | text |  |  |
| 11 | `adjacent_crops` | Adjacent crops | textarea |  |  |
| 12 | `intercrops` | Intercrops | textarea |  |  |
| 13 | `bio_status` | Plot BIO status | text |  | § Organic status (bio) |
| 14 | `conversion_end_date` | Conversion end date | date |  |  |
| 15 | `gps` | GPS coordinates | text |  |  |

**List columns:** `plot_ref`, `producer_ref`, `area_ha`, `variety`, `bio_status`

### Step 0.2 — Organic farming operations

- **Slug:** `/workspace/farming-operations`
- **Table:** `farming_operations`
- **Roles:** amont, huilerie
- **OLEOTrace:** new step · guide E01
- Every intervention of the season per plot — to be entered before harvest.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `plot_ref` | Plot | ref | → plots.plot_ref |  |
| 2 | `op_type` | Operation type | select | Soil work, Irrigation, Fertilisation, Phytosanitary treatment, Pruning |  |
| 3 | `op_no` | Operation no. | number |  |  |
| 4 | `op_date` | Operation date | date |  |  |
| 5 | `operator` | Operator | text |  |  |
| 6 | `technique` | Technique | text |  | if op_type ∈ Soil work |
| 7 | `irrigation_mode` | Irrigation mode | text |  | if op_type ∈ Irrigation |
| 8 | `water_origin` | Water origin | text |  | if op_type ∈ Irrigation |
| 9 | `frequency` | Frequency | text |  | if op_type ∈ Irrigation |
| 10 | `fertilizer_nature` | Fertilizer nature | text |  | if op_type ∈ Fertilisation |
| 11 | `treatment_object` | Treatment target | text |  | if op_type ∈ Phytosanitary treatment |
| 12 | `product` | Product | text |  | if op_type ∈ Phytosanitary treatment |
| 13 | `active_substance` | Active substance | text |  | if op_type ∈ Phytosanitary treatment |
| 14 | `dose` | Dose | text |  | if op_type ∈ Irrigation/Fertilisation/Phytosanitary treatment |
| 15 | `application_mode` | Application mode | text |  | if op_type ∈ Fertilisation/Phytosanitary treatment |
| 16 | `supplier` | Supplier | text |  | if op_type ∈ Fertilisation/Phytosanitary treatment |
| 17 | `storage_conditions` | Storage conditions | text |  | if op_type ∈ Fertilisation/Phytosanitary treatment |
| 18 | `product_acquisition_date` | Product acquisition date | date |  | if op_type ∈ Fertilisation/Phytosanitary treatment |
| 19 | `authorized_input` | Input authorised in organic farming (bio) | checkbox |  | if op_type ∈ Phytosanitary treatment |
| 20 | `pre_harvest_days` | Pre-harvest interval (days, bio) | number |  | if op_type ∈ Phytosanitary treatment |
| 21 | `pruning_type` | Pruning type | text |  | if op_type ∈ Pruning |

**List columns:** `plot_ref`, `op_type`, `op_date`, `operator`

### Step 0.3 — Harvest lots

- **Slug:** `/workspace/harvest`
- **Table:** `harvest_lots`
- **Roles:** amont, huilerie
- **OLEOTrace:** new step · guide R01
- One harvest lot = olives of one plot picked on the same day. Several pickings give several lots.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `harvest_lot` | Harvest lot | text |  | auto · generated: plot reference + ddmm |
| 2 | `plot_ref` | Plot | ref | → plots.plot_ref |  |
| 3 | `intermediary_ref` | Intermediary (if bought via one) | ref | → intermediaries.code |  |
| 4 | `harvest_date` | Harvest date | date |  |  |
| 5 | `qty_kg` | Quantity (kg) | number |  |  |
| 6 | `harvest_mode` | Harvest mode | select | Beating (gaulage), Comb, Hand, Mechanical |  |
| 7 | `harvest_conditions` | Harvest conditions | text |  |  |
| 8 | `farm_storage_days` | Farm storage (days) | number |  |  |
| 9 | `farm_storage_conditions` | Farm storage conditions | text |  |  |
| 10 | `operator` | Operator | text |  |  |

**List columns:** `harvest_lot`, `plot_ref`, `harvest_date`, `qty_kg`, `harvest_mode`

### Step 0.3 — Intermediaries

- **Slug:** `/workspace/intermediaries`
- **Table:** `intermediaries`
- **Roles:** amont, huilerie
- **OLEOTrace:** new step · guide R01
- Suppliers without plot data. Zone, group and harvest date are filled when known, else left empty.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `code` | Code | text |  |  |
| 2 | `name` | Name | text |  |  |
| 3 | `address` | Address | text |  |  |
| 4 | `group_ref` | Producer group | ref | → producer_groups.group_code |  |
| 5 | `zone_code` | Zone code | text |  |  |

**List columns:** `code`, `name`, `group_ref`, `zone_code`

### Step 0.4 — Olive transports

- **Slug:** `/workspace/transport`
- **Table:** `transports`
- **Roles:** amont, huilerie
- **OLEOTrace:** new step · guide A01
- Carrier identity and delivery to the mill. One truck can carry several harvest lots.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `transport_ref` | Transport ref. | number |  | incremented by 1 per delivery |
| 2 | `carrier_ref` | Carrier | ref | → carriers.name |  |
| 3 | `delivery_date` | Delivery date | date |  |  |
| 4 | `qty_kg` | Quantity (kg) | number |  |  |
| 5 | `transport_mode` | Transport mode | select | Crates, Bulk, Sacks |  |
| 6 | `transport_means` | Transport means | select | Vehicle, Trailer, Truck |  |
| 7 | `plate` | Plate | text |  |  |
| 8 | `destination` | Destination mill | ref | → mills.mill_ref |  |

**List columns:** `transport_ref`, `delivery_date`, `carrier_ref`, `qty_kg`, `plate`

### Step 0.4 — Supply lots (lots transported)

- **Slug:** `/workspace/transport-lots`
- **Table:** `transport_lots`
- **Roles:** amont, huilerie
- **OLEOTrace:** new step · guide A01
- A supply lot is a harvest lot carried by a given transport (many-to-many).

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `transport_ref` | Transport | ref | → transports.transport_ref |  |
| 2 | `harvest_lot` | Harvest lot | ref | → harvest_lots.harvest_lot | fills: qty_kg |
| 3 | `qty_kg` | Quantity (kg) | number |  |  |
| 4 | `supply_lot` | Supply lot | text |  | auto · generated: harvest lot + "-" + transport ref. |

**List columns:** `supply_lot`, `transport_ref`, `harvest_lot`, `qty_kg`

## Chain (14)

### Step 03 — BIO olive reception

- **Slug:** `/workspace/olive-reception`
- **Table:** `olive_receptions`
- **Roles:** huilerie
- **OLEOTrace:** extended step · guide A02
- Plot check, upstream BIO certificates and weighbridge at the mill.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `reception_date` | Reception date | date |  |  |
| 2 | `reception_time` | Time | time |  |  |
| 3 | `bio_lot` | BIO lot no. | text |  |  |
| 4 | `producer_ref` | Producer | ref | → producers.producer_code | changed · was farmer_name (text) — P01 · fills: bio_cert_no, certifier |
| 5 | `plot_ref` | Plot | ref | → plots.plot_ref | changed · was plot_no (text) — P02 · fills: plot_bio_status, variety |
| 6 | `plot_bio_status` | Plot BIO status | text |  | changed · read from plots.bio_status |
| 7 | `certifier` | Certifying body | text |  | changed · read from producers |
| 8 | `bio_cert_no` | BIO cert. no. & validity | text |  | changed · read from producers — validity checked at reception date |
| 9 | `campaign` | Season | text |  |  |
| 10 | `governorate` | Governorate | text |  |  |
| 11 | `delegation` | Delegation | text |  |  |
| 12 | `variety` | Variety | text |  |  |
| 13 | `olive_state` | Olive condition | text |  |  |
| 14 | `transport_ref` | Transport | ref | → transports.transport_ref | new · A01 · fills: truck_plate |
| 15 | `intermediary_ref` | Intermediary | ref | → intermediaries.code | new · R01 |
| 16 | `truck_plate` | Truck plate | text |  |  |
| 17 | `truck_full_kg` | Truck full (kg) | number |  |  |
| 18 | `truck_empty_kg` | Truck empty (kg) | number |  |  |
| 19 | `net_olives_kg` | Net olives (kg) | number |  |  |

**List columns:** `bio_lot`, `producer_ref`, `plot_ref`, `variety`, `net_olives_kg`, `reception_date`

### Step 03.1 — Reception items (supply lots received)

- **Slug:** `/workspace/reception-items`
- **Table:** `reception_items`
- **Roles:** huilerie
- **OLEOTrace:** new step · guide A02
- One line per supply lot received — links the reception BIO lot to plots, with reception analyses.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `bio_lot` | Reception BIO lot | ref | → olive_receptions.bio_lot |  |
| 2 | `supply_lot` | Supply lot | ref | → transport_lots.supply_lot | fills: qty_delivered_kg |
| 3 | `qty_delivered_kg` | Qty delivered (kg) | number |  |  |
| 4 | `maturity_index` | Maturity index | number |  | § Reception analyses |
| 5 | `acidity_pct` | Acidity (%) | number |  |  |
| 6 | `oil_content_pct` | Oil content (%) | number |  |  |
| 7 | `pesticide_screening` | Pesticide screening | text |  |  |
| 8 | `impurities_pct` | Impurities (%) | number |  |  |
| 9 | `moisture_pct` | Moisture (%) | number |  |  |
| 10 | `oil_loss_pomace_pct` | Oil loss in pomace (%) | number |  |  |
| 11 | `mill_storage_days` | Mill storage (days) | number |  | § Storage at the mill |
| 12 | `mill_storage_conditions` | Mill storage conditions | text |  |  |

**List columns:** `bio_lot`, `supply_lot`, `qty_delivered_kg`, `maturity_index`, `acidity_pct`

### Step 04 — BIO milling log

- **Slug:** `/workspace/milling`
- **Table:** `trituration_logs`
- **Roles:** huilerie
- **OLEOTrace:** extended step · guide U01, T01
- Physical segregation, purge and extraction on the dedicated BIO line. Lot composition goes through 04.1.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `trituration_lot` | Trituration lot | text |  | new · auto · generated: mill + machine + ddmm + hhmm (T01) |
| 2 | `date` | Date | date |  |  |
| 3 | `time` | Start time | time |  |  |
| 4 | `end_time` | End time | time |  | new · T01 |
| 5 | `bio_lot` | BIO lot | ref | → olive_receptions.bio_lot | kept as main lot — composition via 04.1 |
| 6 | `mill_ref` | Mill | ref | → mills.mill_ref | new · U01 |
| 7 | `machine_ref` | Milling machine | ref | → machines.machine_no | changed · was machine (text) — U01 |
| 8 | `bio_pass_mode` | BIO pass mode | text |  |  |
| 9 | `cleaning_sheet` | Cleaning / purge sheet no. | ref | → purge_attestations.doc_no |  |
| 10 | `olives_total_kg` | Olives milled (kg) | number |  | changed · § Quantities · was olives_qty (text) |
| 11 | `purge_olives_kg` | of which purge olives (kg) | number |  | new · bio |
| 12 | `bio_olives_kg` | of which BIO olives (kg) | number |  | new · bio |
| 13 | `palox_nos` | Dedicated BIO palox nos | text |  |  |
| 14 | `speed_th` | Speed (t/h) | number |  | § Machine settings |
| 15 | `malaxing_temp` | Malaxing temp. (°C) | number |  |  |
| 16 | `water_pressure` | Water pressure (L/h) | number |  |  |
| 17 | `malaxer_no` | Malaxer no. | text |  |  |
| 18 | `oil_bio_kg` | BIO oil extracted (kg) | number |  | changed · § Output · was oil_extracted (text) |
| 19 | `oil_purge_kg` | Downgraded purge oil (kg) | number |  | new · bio |
| 20 | `bio_tank` | Dedicated BIO tank | text |  |  |
| 21 | `yield_pct` | Yield (%) | number |  |  |
| 22 | `separation_status` | Separation status | text |  |  |

**List columns:** `trituration_lot`, `bio_lot`, `date`, `machine_ref`, `oil_bio_kg`, `yield_pct`, `separation_status`

### Step 04.1 — Trituration lot composition

- **Slug:** `/workspace/trituration-inputs`
- **Table:** `trituration_inputs`
- **Roles:** huilerie
- **OLEOTrace:** new step · guide T01
- Supply lots composing a trituration lot and quantity of each. Replaces the single bio_lot link of step 04.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `trituration_lot` | Trituration lot | ref | → trituration_logs.trituration_lot |  |
| 2 | `supply_lot` | Supply lot | ref | → transport_lots.supply_lot | fills: qty_delivered_kg |
| 3 | `qty_delivered_kg` | Qty delivered (kg) | number |  |  |
| 4 | `qty_triturated_kg` | Qty triturated (kg) | number |  |  |
| 5 | `mill_storage_days` | Mill storage (days) | number |  | auto · calculated: delivery date → trituration date |
| 6 | `selection_criterion` | Selection criterion | select | Origin, Acidity, Maturity |  |

**List columns:** `trituration_lot`, `supply_lot`, `qty_delivered_kg`, `qty_triturated_kg`, `mill_storage_days`

### Step 04.2 — Process parameters

- **Slug:** `/workspace/trituration-process`
- **Table:** `trituration_process`
- **Roles:** huilerie
- **OLEOTrace:** new step · guide T02
- Technical parameters and operator of each extraction phase, per trituration lot. Unused phases stay empty.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `trituration_lot` | Trituration lot | ref | → trituration_logs.trituration_lot |  |
| 2 | `defoliation_mode` | Defoliation mode | text |  | § Defoliation |
| 3 | `leaf_rate_pct` | Leaf rate (%) | number |  |  |
| 4 | `defoliation_operator` | Operator | text |  |  |
| 5 | `wash_mode` | Wash mode | text |  | § Washing |
| 6 | `wash_water_l` | Wash water (L) | number |  |  |
| 7 | `wash_water_quality` | Wash water quality | text |  |  |
| 8 | `wash_operator` | Operator | text |  |  |
| 9 | `crush_duration_min` | Crushing duration (min) | number |  | § Crushing |
| 10 | `crush_operator` | Operator | text |  |  |
| 11 | `malax_duration_min` | Malaxing duration (min) | number |  | § Malaxing |
| 12 | `malax_temp_c` | Malaxing temperature (°C) | number |  |  |
| 13 | `malax_operator` | Operator | text |  |  |
| 14 | `press_duration_min` | Pressing duration (min) | number |  | § Pressing |
| 15 | `scourtins_count` | Scourtins (mats) used | number |  |  |
| 16 | `press_operator` | Operator | text |  |  |
| 17 | `centrifuge_water_added_l` | Water added (L) | number |  | § Centrifugation |
| 18 | `centrifuge_qty_kg` | Qty centrifuged (kg) | number |  |  |
| 19 | `centrifuge_duration_min` | Duration (min) | number |  |  |
| 20 | `centrifuge_operator` | Operator | text |  |  |
| 21 | `decant_duration_min` | Decantation duration (min) | number |  | § Decantation / filtration |
| 22 | `filters_count` | Filters used | number |  |  |
| 23 | `decant_operator` | Operator | text |  |  |

**List columns:** `trituration_lot`, `malax_duration_min`, `malax_temp_c`, `centrifuge_qty_kg`

### Step 04.3 — Oil production & mass balance

- **Slug:** `/workspace/oil-production`
- **Table:** `oil_production`
- **Roles:** huilerie
- **OLEOTrace:** new step · guide T03
- Quantities produced, by-products and oil quality, with calculated mass balance.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `trituration_lot` | Trituration lot | ref | → trituration_logs.trituration_lot |  |
| 2 | `production_date` | Production date | date |  |  |
| 3 | `olives_kg` | Olives (kg) | number |  | § Mass balance |
| 4 | `oil_produced_kg` | Oil produced (kg) | number |  |  |
| 5 | `oil_stored_kg` | Oil stored (kg) | number |  |  |
| 6 | `oil_selfconsumed_kg` | Oil self-consumed (kg) | number |  |  |
| 7 | `pomace_kg` | Pomace (kg) | number |  |  |
| 8 | `vegetation_water_kg` | Vegetation water (kg) | number |  |  |
| 9 | `mass_balance_gap_kg` | Mass balance gap (kg) | number |  | auto · calculated: olives − oil − pomace − vegetation water |
| 10 | `oil_content_pct` | Oil content (%) | number |  | § Oil quality |
| 11 | `acidity` | Acidity (% oleic) | number |  |  |
| 12 | `peroxide` | Peroxide (meq O₂/kg) | number |  |  |
| 13 | `pesticides` | Pesticides | text |  |  |
| 14 | `lab_report_ref` | Lab report | ref | → lab_analyses.report_no |  |
| 15 | `production_lot` | Production lot (tank fill) | ref | → mill_stocks.production_lot |  |

**List columns:** `trituration_lot`, `production_date`, `olives_kg`, `oil_produced_kg`, `mass_balance_gap_kg`

### Step 05 — Mill stock — BIO tanks

- **Slug:** `/workspace/mill-stock`
- **Table:** `mill_stocks`
- **Roles:** huilerie
- **OLEOTrace:** extended step · guide T04
- Material accounting in 100 % BIO-dedicated tanks, with production lot per tank fill.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `production_lot` | Production lot | text |  | new · auto · generated: mill + tank + fill no. (T04) |
| 2 | `date` | Date | date |  |  |
| 3 | `mill_ref` | Mill | ref | → mills.mill_ref | new · needed by the production lot code |
| 4 | `tank_no` | BIO tank no. | text |  |  |
| 5 | `tank_assignment` | Tank assignment | text |  |  |
| 6 | `fill_no` | Tank fill no. | number |  | new |
| 7 | `trituration_lot` | Trituration lot poured | ref | → trituration_logs.trituration_lot | new · fills: bio_lot |
| 8 | `fill_start_date` | Fill start | date |  | new |
| 9 | `fill_end_date` | Fill end | date |  | new |
| 10 | `in_kg` | In (kg) | number |  |  |
| 11 | `out_kg` | Out (kg) | number |  |  |
| 12 | `bio_lot` | BIO lot | ref | → olive_receptions.bio_lot |  |
| 13 | `balance_kg` | BIO tank balance (kg) | number |  |  |
| 14 | `acidity_min` | Acidity lower limit | number |  | new |
| 15 | `acidity_max` | Acidity upper limit | number |  | new |
| 16 | `initial_serial_no` | Initial unit serial no. | number |  | new |

**List columns:** `production_lot`, `date`, `tank_no`, `in_kg`, `out_kg`, `balance_kg`, `bio_lot`

### Step 06 — BIO bulk loading

- **Slug:** `/workspace/bulk-loading`
- **Table:** `bulk_loadings`
- **Roles:** huilerie
- **OLEOTrace:** extended step · guide A01
- Tanker inspection, wash certificate, seals and departure weighing — mill to packing plant.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `date` | Date | date |  |  |
| 2 | `production_lot` | Production lot loaded | ref | → mill_stocks.production_lot | new · fills: bio_tank, bio_lot |
| 3 | `carrier_ref` | Carrier | ref | → carriers.name | new |
| 4 | `transport_mode` | Transport mode | select | Bulk tanker, IBC, Drums | new |
| 5 | `destination` | Destination | text |  | new |
| 6 | `vehicle_cleanliness` | Vehicle cleanliness | text |  |  |
| 7 | `wash_cert_no` | Tanker wash cert. no. | ref | → tank_wash_certs.cert_no |  |
| 8 | `seal_nos` | Seal nos. (plombs) | text |  |  |
| 9 | `truck_plate` | Truck plate | text |  |  |
| 10 | `tanker_no` | Tanker no. | text |  |  |
| 11 | `driver` | Driver name | text |  |  |
| 12 | `bio_tank` | BIO tank sampled | text |  |  |
| 13 | `bio_lot` | BIO lot | ref | → olive_receptions.bio_lot |  |
| 14 | `truck_empty_kg` | Truck empty (kg) | number |  |  |
| 15 | `truck_full_kg` | Truck full (kg) | number |  |  |
| 16 | `net_qty_kg` | Net qty (kg) | number |  |  |
| 17 | `bio_validation` | BIO quality validation | text |  |  |

**List columns:** `date`, `production_lot`, `bio_lot`, `carrier_ref`, `net_qty_kg`, `bio_validation`

### Step 07 — BIO oil reception — packing plant

- **Slug:** `/workspace/packing-reception`
- **Table:** `bottling_receptions`
- **Roles:** exploitation
- **OLEOTrace:** extended step
- Transaction certificate check, seal integrity and unloading into dedicated tank.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `date` | Date | date |  |  |
| 2 | `supplier` | BIO oil supplier | text |  |  |
| 3 | `supplier_address` | Supplier address | text |  |  |
| 4 | `supplier_cert` | Supplier BIO cert. no. | text |  |  |
| 5 | `transaction_cert` | BIO transaction cert. no. | text |  |  |
| 6 | `seals_integrity` | Seal integrity | text |  |  |
| 7 | `truck_plate` | Truck plate | text |  |  |
| 8 | `driver` | Driver name | text |  |  |
| 9 | `origin_lot` | Origin mill lot | ref | → olive_receptions.bio_lot |  |
| 10 | `reception_lot` | BIO reception lot code | text |  |  |
| 11 | `storage_tank` | BIO storage tank | text |  |  |
| 12 | `truck_full_kg` | Truck full (kg) | number |  |  |
| 13 | `truck_empty_kg` | Truck empty (kg) | number |  |  |
| 14 | `net_qty_kg` | Net qty (kg) | number |  |  |
| 15 | `lab_report_ref` | Reception lab report | ref | → lab_analyses.report_no | new · e.g. LAB-INT-2026-018 |
| 16 | `release_status` | Release status | text |  |  |

**List columns:** `reception_lot`, `date`, `supplier`, `net_qty_kg`, `lab_report_ref`, `release_status`

### Step 08 — Blending & filtration — BIO line

- **Slug:** `/workspace/blending-filtration`
- **Table:** `blending_filtrations`
- **Roles:** exploitation
- **OLEOTrace:** extended step · guide T02
- Purge validation, filtration losses and filtered BIO lot attribution.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `date` | Blending / filtration date | date |  |  |
| 2 | `qty_engaged` | Qty engaged (kg) | number |  |  |
| 3 | `tanks_used` | BIO tanks used | text |  |  |
| 4 | `blended_lot` | Blended oil lot | ref | → bottling_receptions.reception_lot |  |
| 5 | `filter_line` | BIO line / filter | text |  |  |
| 6 | `purge_validation` | Purge / dedicated line validation | text |  |  |
| 7 | `filtration_tank` | BIO filtration tank | text |  |  |
| 8 | `filtration_loss_kg` | Filtration loss (kg) | number |  | changed · was filtration_loss (text) |
| 9 | `purge_loss_kg` | of which purge loss (kg) | number |  | new |
| 10 | `loss_pct` | Loss (%) | number |  |  |
| 11 | `filters_count` | Filters used | number |  | new · T02 |
| 12 | `filtration_duration_min` | Filtration duration (min) | number |  | new · T02 |
| 13 | `operator` | Operator | text |  | new · T02 |
| 14 | `filtered_qty` | Filtered oil (kg) | number |  |  |
| 15 | `filtered_lot` | Filtered lot code | text |  |  |
| 16 | `lab_report_ref` | Post-filtration lab report | ref | → lab_analyses.report_no | new |
| 17 | `quality_status` | Quality status | text |  |  |

**List columns:** `filtered_lot`, `date`, `filtered_qty`, `filtration_loss_kg`, `loss_pct`, `quality_status`

### Step 08.1 — Packaging material reception

- **Slug:** `/workspace/packaging-supplies`
- **Table:** `packaging_supplies`
- **Roles:** exploitation, production
- **OLEOTrace:** new step · guide C01
- Supplier and food-contact compliance of bottles, caps and cartons before bottling.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `supplier_code` | Supplier code | text |  |  |
| 2 | `supplier` | Supplier | text |  |  |
| 3 | `delivery_date` | Delivery date | date |  |  |
| 4 | `lot_no` | Packaging lot no. | text |  |  |
| 5 | `packaging_type` | Packaging type | select | Glass, Aluminium, Stainless steel, Plastic, Carton |  |
| 6 | `unit_volume_ml` | Unit volume (ml) | number |  |  |
| 7 | `global_migration` | Global migration | text |  | § Food contact compliance |
| 8 | `specific_migration` | Specific migration | text |  |  |
| 9 | `food_contact_declaration` | Food-contact declaration | text |  |  |
| 10 | `storage_conditions` | Storage conditions | text |  |  |

**List columns:** `supplier_code`, `supplier`, `lot_no`, `packaging_type`, `delivery_date`

### Step 09 — Bottling & BIO labeling

- **Slug:** `/workspace/packaging`
- **Table:** `bottling_packaging`
- **Roles:** production
- **OLEOTrace:** extended step · guide C02
- Bottling, Euroleaf logo check, body code and finished-lot attribution.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `production_date` | Production date | date |  |  |
| 2 | `filtration_tank` | Filtration tank | text |  |  |
| 3 | `filtered_lot` | Filtered BIO lot | ref | → blending_filtrations.filtered_lot |  |
| 4 | `sales_order` | Sales order no. | text |  |  |
| 5 | `article` | BIO article name | text |  |  |
| 6 | `bottles` | Bottles qty | number |  |  |
| 7 | `destination` | Destination | text |  |  |
| 8 | `dating_format` | Dating format (PD / ED) | text |  |  |
| 9 | `pallets` | Pallets | number |  |  |
| 10 | `cartons` | Cartons | number |  |  |
| 11 | `finished_lot` | Finished BIO lot | text |  |  |
| 12 | `packaging_supply_ref` | Packaging lot used | ref | → packaging_supplies.lot_no | new · § Units & serial numbers · fills: unit_volume_ml |
| 13 | `serial_start` | Serial no. — start | number |  | new |
| 14 | `serial_end` | Serial no. — end | number |  | new |
| 15 | `traceability_code` | Unit traceability code | text |  | new · auto · generated: finished lot + initial serial |
| 16 | `unit_volume_ml` | Unit volume (ml) | number |  | new |
| 17 | `bottles_per_carton` | Bottles per carton | number |  | new |
| 18 | `carton_nos` | Carton nos. (range) | text |  | new |
| 19 | `acidity_max_limit` | Acidity upper limit | number |  | new |
| 20 | `bottle` | Bottle / container | text |  | § Packaging & label |
| 21 | `cap` | Cap / closure | text |  |  |
| 22 | `label` | Label (lot & version) | text |  |  |
| 23 | `brand` | Brand | text |  | new |
| 24 | `denomination` | Oil denomination | text |  | new |
| 25 | `net_content` | Net content | text |  | new |
| 26 | `manufacturer_address` | Manufacturer name & address | text |  | new |
| 27 | `storage_instructions` | Storage instructions | text |  | new |
| 28 | `organoleptic` | Organoleptic characteristics | text |  | new · C02 |
| 29 | `euroleaf` | Euroleaf logo & body code | text |  |  |
| 30 | `origin_mention` | Farming origin mention | text |  |  |
| 31 | `labeling_check` | BIO labeling check | text |  |  |
| 32 | `filtered_kg` | Mass balance — filtered (kg) | number |  | changed · § Mass balance · was mass_balance (textarea) → 3 numbers |
| 33 | `bottled_kg` | Mass balance — bottled (kg) | number |  | changed · was mass_balance (textarea) |
| 34 | `remainder_kg` | Mass balance — tank remainder (kg) | number |  | changed · auto · calculated: filtered − bottled |

**List columns:** `finished_lot`, `traceability_code`, `production_date`, `bottles`, `destination`

**QR code from:** `finished_lot`

### Step 10 — Export loading, packing list & invoice

- **Slug:** `/workspace/export`
- **Table:** `export_shipments`
- **Roles:** logistique
- **OLEOTrace:** extended step · guide X01
- Container inspection, quantity coherence, COI, packing list and commercial invoice.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `shipment_code` | Shipment code | text |  | new · auto · generated: SHP + container + ddmm |
| 2 | `load_date` | Loading date | date |  |  |
| 3 | `departure_time` | Factory departure time | time |  | new |
| 4 | `consignee_ref` | Consignee | ref | → customers.code | new |
| 5 | `carrier_ref` | Carrier | ref | → carriers.name | new |
| 6 | `transport_means` | Transport means | text |  | new |
| 7 | `transport_plate` | Transport plate | text |  | new |
| 8 | `transport_conditions` | Transport conditions | text |  | new |
| 9 | `oil_total_kg` | Total oil shipped (kg) | number |  | new |
| 10 | `article` | BIO article | text |  |  |
| 11 | `destination` | Destination | text |  |  |
| 12 | `bottles_ordered` | Bottles ordered | number |  |  |
| 13 | `production_date` | Production date | date |  |  |
| 14 | `finished_lot` | Finished BIO lot | ref | → bottling_packaging.finished_lot | changed · now optional — lots go through shipment pallets (10.1) |
| 15 | `container_state` | Container condition | text |  |  |
| 16 | `container_no` | Container no. | text |  |  |
| 17 | `pallets` | Pallets | number |  |  |
| 18 | `bottles_shipped` | Bottles shipped | number |  |  |
| 19 | `coi_ref` | Export COI certificate | ref | → coi_certificates.coi_no |  |
| 20 | `export_validation` | BIO shipment validation | text |  |  |
| 21 | `pl_ref` | Packing list ref. | text |  |  |
| 22 | `pl_date` | Packing list date | date |  |  |
| 23 | `pl_details` | Packing details & weights | textarea |  |  |
| 24 | `pl_status` | Packing list status | text |  |  |
| 25 | `inv_ref` | Invoice ref. | text |  |  |
| 26 | `inv_date` | Invoice date | date |  |  |
| 27 | `inv_details` | Client & invoice details (HS code) | textarea |  |  |
| 28 | `inv_status` | Invoice status | text |  |  |

**List columns:** `shipment_code`, `load_date`, `container_no`, `consignee_ref`, `bottles_shipped`

### Step 10.1 — Shipment pallets

- **Slug:** `/workspace/shipment-pallets`
- **Table:** `shipment_pallets`
- **Roles:** logistique
- **OLEOTrace:** new step · guide X01
- Pallet-by-pallet content of each shipment — one shipment can contain several finished lots.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `shipment_code` | Shipment | ref | → export_shipments.shipment_code |  |
| 2 | `pallet_no` | Pallet no. | number |  |  |
| 3 | `finished_lot` | Finished lot | ref | → bottling_packaging.finished_lot | fills: traceability_code, carton_nos, cartons_count, bottles_per_carton, unit_volume_ml |
| 4 | `traceability_code` | Traceability code | ref | → bottling_packaging.traceability_code |  |
| 5 | `carton_nos` | Carton nos. | text |  |  |
| 6 | `cartons_count` | Cartons | number |  |  |
| 7 | `bottles_per_carton` | Bottles per carton | number |  |  |
| 8 | `unit_volume_ml` | Unit volume (ml) | number |  |  |

**List columns:** `shipment_code`, `pallet_no`, `finished_lot`, `cartons_count`, `carton_nos`

## Annexes (4)

### Annexe A — Segregation & purge attestation

- **Slug:** `/workspace/purge-attestation`
- **Table:** `purge_attestations`
- **Roles:** huilerie
- **OLEOTrace:** extended step
- EU 2018/848: line purge with dedicated BIO olives and downgrade of purge oil.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `doc_no` | Document / sheet no. | text |  |  |
| 2 | `bio_lot` | Linked BIO lot | ref | → olive_receptions.bio_lot |  |
| 3 | `trituration_lot` | Linked trituration lot | ref | → trituration_logs.trituration_lot | new · links the attestation to the trituration lot |
| 4 | `intervention_datetime` | Intervention date & time | text |  |  |
| 5 | `site` | Production site | text |  |  |
| 6 | `line_equipment` | Line / equipment | text |  |  |
| 7 | `olive_split` | Olive split | text |  |  |
| 8 | `purged_oil` | Downgraded purge oil | text |  |  |
| 9 | `cp_palox` | Reception zone & dedicated BIO palox | checkbox |  |  |
| 10 | `cp_cleaning` | Prior mechanical cleaning | checkbox |  |  |
| 11 | `cp_purge` | Active purge with 500 kg BIO olives | checkbox |  |  |
| 12 | `cp_downgrade` | Purge oil downgraded to conventional | checkbox |  |  |
| 13 | `cp_switch` | Circuit switched to dedicated BIO tank | checkbox |  |  |
| 14 | `quality_decision` | Quality decision & status | text |  |  |
| 15 | `operator` | Cleaning operator (name, visa) | text |  |  |
| 16 | `quality_manager` | Quality manager (name, visa) | text |  |  |

**List columns:** `doc_no`, `bio_lot`, `trituration_lot`, `intervention_datetime`, `quality_decision`

### Annexe B — Tanker wash certificate

- **Slug:** `/workspace/tank-wash`
- **Table:** `tank_wash_certs`
- **Roles:** huilerie
- **OLEOTrace:** extended step
- CIP wash certificate for food-grade tankers before BIO bulk transport.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `cert_no` | Wash cert. no. | text |  |  |
| 2 | `carrier_ref` | Carrier | ref | → carriers.name | new |
| 3 | `wash_datetime` | Wash date & time | text |  |  |
| 4 | `wash_station` | Approved wash station | text |  |  |
| 5 | `carrier_driver` | Carrier / driver | text |  |  |
| 6 | `tractor_tanker` | Tractor / tanker plate | text |  |  |
| 7 | `previous_load` | Previous load | text |  |  |
| 8 | `prewash_ok` | Hot-water pre-wash (≥ 50 °C) | checkbox |  |  |
| 9 | `prewash_value` | Pre-wash value | text |  |  |
| 10 | `detergent_ok` | Alkaline food-safe wash | checkbox |  |  |
| 11 | `detergent_value` | Detergent value | text |  |  |
| 12 | `disinfection_ok` | Food-safe disinfection | checkbox |  |  |
| 13 | `disinfection_value` | Disinfection value | text |  |  |
| 14 | `rinse_ok` | Final rinse & drying | checkbox |  |  |
| 15 | `rinse_value` | Rinse value (pH) | text |  |  |
| 16 | `sealing_ok` | Post-wash sealing | checkbox |  |  |
| 17 | `seal_nos` | Seal nos. | text |  |  |
| 18 | `quality_decision` | Quality decision & status | text |  |  |
| 19 | `station_signature` | Station stamp & signature | text |  |  |
| 20 | `seals_check` | Seal check at load / reception | text |  |  |

**List columns:** `cert_no`, `carrier_ref`, `wash_datetime`, `wash_station`, `seal_nos`

### Annexe C — Certificate of Inspection (COI / TRACES NT)

- **Slug:** `/workspace/coi`
- **Table:** `coi_certificates`
- **Roles:** logistique
- **OLEOTrace:** extended step
- EU TRACES NT certificate of inspection issued by the control body for organic export.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `coi_no` | COI no. & issue date | text |  |  |
| 2 | `control_body` | Issuing control body | text |  |  |
| 3 | `origin_country` | Origin country | text |  |  |
| 4 | `destination_country` | Destination country | text |  |  |
| 5 | `exporter` | Exporter / preparer | text |  |  |
| 6 | `importer` | Importer / first consignee | text |  |  |
| 7 | `transport` | Transport & container | text |  |  |
| 8 | `shipment_ref` | Shipment covered | ref | → export_shipments.shipment_code | new |
| 9 | `finished_lot` | Linked finished lot(s) | text |  | changed · auto · a COI can cover several lots — list read from shipment_pallets |
| 10 | `transaction_ref` | Linked transaction cert. | text |  |  |
| 11 | `qty_weight` | Qty / net oil weight | text |  |  |
| 12 | `org_declaration` | Body declaration / e-Seal | text |  |  |
| 13 | `export_visa` | Export & quality visa | text |  |  |

**List columns:** `coi_no`, `control_body`, `shipment_ref`, `finished_lot`, `destination_country`

### Annexe D — Full traceability test

- **Slug:** `/workspace/traceability`
- **Table:** — (computed view)
- **Roles:** admin
- **OLEOTrace:** extended step
- Reconstruct the whole chain from a finished lot or a BIO lot — and downstream from any upstream entry point (recall simulation).

## Records (2)

### Shared — Laboratory analyses

- **Slug:** `/workspace/lab-analyses`
- **Table:** `lab_analyses`
- **Roles:** admin, huilerie, exploitation
- **OLEOTrace:** extended step
- Physico-chemical, sensory and purity reports linked to each chain step.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `stage` | Analysis step | select | Olives — reception, Washing water, Post-milling, Packing reception, Post-filtration, External — finished lot | changed · options added: Olives — reception · Washing water |
| 2 | `report_no` | Report no. | text |  |  |
| 3 | `linked_lot` | Linked lot | text |  |  |
| 4 | `tank` | Tank / pile | text |  |  |
| 5 | `sample_ref` | Sampled tank | ref | → tanks.tank_no | new |
| 6 | `sampling_date` | Sampling date | date |  |  |
| 7 | `acidity` | Free acidity (% oleic) | number |  |  |
| 8 | `k232` | K232 | number |  |  |
| 9 | `k270` | K270 | number |  |  |
| 10 | `delta_k` | Delta K | number |  |  |
| 11 | `peroxide` | Peroxide (meq O₂/kg) | number |  |  |
| 12 | `defects_median` | Defects median | number |  |  |
| 13 | `fruity_median` | Fruity median | number |  |  |
| 14 | `oil_content_pct` | Oil content (%) | number |  | new |
| 15 | `maturity_index` | Maturity index | number |  | new |
| 16 | `moisture_pct` | Moisture (%) | number |  | new |
| 17 | `impurities_pct` | Impurities (%) | number |  | new |
| 18 | `pesticides` | Pesticide multi-residues | text |  |  |
| 19 | `heavy_metals` | Heavy metals | text |  | new |
| 20 | `phthalates` | Phthalates | text |  |  |
| 21 | `mosh_moah` | MOSH / MOAH | text |  |  |
| 22 | `verdict` | Verdict / decision | text |  |  |

**List columns:** `report_no`, `stage`, `linked_lot`, `acidity`, `verdict`

### Shared — Company certificates

- **Slug:** `/workspace/company-certificates`
- **Table:** `company_certificates`
- **Roles:** admin
- **OLEOTrace:** extended step
- BIO certificates of upstream producers, the mill, the packing unit and the exporter.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `type` | Type | select | Producer, Producer group, Mill, Packing unit, Exporter | changed · options added: Producer · Producer group · Mill |
| 2 | `cert` | Cert. no. & validity | text |  |  |
| 3 | `certifier` | Certifying body | text |  |  |
| 4 | `producer_ref` | Producer (if upstream) | ref | → producers.producer_code | new |
| 5 | `valid_from` | Valid from | date |  | new |
| 6 | `valid_to` | Valid to | date |  | new |
| 7 | `status` | Status | text |  |  |

**List columns:** `type`, `cert`, `certifier`, `valid_to`, `status`

## Hygiene (6)

### H01–H02 — Cleaning & disinfection

- **Slug:** `/workspace/cleaning-logs`
- **Table:** `cleaning_logs`
- **Roles:** huilerie, exploitation
- **OLEOTrace:** new step · guide H01 + H02
- Cleaning and disinfection of areas and equipment, with products and procedure.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `mill_ref` | Mill | ref | → mills.mill_ref | new |
| 2 | `op_type` | Operation | select | Cleaning, Disinfection |  |
| 3 | `area_or_equipment` | Area / equipment | text |  |  |
| 4 | `op_date` | Date | date |  |  |
| 5 | `frequency` | Frequency | text |  |  |
| 6 | `equipment_used` | Equipment used | text |  |  |
| 7 | `product_used` | Product used | text |  | § Product |
| 8 | `product_lot_no` | Product lot no. | text |  |  |
| 9 | `product_supplier` | Product supplier | text |  |  |
| 10 | `concentration` | Concentration | text |  |  |
| 11 | `procedure` | Procedure | textarea |  |  |
| 12 | `product_storage_conditions` | Product storage conditions | text |  |  |
| 13 | `operator` | Operator | text |  |  |

**List columns:** `op_date`, `op_type`, `area_or_equipment`, `product_used`, `operator`

### H03 — Hygiene controls

- **Slug:** `/workspace/hygiene-controls`
- **Table:** `hygiene_controls`
- **Roles:** huilerie, exploitation
- **OLEOTrace:** new step · guide H03
- Hygiene control points, results, deviations and corrective actions.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `mill_ref` | Mill | ref | → mills.mill_ref | new |
| 2 | `control_point` | Control point | text |  |  |
| 3 | `control_date` | Control date | date |  |  |
| 4 | `conformity_criterion` | Conformity criterion | text |  |  |
| 5 | `result` | Result | text |  |  |
| 6 | `deviation` | Deviation | text |  |  |
| 7 | `corrective_action` | Corrective action | textarea |  |  |
| 8 | `controller` | Controller | text |  |  |

**List columns:** `control_date`, `control_point`, `result`, `controller`

### H04 — Pest control

- **Slug:** `/workspace/pest-control`
- **Table:** `pest_control`
- **Roles:** huilerie, exploitation
- **OLEOTrace:** new step · guide H04
- Traps, locations, inspection frequency and biocide products used.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `mill_ref` | Mill | ref | → mills.mill_ref | new |
| 2 | `trap_type` | Trap type | text |  |  |
| 3 | `location` | Location | text |  |  |
| 4 | `check_frequency` | Check frequency | text |  |  |
| 5 | `op_date` | Date | date |  |  |
| 6 | `product_name` | Product name | text |  |  |
| 7 | `product_supplier` | Product supplier | text |  |  |
| 8 | `active_substance` | Active substance | text |  |  |
| 9 | `operator` | Operator | text |  |  |

**List columns:** `op_date`, `trap_type`, `location`, `product_name`, `operator`

### H05 — Maintenance log

- **Slug:** `/workspace/maintenance-logs`
- **Table:** `maintenance_logs`
- **Roles:** huilerie, exploitation
- **OLEOTrace:** new step · guide H05
- Equipment interventions, downtime and result.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `mill_ref` | Mill | ref | → mills.mill_ref | new |
| 2 | `equipment` | Equipment | text |  |  |
| 3 | `equipment_id` | Equipment ID | text |  |  |
| 4 | `intervention_date` | Intervention date | date |  |  |
| 5 | `intervention_time` | Intervention time | time |  |  |
| 6 | `downtime_min` | Downtime (min) | number |  |  |
| 7 | `purpose` | Purpose | text |  |  |
| 8 | `result` | Result | text |  |  |
| 9 | `operator` | Operator | text |  |  |

**List columns:** `intervention_date`, `equipment`, `downtime_min`, `result`, `operator`

### H06 — Staff medical checks

- **Slug:** `/workspace/staff-medical`
- **Table:** `staff_medical`
- **Roles:** admin
- **OLEOTrace:** new step · guide H06
- Health data — restricted to admin; to be documented in the privacy policy.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `mill_ref` | Mill | ref | → mills.mill_ref | new |
| 2 | `full_name` | Full name | text |  |  |
| 3 | `function` | Function | text |  |  |
| 4 | `visit_place` | Visit place | text |  |  |
| 5 | `visit_date` | Visit date | date |  |  |
| 6 | `doctor` | Doctor | text |  |  |
| 7 | `result` | Result | text |  |  |
| 8 | `prescriptions` | Prescriptions | textarea |  |  |

**List columns:** `visit_date`, `full_name`, `function`, `result`

### H07 — Water quality

- **Slug:** `/workspace/water-quality`
- **Table:** `water_quality`
- **Roles:** huilerie, exploitation
- **OLEOTrace:** new step · guide H07
- Process water sampling — physico-chemical and microbiological criteria.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `mill_ref` | Mill | ref | → mills.mill_ref | new |
| 2 | `plant` | Plant | text |  |  |
| 3 | `identifier` | Sample identifier | text |  |  |
| 4 | `sample_date` | Sample date | date |  |  |
| 5 | `sample_time` | Sample time | time |  |  |
| 6 | `controller` | Controller | text |  |  |
| 7 | `qa_manager` | QA manager | text |  |  |
| 8 | `production_manager` | Production manager | text |  |  |
| 9 | `water_origin` | Water origin | text |  |  |
| 10 | `physicochemical_criteria` | Physico-chemical criteria | textarea |  |  |
| 11 | `microbiological_criteria` | Microbiological criteria | textarea |  |  |

**List columns:** `sample_date`, `identifier`, `water_origin`, `controller`

## Reference (5)

### Ref — Mills

- **Slug:** `/workspace/mills`
- **Table:** `mills`
- **Roles:** huilerie
- **OLEOTrace:** new step · guide U01
- Mill identity (approval number) — referenced by machines, tanks, transports and hygiene logs.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `mill_ref` | Mill ref. (approval no.) | text |  |  |
| 2 | `name` | Name | text |  |  |
| 3 | `full_name` | Full name | text |  |  |
| 4 | `address` | Address | text |  |  |
| 5 | `creation_date` | Creation date | date |  |  |
| 6 | `legal_name` | Legal name | text |  |  |
| 7 | `machines_count` | Machines count | number |  |  |
| 8 | `phone` | Phone | text |  |  |
| 9 | `fax` | Fax | text |  |  |
| 10 | `email` | Email | text |  |  |

**List columns:** `mill_ref`, `name`, `address`, `machines_count`

### Ref — Machines

- **Slug:** `/workspace/machines`
- **Table:** `machines`
- **Roles:** huilerie
- **OLEOTrace:** new step · guide U01
- Extraction machines and their capacities.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `machine_no` | Machine no. | text |  |  |
| 2 | `mill_ref` | Mill | ref | → mills.mill_ref |  |
| 3 | `machine_type` | Machine type | text |  |  |
| 4 | `crush_capacity` | Crushing capacity | text |  | § Capacities |
| 5 | `crush_power_kw` | Crushing power (kW) | number |  |  |
| 6 | `rotation_speed` | Rotation speed | text |  |  |
| 7 | `malax_capacity` | Malaxing capacity | text |  |  |
| 8 | `press_capacity` | Press capacity | text |  |  |
| 9 | `press_pressure` | Press pressure | text |  |  |
| 10 | `centrifuge_capacity` | Centrifuge capacity | text |  |  |
| 11 | `centrifuge_speed` | Centrifuge speed | text |  |  |
| 12 | `supplier` | Supplier | text |  |  |

**List columns:** `machine_no`, `mill_ref`, `machine_type`, `crush_capacity`, `supplier`

### Ref — Tanks

- **Slug:** `/workspace/tanks`
- **Table:** `tanks`
- **Roles:** huilerie
- **OLEOTrace:** new step · guide T04
- Storage tanks — kind BIO or CONV. A BIO lot is refused in a CONV tank.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `tank_no` | Tank no. | text |  |  |
| 2 | `mill_ref` | Mill | ref | → mills.mill_ref |  |
| 3 | `capacity_l` | Capacity (L) | number |  |  |
| 4 | `kind` | Kind | select | BIO, CONV |  |
| 5 | `assignment` | Assignment | text |  |  |

**List columns:** `tank_no`, `mill_ref`, `capacity_l`, `kind`, `assignment`

### Ref — Carriers

- **Slug:** `/workspace/carriers`
- **Table:** `carriers`
- **Roles:** amont, huilerie, logistique
- **OLEOTrace:** new step · guide A01
- Carriers used for olive transport, bulk oil and export.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `name` | Name | text |  |  |
| 2 | `company` | Company | text |  |  |
| 3 | `phone` | Phone | text |  |  |

**List columns:** `name`, `company`, `phone`

### Ref — Customers (consignees)

- **Slug:** `/workspace/customers`
- **Table:** `customers`
- **Roles:** logistique
- **OLEOTrace:** new step · guide X01
- Consignees of shipments — used by downstream traceability and recall simulation.

| # | Key | Label | Type | Options / ref | Notes |
|---|---|---|---|---|---|
| 1 | `code` | Code | text |  |  |
| 2 | `legal_name` | Legal name | text |  |  |
| 3 | `entity_type` | Entity type | select | Natural person, Legal entity |  |
| 4 | `address` | Address | text |  |  |
| 5 | `country` | Country | text |  |  |
| 6 | `phone` | Phone | text |  |  |

**List columns:** `code`, `legal_name`, `country`, `entity_type`

## Public links

- **Store** → `/products`
- **Verify a bottle** → `/passport`

---
*Regenerate: update this file whenever `src/lib/traceability.ts` changes.*
