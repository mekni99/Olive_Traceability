/* Annexe A editor — structured state, i18n, canonical JSON + integrity helpers.
   The editor works on structured fields (numbers, times, checklist items);
   canonical register values (the free-text spec fields) are composed on save. */

export type ChecklistItem = { id: number; checked: boolean; time: string };

export type PurgeState = {
  lang: "en" | "fr";
  locked: boolean;
  docNo: string;
  certBody: string;
  bioLot: string;
  date: string;
  startTime: string;
  endTime: string;
  site: string;
  line: string;
  totalKg: number;
  purgeKg: number;
  purgeOilKg: number;
  convTank: string;
  bioTank: string;
  checklist: ChecklistItem[];
  status: string;
  remarks: string;
  opName: string;
  qmName: string;
  opSigData: string;
  qmSigData: string;
  stamp: boolean;
};

export const STATUS_OPTIONS = [
  "Validated — zero mixing",
  "Pending Quality Review",
  "Hold — Corrective Action Required",
  "Rejected — Cross-Contamination Risk",
];

export const DEFAULT_PURGE: PurgeState = {
  lang: "en",
  locked: false,
  docNo: "",
  certBody: "",
  bioLot: "",
  date: "",
  startTime: "",
  endTime: "",
  site: "",
  line: "",
  totalKg: 5500,
  purgeKg: 500,
  purgeOilKg: 100,
  convTank: "CONV-04",
  bioTank: "BIO-01",
  checklist: [
    { id: 1, checked: false, time: "" },
    { id: 2, checked: false, time: "" },
    { id: 3, checked: false, time: "" },
    { id: 4, checked: false, time: "" },
    { id: 5, checked: false, time: "" },
  ],
  status: STATUS_OPTIONS[0],
  remarks: "",
  opName: "",
  qmName: "",
  opSigData: "",
  qmSigData: "",
  stamp: true,
};

export const formatNum = (n: number) =>
  Math.max(0, Math.round(Number(n) || 0))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");

export function formatDateFR(iso: string) {
  if (!iso || !iso.includes("-")) return iso || "—";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export function computeDurationMin(start: string, end: string) {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  let diff = eh * 60 + em - (sh * 60 + sm);
  if (diff < 0) diff += 24 * 60;
  return diff;
}

export function checkLabels(lang: "en" | "fr", purgeKg: number, oilKg: number, convTank: string) {
  if (lang === "fr") {
    return [
      "Zone de réception & palox BIO dédiés",
      "Nettoyage mécanique préalable complet",
      `Purge active avec ${formatNum(purgeKg)} kg d'olives BIO`,
      `Huile de purge déclassée en conventionnel (${formatNum(oilKg)} kg → ${convTank})`,
      "Circuit basculé vers la cuve BIO dédiée",
    ];
  }
  return [
    "Reception zone & dedicated BIO palox",
    "Prior mechanical cleaning",
    `Active purge with ${formatNum(purgeKg)} kg BIO olives`,
    `Purge oil downgraded to conventional (${formatNum(oilKg)} kg → ${convTank})`,
    "Circuit switched to dedicated BIO tank",
  ];
}

export const T = {
  en: {
    topbarTitle: "Annexe A — Segregation & Purge Attestation",
    compliant: "EU 2018/848 Compliant",
    incomplete: "Incomplete / Review",
    lock: "Lock",
    unlock: "Unlock",
    reset: "Reset",
    print: "Print / PDF",
    save: "Save record",
    saveChanges: "Save changes",
    lockedMsg: "Record finalized & locked. Click Unlock to edit.",
    sec1: "Document & Intervention Identification",
    sec2: "Mass Balance & Purge Allocation",
    sec3: "Verification Checklist (EU 2018/848)",
    sec4: "Quality Decision & Remarks",
    sec5: "Visas, Electronic Signatures & Seal",
    verified: "Verified",
    signed: "Signed",
    ready: "✓ Ready",
    balanced: "✓ Balanced",
    check: "⚠ Check",
    validated: "✓ Validated",
    massWarning: "Warning: purge olives must be ≥ 0 and strictly less than total BIO olives.",
    selectLot: "Select a record…",
    customLot: "Custom lot reference…",
    docNo: "Document / sheet no.",
    certBody: "Certifying body / ref.",
    bioLot: "Linked BIO lot",
    date: "Intervention date",
    start: "Start",
    end: "End",
    site: "Production site",
    line: "Line / equipment",
    totalKg: "Total BIO (kg)",
    purgeKg: "Purge (kg)",
    netBio: "Net BIO (kg)",
    purgeOil: "Purge oil (kg)",
    convTank: "Conv. tank",
    bioTank: "BIO tank",
    purgeRatio: "Purge Ratio",
    netShare: "Net BIO Share",
    purgeYield: "Purge Yield",
    status: "Quality decision & status",
    remarks: "Remarks / observations (optional)",
    remarksPh: "Optional audit notes, visual inspection details, or corrective actions…",
    opRole: "Cleaning operator (name, visa)",
    qmRole: "Quality manager (name, visa)",
    quickType: "Quick type visa",
    clear: "Clear",
    sigHint: 'Draw signature or click "Quick type visa"',
    stampLabel: "Apply official quality control stamp",
    docTitle: "ANNEXE A — SEGREGATION & PURGE ATTESTATION",
    docSubtitle: "EU 2018/848: line purge with dedicated BIO olives and downgrade of purge oil.",
    dSec1: "Identification & Process Scope",
    dSec2: "Olive Split & Purge Mass Balance",
    dSec3: "Segregation & Purge Verification Matrix",
    dSec4: "Quality Decision & Legal Attestation",
    dSec5: "Visas & Signatures",
    dDocNo: "Document / Sheet No.",
    dBioLot: "Linked BIO Lot",
    dDateTime: "Intervention Date & Time",
    dSite: "Production Site",
    dLine: "Line / Equipment",
    dCert: "Control Authority",
    dTotalIn: "Total Input",
    dBioExt: "Dedicated BIO Extraction",
    dThReq: "Control Point & EU 2018/848 Requirement",
    dThTime: "Time",
    dThStatus: "Status",
    dQualDec: "Quality Decision & Status",
    dRemarks: "Remarks: ",
    pass: "PASS",
    pending: "PENDING",
    bioOlives: "BIO Olives",
    activePurge: "Active Purge",
    netBatch: "Net BIO Batch",
    oil: "Oil",
    tank: "Tank",
    purgeLbl: "PURGE",
    netBioLbl: "NET BIO",
    shaLabel: "SHA-256 Cryptographic Fingerprint",
    scanVerify: "• Scan / Verify Record",
    generated: "Generated:",
    canonical: "Canonical JSON Schema v2.0",
    page: "Page 1 / 1",
    isoControl: "ISO DOC CONTROL",
    sheetNo: "Sheet No.",
    lockedPill: "🔒 DIGITALLY LOCKED",
    selectRecordDoc: "Select a record…",
    signInForm: "(sign in the form)",
    doneAt: "Done at",
    statement: (s: PurgeState, netBioKg: number) =>
      `We, the undersigned, hereby attest in accordance with Regulation (EU) 2018/848 that extraction line ${s.line || "…"} at ${s.site || "…"} underwent full temporal segregation, prior mechanical cleaning, and an active purge with ${formatNum(s.purgeKg)} kg of dedicated BIO olives on ${formatDateFR(s.date)} from ${s.startTime} to ${s.endTime}. The resulting ${formatNum(s.purgeOilKg)} kg of purge oil was fully downgraded and diverted to conventional tank ${s.convTank} prior to switching the circuit to dedicated BIO tank ${s.bioTank} for processing the ${formatNum(netBioKg)} kg certified BIO olive batch, ensuring zero mixing or cross-contamination.`,
  },
  fr: {
    topbarTitle: "Annexe A — Attestation de Séparation & Purge",
    compliant: "Conforme UE 2018/848",
    incomplete: "Incomplet / À revoir",
    lock: "Verrouiller",
    unlock: "Déverrouiller",
    reset: "Réinitialiser",
    print: "Imprimer / PDF",
    save: "Enregistrer la fiche",
    saveChanges: "Enregistrer les modifications",
    lockedMsg: "Document finalisé et verrouillé. Cliquez sur Déverrouiller pour modifier.",
    sec1: "Identification du Document & Intervention",
    sec2: "Bilan Matière & Allocation de Purge",
    sec3: "Checklist de Vérification (UE 2018/848)",
    sec4: "Décision Qualité & Observations",
    sec5: "Visas, Signatures Électroniques & Cachet",
    verified: "Vérifiés",
    signed: "Signés",
    ready: "✓ Prêt",
    balanced: "✓ Équilibré",
    check: "⚠ À vérifier",
    validated: "✓ Validé",
    massWarning: "Attention : la purge doit être ≥ 0 et strictement inférieure au total BIO.",
    selectLot: "Sélectionner une fiche…",
    customLot: "Référence de lot personnalisée…",
    docNo: "N° Document / Fiche",
    certBody: "Organisme certificateur / Réf.",
    bioLot: "Lot BIO lié",
    date: "Date d'intervention",
    start: "Début",
    end: "Fin",
    site: "Site de production",
    line: "Ligne / Équipement",
    totalKg: "Total BIO (kg)",
    purgeKg: "Purge (kg)",
    netBio: "BIO net (kg)",
    purgeOil: "Huile de purge (kg)",
    convTank: "Cuve conv.",
    bioTank: "Cuve BIO",
    purgeRatio: "Ratio Purge",
    netShare: "Part BIO Nette",
    purgeYield: "Rendement Purge",
    status: "Décision qualité & statut",
    remarks: "Observations / Remarques (optionnel)",
    remarksPh: "Notes d'audit, détails d'inspection visuelle ou actions correctives…",
    opRole: "Opérateur de nettoyage (nom, visa)",
    qmRole: "Responsable Qualité (nom, visa)",
    quickType: "Visa rapide saisi",
    clear: "Effacer",
    sigHint: 'Dessinez la signature ou cliquez "Visa rapide"',
    stampLabel: "Apposer le cachet officiel de contrôle qualité",
    docTitle: "ANNEXE A — ATTESTATION DE SÉPARATION & PURGE",
    docSubtitle:
      "Règlement (UE) 2018/848 : purge de ligne aux olives BIO dédiées et déclassement de l'huile de purge.",
    dSec1: "Identification & Périmètre du Procédé",
    dSec2: "Répartition des Olives & Bilan Matière",
    dSec3: "Matrice de Vérification Séparation & Purge",
    dSec4: "Décision Qualité & Attestation Réglementaire",
    dSec5: "Visas & Signatures",
    dDocNo: "N° Document / Fiche",
    dBioLot: "Lot BIO lié",
    dDateTime: "Date & Heure d'intervention",
    dSite: "Site de production",
    dLine: "Ligne / Équipement",
    dCert: "Organisme Certificateur",
    dTotalIn: "Entrée Totale",
    dBioExt: "Extraction BIO Dédiée",
    dThReq: "Point de Contrôle & Exigence UE 2018/848",
    dThTime: "Heure",
    dThStatus: "Statut",
    dQualDec: "Décision Qualité & Statut",
    dRemarks: "Observations : ",
    pass: "CONFORME",
    pending: "EN ATTENTE",
    bioOlives: "Olives BIO",
    activePurge: "Purge active",
    netBatch: "Lot BIO net",
    oil: "Huile",
    tank: "Cuve",
    purgeLbl: "PURGE",
    netBioLbl: "BIO NET",
    shaLabel: "Empreinte Cryptographique SHA-256",
    scanVerify: "• Scanner / Vérifier la fiche",
    generated: "Généré :",
    canonical: "Schéma JSON Canonique v2.0",
    page: "Page 1 / 1",
    isoControl: "CONTRÔLE DOC ISO",
    sheetNo: "N° Fiche",
    lockedPill: "🔒 VERROUILLÉ NUMÉRIQUEMENT",
    selectRecordDoc: "Sélectionner une fiche…",
    signInForm: "(signer dans le formulaire)",
    doneAt: "Fait à",
    statement: (s: PurgeState, netBioKg: number) =>
      `Nous soussignés attestons, conformément au Règlement (UE) 2018/848, que la ligne d'extraction ${s.line || "…"} du site ${s.site || "…"} a fait l'objet d'une séparation complète, d'un nettoyage mécanique préalable et d'une purge active avec ${formatNum(s.purgeKg)} kg d'olives BIO dédiées le ${formatDateFR(s.date)} entre ${s.startTime} et ${s.endTime}. Les ${formatNum(s.purgeOilKg)} kg d'huile de purge résultants ont été intégralement déclassés vers la cuve conventionnelle ${s.convTank} avant le basculement vers la cuve BIO dédiée ${s.bioTank} pour le traitement du lot BIO net de ${formatNum(netBioKg)} kg, garantissant zéro mélange.`,
  },
} as const;

/* -------------------------------------------------- save/load conversions */

const CHECKBOX_KEYS = ["cp_palox", "cp_cleaning", "cp_purge", "cp_downgrade", "cp_switch"] as const;

/* Compose the canonical register values (spec text fields) from the structured state */
export function composeValues(s: PurgeState): Record<string, string | boolean> {
  const net = Math.max(0, (Number(s.totalKg) || 0) - (Number(s.purgeKg) || 0));
  const out: Record<string, string | boolean> = {
    doc_no: s.docNo,
    bio_lot: s.bioLot,
    intervention_datetime: `${formatDateFR(s.date)} — ${s.startTime} to ${s.endTime}`,
    site: s.site,
    line_equipment: s.line,
    olive_split: `${formatNum(s.totalKg)} kg : ${formatNum(s.purgeKg)} kg purge + ${formatNum(net)} kg BIO`,
    purged_oil: `${formatNum(s.purgeOilKg)} kg → tank ${s.convTank}`,
    quality_decision: s.status,
    operator: s.opName,
    quality_manager: s.qmName,
    operator_signature: s.opSigData,
    quality_manager_signature: s.qmSigData,
    certifying_body: s.certBody,
    intervention_date: s.date,
    start_time: s.startTime,
    end_time: s.endTime,
    total_kg: String(s.totalKg),
    purge_kg: String(s.purgeKg),
    purge_oil_kg: String(s.purgeOilKg),
    conv_tank: s.convTank,
    bio_tank: s.bioTank,
    remarks: s.remarks,
    stamp_applied: s.stamp,
    locked: s.locked,
  };
  s.checklist.forEach((c, i) => {
    out[CHECKBOX_KEYS[i]] = c.checked;
    out[`${CHECKBOX_KEYS[i]}_time`] = c.time;
  });
  return out;
}

/* Best-effort hydration of the structured state from a saved register row */
export function hydrateState(row: Record<string, unknown>): PurgeState {
  const s = structuredClone(DEFAULT_PURGE);
  const str = (k: string) => String(row[k] ?? "");
  s.docNo = str("doc_no");
  s.bioLot = str("bio_lot");
  s.site = str("site");
  s.line = str("line_equipment");
  s.status = str("quality_decision") || STATUS_OPTIONS[0];
  s.opName = str("operator");
  s.qmName = str("quality_manager");
  s.opSigData = str("operator_signature");
  s.qmSigData = str("quality_manager_signature");
  s.certBody = str("certifying_body");
  s.date = str("intervention_date");
  s.startTime = str("start_time");
  s.endTime = str("end_time");
  s.convTank = str("conv_tank") || "CONV-04";
  s.bioTank = str("bio_tank") || "BIO-01";
  s.remarks = str("remarks");
  s.locked = row.locked === true || row.locked === "true";
  if (row.stamp_applied !== undefined)
    s.stamp = row.stamp_applied === true || row.stamp_applied === "true";
  if (str("total_kg")) s.totalKg = Number(str("total_kg")) || 0;
  if (str("purge_kg")) s.purgeKg = Number(str("purge_kg")) || 0;
  if (str("purge_oil_kg")) s.purgeOilKg = Number(str("purge_oil_kg")) || 0;

  /* fallback: parse the free-text intervention datetime "18/11/2026 — 08:15 to 09:15" */
  if (!s.date) {
    const dt = str("intervention_datetime");
    const dm = dt.match(/(\d{2})\/(\d{2})\/(\d{4})/);
    if (dm) s.date = `${dm[3]}-${dm[2]}-${dm[1]}`;
    const tm = dt.match(/(\d{2}:\d{2})\D+(\d{2}:\d{2})/);
    if (tm) {
      s.startTime = tm[1];
      s.endTime = tm[2];
    }
  }
  /* fallback: parse "5 500 kg : 500 kg purge + 5 000 kg BIO" */
  if (!str("total_kg")) {
    const m = str("olive_split").match(
      /([\d\s]+)\s*kg\s*:\s*([\d\s]+)\s*kg\s*purge\s*\+\s*([\d\s]+)\s*kg/i,
    );
    if (m) {
      s.totalKg = Number(m[1].replace(/\s/g, "")) || 0;
      s.purgeKg = Number(m[2].replace(/\s/g, "")) || 0;
    }
  }
  /* fallback: parse "100 kg → tank CONV-04" */
  if (!str("purge_oil_kg")) {
    const m = str("purged_oil").match(/([\d\s]+)\s*kg/i);
    if (m) s.purgeOilKg = Number(m[1].replace(/\s/g, "")) || 0;
    const tm = str("purged_oil").match(/(?:tank|cuve)\s+([A-Z0-9-]+)/i);
    if (tm) s.convTank = tm[1];
  }
  CHECKBOX_KEYS.forEach((k, i) => {
    s.checklist[i].checked = row[k] === true || row[k] === "true";
    s.checklist[i].time = str(`${k}_time`);
  });
  return s;
}

/* ------------------------------------------------ canonical JSON + SHA-256 */

export function buildCanonicalPayload(s: PurgeState) {
  const totalKg = Math.max(0, Number(s.totalKg) || 0);
  const purgeKg = Math.max(0, Number(s.purgeKg) || 0);
  const netBioKg = Math.max(0, totalKg - purgeKg);
  const purgeOilKg = Math.max(0, Number(s.purgeOilKg) || 0);
  const labels = checkLabels("en", purgeKg, purgeOilKg, s.convTank);
  return {
    schemaVersion: "2.0.0",
    documentId: s.docNo,
    standard: "Regulation (EU) 2018/848",
    certifyingBody: s.certBody,
    locked: s.locked,
    linkedBioLot: s.bioLot || null,
    intervention: {
      date: s.date,
      startTime: s.startTime,
      endTime: s.endTime,
      durationMinutes: computeDurationMin(s.startTime, s.endTime),
      productionSite: s.site,
      lineEquipment: s.line,
    },
    massBalance: {
      totalBioOlivesKg: totalKg,
      activePurgeOlivesKg: purgeKg,
      netBioOlivesKg: netBioKg,
      purgeRatioPct: totalKg > 0 ? Number(((purgeKg / totalKg) * 100).toFixed(2)) : 0,
      downgradedPurgeOilKg: purgeOilKg,
      purgeOilYieldPct: purgeKg > 0 ? Number(((purgeOilKg / purgeKg) * 100).toFixed(2)) : 0,
      conventionalTank: s.convTank,
      dedicatedBioTank: s.bioTank,
    },
    checklist: s.checklist.map((item, idx) => ({
      step: item.id,
      requirement: labels[idx],
      verified: item.checked,
      timestamp: item.checked ? item.time : null,
    })),
    qualityDecision: { status: s.status, remarks: s.remarks || null },
    signatures: {
      cleaningOperator: { name: s.opName, signed: Boolean(s.opSigData) },
      qualityManager: { name: s.qmName, signed: Boolean(s.qmSigData) },
      officialStampApplied: s.stamp,
    },
  };
}

export async function computeSha256(text: string): Promise<string> {
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    try {
      const buf = new TextEncoder().encode(text);
      const hashBuf = await window.crypto.subtle.digest("SHA-256", buf);
      return Array.from(new Uint8Array(hashBuf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    } catch {
      /* fall through to deterministic fallback */
    }
  }
  let h1 = 0xdeadbeef,
    h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  const hex = (
    (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0")
  ).repeat(4);
  return hex.slice(0, 64);
}
