/* Annexe B editor — tanker wash certificate (type ECD).
   Structured state, i18n, canonical register composition and payload. */

export type WashStep = { id: number; checked: boolean; value: string };

export type WashState = {
  lang: "en" | "fr";
  locked: boolean;
  certNo: string;
  date: string;
  startTime: string;
  endTime: string;
  station: string;
  approvalNo: string;
  carrier: string;
  driver: string;
  tractorPlate: string;
  tankerNo: string;
  previousLoad: string;
  steps: WashStep[]; // 0 prewash, 1 detergent, 2 disinfection, 3 rinse, 4 sealing
  sealNos: string;
  status: string;
  sealsCheck: string;
  stationOperator: string;
  verifierName: string;
  stationSigData: string;
  verifierSigData: string;
  stamp: boolean;
};

export const WASH_STATUS_OPTIONS = [
  "Validated — food-grade wash",
  "Pending Quality Review",
  "Hold — Rewash Required",
  "Rejected — Contamination Risk",
];

export const SEALS_CHECK_OPTIONS = [
  "Seals intact at loading & reception",
  "Seals intact at loading only",
  "Seal breach — investigation",
];

export const DEFAULT_WASH: WashState = {
  lang: "en",
  locked: false,
  certNo: "",
  date: "",
  startTime: "",
  endTime: "",
  station: "",
  approvalNo: "",
  carrier: "",
  driver: "",
  tractorPlate: "",
  tankerNo: "",
  previousLoad: "",
  steps: [
    { id: 1, checked: false, value: "" },
    { id: 2, checked: false, value: "" },
    { id: 3, checked: false, value: "" },
    { id: 4, checked: false, value: "" },
    { id: 5, checked: false, value: "" },
  ],
  sealNos: "",
  status: WASH_STATUS_OPTIONS[0],
  sealsCheck: SEALS_CHECK_OPTIONS[0],
  stationOperator: "",
  verifierName: "",
  stationSigData: "",
  verifierSigData: "",
  stamp: true,
};

import { formatDateFR, formatNum, computeDurationMin } from "@/lib/purge";

export { formatDateFR, formatNum, computeDurationMin };

/* Static regulatory boilerplate per wash step — from the dossier's Annexe B matrix */
export function washStepsMeta(lang: "en" | "fr") {
  if (lang === "fr") {
    return [
      {
        title: "Prélavage eau chaude",
        params: "Température ≥ 50 °C — Pression 80 bars",
        control: "Eau potable réseau SONEDE",
        ph: "55 °C / 10 min",
      },
      {
        title: "Lavage détergent alcalin alimentaire",
        params: "Solution soude alimentaire 1,5 % à 75 °C",
        control: "Détergent agréé contact alimentaire (FDS OK)",
        ph: "75 °C / 15 min",
      },
      {
        title: "Désinfection alimentaire",
        params: "Acide peracétique alimentaire 0,2 %",
        control: "Agent désinfectant sans rinçage résiduel nocif",
        ph: "10 min de contact",
      },
      {
        title: "Rinçage final & séchage",
        params: "Eau potable jusqu'à pH neutre + air chaud filtré",
        control: "Test bandelette pH & contrôle visuel par trou d'homme",
        ph: "pH 7.1 — sec, inodore",
      },
      {
        title: "Plombage post-lavage",
        params: "Pose immédiate de scellés numérotés",
        control: "Vanne de vidange + dôme supérieur scellés",
        ph: "SC-9012 / SC-9013",
      },
    ];
  }
  return [
    {
      title: "Hot-water pre-wash",
      params: "Temperature ≥ 50 °C — 80 bar pressure",
      control: "Potable water (SONEDE network)",
      ph: "55 °C / 10 min",
    },
    {
      title: "Food-grade alkaline detergent wash",
      params: "Food-grade caustic solution 1.5 % at 75 °C",
      control: "Food-contact approved detergent (SDS OK)",
      ph: "75 °C / 15 min",
    },
    {
      title: "Food-safe disinfection",
      params: "Food-grade peracetic acid 0.2 %",
      control: "No-rinse disinfectant, no harmful residue",
      ph: "10 min contact",
    },
    {
      title: "Final rinse & drying",
      params: "Potable water to neutral pH + filtered hot air",
      control: "pH strip test & manhole visual inspection",
      ph: "pH 7.1 — dry, odourless",
    },
    {
      title: "Post-wash sealing",
      params: "Immediate fitting of numbered seals",
      control: "Drain valve + top dome sealed",
      ph: "SC-9012 / SC-9013",
    },
  ];
}

export const WT = {
  en: {
    topbarTitle: "Annexe B — Tanker Wash Certificate (ECD type)",
    compliant: "Food-grade compliant",
    incomplete: "Incomplete / Review",
    lock: "Lock",
    unlock: "Unlock",
    reset: "Reset",
    print: "Print / PDF",
    save: "Save record",
    saveChanges: "Save changes",
    lockedMsg: "Record finalized & locked. Click Unlock to edit.",
    sec1: "Certificate & Intervention Identification",
    sec2: "Wash Protocol — Measured Values",
    sec3: "Quality Decision & Seals Control",
    sec4: "Visas, Signatures & Stamp",
    verified: "Verified",
    signed: "Signed",
    ready: "✓ Ready",
    validated: "✓ Validated",
    certNo: "Wash certificate no.",
    date: "Wash date",
    start: "Start",
    end: "End",
    station: "Approved wash station",
    approvalNo: "Station approval no.",
    carrier: "Carrier",
    driver: "Driver name",
    tractorPlate: "Tractor plate",
    tankerNo: "Tanker no.",
    previousLoad: "Previous load",
    measuredValue: "Measured value",
    sealNos: "Seal nos.",
    status: "Quality decision & status",
    sealsCheck: "Seal integrity at loading / reception",
    stationOp: "Wash station operator (name, visa)",
    verifier: "Seals control verifier (name, visa)",
    stampLabel: "Apply official wash station stamp",
    sigHint: 'Draw signature or click "Quick type visa"',
    docTitle: "ANNEXE B — FOOD-GRADE TANKER INTERIOR WASH CERTIFICATE (ECD TYPE)",
    docSubtitle:
      "Bulk transport hygiene best practices (IFS Logistics / BRCGS / Reg. (EC) 852/2004 & (EU) 2018/848).",
    dSec1: "Certificate & Intervention Identification",
    dSec2: "Wash Protocol & Measured Values Matrix",
    dSec3: "Quality Decision & Attestation",
    dSec4: "Visas & Signatures",
    dCertNo: "Wash Certificate No.",
    dDateTime: "Wash Date & Time",
    dStation: "Approved Wash Station",
    dCarrier: "Carrier / Driver",
    dTractor: "Tractor / Tanker Plate",
    dPrevious: "Previous Load",
    dThStep: "Wash Step",
    dThParams: "Applied Parameters",
    dThControl: "Product / Control",
    dThValue: "Measured Value",
    dThStatus: "Status",
    pass: "PASS",
    pending: "PENDING",
    dQualDec: "Quality Decision & Status",
    dSealsCheck: "Seal control at loading (mill) & reception (plant)",
    dStationSign: "Approved wash station — stamp & signature",
    dVerifierSign: "Seals control — visa",
    isoControl: "ISO DOC CONTROL",
    sheetNo: "Cert. No.",
    lockedPill: "🔒 DIGITALLY LOCKED",
    shaLabel: "SHA-256 Cryptographic Fingerprint",
    scanVerify: "• Scan / Verify Record",
    generated: "Generated:",
    canonical: "Canonical JSON Schema v2.0",
    page: "Page 1 / 1",
    compartment: "1 compartment stainless tanker",
    statement: (s: WashState, dur: number) =>
      `The wash station hereby certifies that the stainless tanker no. ${s.tankerNo || "…"} (tractor ${s.tractorPlate || "…"}), operated by ${s.carrier || "…"} / driver ${s.driver || "…"}, whose previous load was ${s.previousLoad || "…"}, underwent a complete food-grade interior wash on ${formatDateFR(s.date)} from ${s.startTime} to ${s.endTime} (${dur} min) in accordance with bulk transport hygiene best practices. All protocol steps were verified conform; numbered seals ${s.sealNos || "…"} were fitted immediately after drying. The tanker is approved for the transport of organic food-grade liquids.`,
  },
  fr: {
    topbarTitle: "Annexe B — Certificat de Lavage Citerne (type ECD)",
    compliant: "Conforme grade alimentaire",
    incomplete: "Incomplet / À revoir",
    lock: "Verrouiller",
    unlock: "Déverrouiller",
    reset: "Réinitialiser",
    print: "Imprimer / PDF",
    save: "Enregistrer la fiche",
    saveChanges: "Enregistrer les modifications",
    lockedMsg: "Document finalisé et verrouillé. Cliquez sur Déverrouiller pour modifier.",
    sec1: "Identification du Certificat & Intervention",
    sec2: "Protocole de Lavage — Valeurs Mesurées",
    sec3: "Décision Qualité & Contrôle Scellés",
    sec4: "Visas, Signatures & Cachet",
    verified: "Vérifiés",
    signed: "Signés",
    ready: "✓ Prêt",
    validated: "✓ Validé",
    certNo: "N° Certificat de lavage",
    date: "Date du lavage",
    start: "Début",
    end: "Fin",
    station: "Station de lavage agréée",
    approvalNo: "N° d'agrément station",
    carrier: "Transporteur",
    driver: "Nom chauffeur",
    tractorPlate: "Matricule tracteur",
    tankerNo: "N° citerne",
    previousLoad: "Chargement précédent",
    measuredValue: "Valeur mesurée",
    sealNos: "N° Scellés",
    status: "Décision qualité & statut",
    sealsCheck: "Intégrité scellés au chargement / réception",
    stationOp: "Opérateur station de lavage (nom, visa)",
    verifier: "Vérificateur contrôle scellés (nom, visa)",
    stampLabel: "Apposer le cachet officiel de la station",
    sigHint: 'Dessinez la signature ou cliquez "Visa rapide"',
    docTitle: "ANNEXE B — CERTIFICAT DE LAVAGE INTÉRIEUR DE CITERNE ALIMENTAIRE (TYPE ECD)",
    docSubtitle:
      "Bonnes Pratiques d'Hygiène Transport Vrac (IFS Logistics / BRCGS / Règl. (CE) 852/2004 & (UE) 2018/848).",
    dSec1: "Identification du Certificat & Intervention",
    dSec2: "Matrice du Protocole de Lavage & Valeurs Mesurées",
    dSec3: "Décision Qualité & Attestation",
    dSec4: "Visas & Signatures",
    dCertNo: "N° Certificat de Lavage",
    dDateTime: "Date & Heure du Lavage",
    dStation: "Station de Lavage Agréée",
    dCarrier: "Transporteur / Chauffeur",
    dTractor: "Matricule Tracteur / Citerne",
    dPrevious: "Chargement Précédent",
    dThStep: "Étape de lavage",
    dThParams: "Paramètres Appliqués",
    dThControl: "Produit / Contrôle",
    dThValue: "Valeur Mesurée",
    dThStatus: "Statut",
    pass: "CONFORME",
    pending: "EN ATTENTE",
    dQualDec: "Décision Qualité & Statut",
    dSealsCheck: "Contrôle au chargement (huilerie) & réception (usine)",
    dStationSign: "Station de lavage agréée — cachet & signature",
    dVerifierSign: "Contrôle scellés — visa",
    isoControl: "CONTRÔLE DOC ISO",
    sheetNo: "N° Cert.",
    lockedPill: "🔒 VERROUILLÉ NUMÉRIQUEMENT",
    shaLabel: "Empreinte Cryptographique SHA-256",
    scanVerify: "• Scanner / Vérifier la fiche",
    generated: "Généré :",
    canonical: "Schéma JSON Canonique v2.0",
    page: "Page 1 / 1",
    compartment: "citerne inox 1 compartiment",
    statement: (s: WashState, dur: number) =>
      `La station de lavage certifie que la citerne inox n° ${s.tankerNo || "…"} (tracteur ${s.tractorPlate || "…"}), exploitée par ${s.carrier || "…"} / chauffeur ${s.driver || "…"}, dont le chargement précédent était ${s.previousLoad || "…"}, a subi un lavage intérieur complet de grade alimentaire le ${formatDateFR(s.date)} de ${s.startTime} à ${s.endTime} (${dur} min) conformément aux bonnes pratiques d'hygiène du transport vrac. Toutes les étapes du protocole ont été vérifiées conformes ; les scellés numérotés ${s.sealNos || "…"} ont été posés immédiatement après séchage. La citerne est approuvée pour le transport de liquides alimentaires biologiques.`,
  },
} as const;

/* -------------------------------------------------- save/load conversions */

const STEP_KEYS = ["prewash", "detergent", "disinfection", "rinse", "sealing"] as const;

export function composeWashValues(s: WashState): Record<string, string | boolean> {
  const out: Record<string, string | boolean> = {
    cert_no: s.certNo,
    wash_datetime: `${formatDateFR(s.date)} — ${s.startTime} to ${s.endTime}`,
    wash_station: s.approvalNo ? `${s.station} — approval ${s.approvalNo}` : s.station,
    carrier_driver: `${s.carrier} / ${s.driver}`.replace(/^\/ |\/ $/, ""),
    tractor_tanker: `${s.tractorPlate} / tanker ${s.tankerNo}`,
    previous_load: s.previousLoad,
    prewash_ok: s.steps[0].checked,
    prewash_value: s.steps[0].value,
    detergent_ok: s.steps[1].checked,
    detergent_value: s.steps[1].value,
    disinfection_ok: s.steps[2].checked,
    disinfection_value: s.steps[2].value,
    rinse_ok: s.steps[3].checked,
    rinse_value: s.steps[3].value,
    sealing_ok: s.steps[4].checked,
    seal_nos: s.sealNos,
    quality_decision: s.status,
    station_signature: s.stationOperator,
    seals_check: s.sealsCheck,
    station_operator: s.stationOperator,
    verifier_name: s.verifierName,
    station_signature_img: s.stationSigData,
    verifier_signature_img: s.verifierSigData,
    wash_date: s.date,
    start_time: s.startTime,
    end_time: s.endTime,
    approval_no: s.approvalNo,
    carrier: s.carrier,
    driver: s.driver,
    tractor_plate: s.tractorPlate,
    tanker_no: s.tankerNo,
    stamp_applied: s.stamp,
    locked: s.locked,
  };
  return out;
}

export function hydrateWashState(row: Record<string, unknown>): WashState {
  const s = structuredClone(DEFAULT_WASH);
  const str = (k: string) => String(row[k] ?? "");
  s.certNo = str("cert_no");
  s.station = str("wash_station").replace(/\s*—\s*approval\s+.*$/i, "");
  const ap = str("wash_station").match(/approval\s+(.+)$/i);
  s.approvalNo = str("approval_no") || (ap ? ap[1] : "");
  s.carrier = str("carrier") || str("carrier_driver").split("/")[0]?.trim() || "";
  s.driver = str("driver") || str("carrier_driver").split("/")[1]?.trim() || "";
  s.tractorPlate = str("tractor_plate") || str("tractor_tanker").split("/")[0]?.trim() || "";
  const tn = str("tractor_tanker").match(/tanker\s+(.+)$/i);
  s.tankerNo = str("tanker_no") || (tn ? tn[1].trim() : "");
  s.previousLoad = str("previous_load");
  s.date = str("wash_date");
  s.startTime = str("start_time");
  s.endTime = str("end_time");
  if (!s.date) {
    const dt = str("wash_datetime");
    const dm = dt.match(/(\d{2})\/(\d{2})\/(\d{4})/);
    if (dm) s.date = `${dm[3]}-${dm[2]}-${dm[1]}`;
    const tm = dt.match(/(\d{2}:\d{2})\D+(\d{2}:\d{2})/);
    if (tm) {
      s.startTime = tm[1];
      s.endTime = tm[2];
    }
  }
  STEP_KEYS.forEach((k, i) => {
    s.steps[i].checked = row[`${k}_ok`] === true || row[`${k}_ok`] === "true";
    s.steps[i].value = str(`${k}_value`);
  });
  s.sealNos = str("seal_nos");
  s.status = str("quality_decision") || WASH_STATUS_OPTIONS[0];
  s.sealsCheck = str("seals_check") || SEALS_CHECK_OPTIONS[0];
  s.stationOperator = str("station_operator") || str("station_signature");
  s.verifierName = str("verifier_name");
  s.stationSigData = str("station_signature_img");
  s.verifierSigData = str("verifier_signature_img");
  if (row.stamp_applied !== undefined)
    s.stamp = row.stamp_applied === true || row.stamp_applied === "true";
  s.locked = row.locked === true || row.locked === "true";
  return s;
}

export function buildWashPayload(s: WashState) {
  const meta = washStepsMeta("en");
  return {
    schemaVersion: "2.0.0",
    documentId: s.certNo,
    standard: "Food-grade bulk transport hygiene (IFS Logistics / BRCGS / Reg. (EC) 852/2004)",
    locked: s.locked,
    washStation: { name: s.station, approvalNo: s.approvalNo },
    intervention: {
      date: s.date,
      startTime: s.startTime,
      endTime: s.endTime,
      durationMinutes: computeDurationMin(s.startTime, s.endTime),
    },
    vehicle: {
      carrier: s.carrier,
      driver: s.driver,
      tractorPlate: s.tractorPlate,
      tankerNo: s.tankerNo,
      previousLoad: s.previousLoad,
    },
    protocol: s.steps.map((step, i) => ({
      step: step.id,
      title: meta[i].title,
      appliedParameters: meta[i].params,
      control: meta[i].control,
      verified: step.checked,
      measuredValue: step.value || null,
    })),
    seals: { numbers: s.sealNos, integrityCheck: s.sealsCheck },
    qualityDecision: { status: s.status },
    signatures: {
      stationOperator: { name: s.stationOperator, signed: Boolean(s.stationSigData) },
      sealsVerifier: { name: s.verifierName, signed: Boolean(s.verifierSigData) },
      officialStampApplied: s.stamp,
    },
  };
}
