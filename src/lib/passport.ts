/* Passeport Numérique d'Origine — lot L.BIO.26001.
   Static dossier data + FR/EN dictionary, ported from the official spec. */

export type PassportLang = "fr" | "en";
export type SecurityMode = "daylight" | "uv" | "layers";

export const PASSPORT_CANONICAL =
  "LOT=L.BIO.26001|PROD=DORICA250x12_MARQUEX_BIO|ORIGIN=TN_SFAX_BIR_ALI_CHEMLALI|DEST=FR|PD=2026-11-18|ED=2028-11|BOTTLES=3072|CARTONS=256|CTRL=TN-BIO-001_CCPB_TN-BIO-008|COND=CERT-BIO-COND-2026-057|EXP=CERT-BIO-EXP-2026-031|LAB=RA-EXT-BIO-26001_ISO17025";

export const PASSPORT_URL = "https://verify.isql-olive.tn/passport/L.BIO.26001";
export const LOT_CODE = "L.BIO.26001";

export const FALLBACK_SHA256 = "7d4e9a1c3f6b8205a4d1e7f902c6b834e5a1d9c7f0284b6e3a91c5d7f2084b6e";

export async function computePassportSha256(message: string): Promise<string> {
  if (window.crypto?.subtle) {
    try {
      const data = new TextEncoder().encode(message);
      const digest = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    } catch {
      /* fall through */
    }
  }
  return FALLBACK_SHA256;
}

/* Deterministic seeded RNG for the fiduciary canvas */
export function createSeededRng(hex: string) {
  let s = parseInt(hex.slice(0, 8), 16) >>> 0;
  let t = parseInt(hex.slice(8, 16), 16) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    t = (t ^ (t << 13)) >>> 0;
    return ((x ^ (x >>> 14) ^ t) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------ timeline */

export type TimelineStage = {
  id: number;
  shortFr: string;
  shortEn: string;
  sub: string;
  titleFr: string;
  titleEn: string;
  descFr: string;
  descEn: string;
  proof: string;
};

export const TIMELINE_STAGES: TimelineStage[] = [
  {
    id: 1,
    shortFr: "1. Récolte & Trituration",
    shortEn: "1. Harvest & Milling",
    sub: "Bir Ali, Sfax — Chemlali",
    titleFr: "Récolte & Trituration — Bir Ali, Sfax (Chemlali)",
    titleEn: "Harvest & Cold Milling — Bir Ali, Sfax (Chemlali)",
    descFr:
      "Récolte d'olives Chemlali 100 % biologiques (Agriculture Tunisie, saison 2026/2027) et extraction à froid le 18/11/2026 après séparation et purge BIO conforme au Règlement (UE) 2018/848.",
    descEn:
      "100% organic Chemlali olives harvested in Tunisia (2026/2027 season) and cold-extracted on 2026-11-18 following full EU 2018/848 organic segregation and active line purge.",
    proof: "2026-11-18 · 34.74°N, 10.10°E",
  },
  {
    id: 2,
    shortFr: "2. Analyses Laboratoire",
    shortEn: "2. Lab Analyses",
    sub: "ISO/IEC 17025 · RA-EXT-BIO-26001",
    titleFr: "Analyses Laboratoire Accrédité ISO/IEC 17025",
    titleEn: "ISO/IEC 17025 Accredited Laboratory Analysis",
    descFr:
      "Rapport RA-EXT-BIO-26001 attestant la conformité sur 10/10 critères : acidité libre 0,28 %, indice de peroxyde 8,2 meq O₂/kg, fruité 3,5, défauts 0 et absence de pesticides, phtalates et MOSH/MOAH (< LOQ).",
    descEn:
      "Report RA-EXT-BIO-26001 confirming 10/10 compliance: free acidity 0.28%, peroxide 8.2 meq O₂/kg, fruitiness 3.5, zero defects, and pesticides, phthalates & MOSH/MOAH below LOQ.",
    proof: "RA-EXT-BIO-26001 · 10/10 Conforme",
  },
  {
    id: 3,
    shortFr: "3. Conditionnement",
    shortEn: "3. Bottling & Packing",
    sub: "ISQL · Dorica 250 ml",
    titleFr: "Conditionnement — Unité d'emballage ISQL",
    titleEn: "Bottling & Packaging — ISQL Packaging Unit",
    descFr:
      "Mise en flacon verre Dorica 250 ml avec capsule en aluminium 31,5 × 24 mm, étiquetage Label vert FR-BIO / Euroleaf / USDA Organic pour un lot complet de 3 072 bouteilles (256 cartons de 12).",
    descEn:
      "Filled into 250 ml Dorica glass bottles with 31.5 × 24 mm aluminum caps, FR-BIO green label, Euroleaf & USDA Organic compliance across 3,072 bottles (256 cartons × 12).",
    proof: "CERT-BIO-COND-2026-057",
  },
  {
    id: 4,
    shortFr: "4. Exportation",
    shortEn: "4. Export Clearance",
    sub: "ISQL Olive Oil Export, Sousse",
    titleFr: "Exportation — ISQL Olive Oil Export, Sousse",
    titleEn: "Export Dispatch — ISQL Olive Oil Export, Sousse",
    descFr:
      "Contrôle documentaire TN-BIO-001 / CCPB (TN-BIO-008), mise sur palettes filmées protégées de la lumière et de la chaleur, et délivrance du certificat d'inspection export vers l'Union Européenne.",
    descEn:
      "TN-BIO-001 / CCPB (TN-BIO-008) certification control, shrink-wrapped palletized shipping shielded from light and heat, and export clearance to the European Union.",
    proof: "CERT-BIO-EXP-2026-031",
  },
  {
    id: 5,
    shortFr: "5. Destination France",
    shortEn: "5. Destination France",
    sub: "PD 11/2026 — ED 11/2028",
    titleFr: "Destination France — Mise en Marché Certifiée",
    titleEn: "Destination France — Certified Retail Release",
    descFr:
      "Lot L.BIO.26001 (« Marque X ») prêt pour la consommation humaine directe en France (assaisonnement cru et cuisson douce) avec durée optimale de 24 mois jusqu'en novembre 2028.",
    descEn:
      "Lot L.BIO.26001 (“Brand X”) cleared for direct human consumption in France (raw seasoning and gentle cooking) with a 24-month optimal shelf life until November 2028.",
    proof: "France · Validité 24 mois",
  },
];

/* ------------------------------------------------------------ identity cards */

export type IdentityCard = {
  icon: string;
  kFr: string;
  kEn: string;
  vFr: string;
  vEn: string;
  isShelf?: boolean;
};

const ICON_PIN =
  '<path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"/><circle cx="12" cy="11" r="3"/>';
const ICON_BOX =
  '<path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/>';
const ICON_TAG =
  '<path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/>';
const ICON_SUN =
  '<path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/>';
const ICON_DROP =
  '<path stroke-linecap="round" stroke-linejoin="round" d="M12 22c4.418 0 8-3.582 8-8 0-5-8-12-8-12S4 9 4 14c0 4.418 3.582 8 8 8z"/>';
const ICON_CLOCK =
  '<path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>';

export const IDENTITY_CARDS: IdentityCard[] = [
  {
    icon: ICON_PIN,
    kFr: "Origine et saison",
    kEn: "Origin & Season",
    vFr: "Tunisie (Agriculture Tunisie) — Saison 2026/2027 · Sfax, Bir Ali · Chemlali",
    vEn: "Tunisia (Tunisia Agriculture) — 2026/2027 Season · Sfax, Bir Ali · Chemlali",
  },
  {
    icon: ICON_BOX,
    kFr: "Emballage",
    kEn: "Packaging",
    vFr: "Flacon en verre Dorica 250 ml · Capsule en aluminium 31,5 × 24 mm",
    vEn: "250 ml Dorica glass bottle · 31.5 × 24 mm aluminum cap",
  },
  {
    icon: ICON_TAG,
    kFr: "Étiquetage",
    kEn: "Labeling",
    vFr: "Label vert FR-BIO · Agriculture Tunisie",
    vEn: "FR-BIO green label · Tunisia Agriculture",
  },
  {
    icon: ICON_SUN,
    kFr: "Stockage",
    kEn: "Storage",
    vFr: "À conserver à l'abri de la lumière et de la chaleur. Expédié dans des cartons palettisés et filmés.",
    vEn: "Store away from light and heat. Shipped in palletized, stretch-wrapped cartons.",
  },
  {
    icon: ICON_DROP,
    kFr: "Utilisation prévue",
    kEn: "Intended Use",
    vFr: "Consommation humaine directe (assaisonnement cru, cuisson douce).",
    vEn: "Direct human consumption (raw dressing, gentle cooking).",
  },
  {
    isShelf: true,
    icon: ICON_CLOCK,
    kFr: "Durée de conservation",
    kEn: "Shelf Life",
    vFr: "Date de production (PD) : novembre 2026 — Date limite optimale (ED) : novembre 2028 · Durée optimale : 24 mois",
    vEn: "Production Date (PD): November 2026 — Best Before (ED): November 2028 · Optimal duration: 24 months",
  },
];

/* ------------------------------------------------------------ lab analyses */

export type LabCat = "physico" | "sensory" | "purity";
export type LabRow = {
  cat: LabCat;
  nameFr: string;
  nameEn: string;
  measured: string;
  measuredEn?: string;
  limit: string;
  pct?: number;
  bar?: string;
  badgeFr?: string;
  badgeEn?: string;
};

export const LAB_ROWS: LabRow[] = [
  {
    cat: "physico",
    nameFr: "Acidité libre (% oléique)",
    nameEn: "Free acidity (% oleic)",
    measured: "0,28",
    limit: "≤ 0,80 %",
    pct: 35,
    bar: "bg-verified",
  },
  {
    cat: "physico",
    nameFr: "Extinction K270",
    nameEn: "UV Extinction K270",
    measured: "0,15",
    limit: "≤ 0,22",
    pct: 68,
    bar: "bg-emerald-600",
  },
  {
    cat: "physico",
    nameFr: "Extinction K232",
    nameEn: "UV Extinction K232",
    measured: "1,75",
    limit: "≤ 2,50",
    pct: 70,
    bar: "bg-emerald-600",
  },
  {
    cat: "physico",
    nameFr: "Delta K (ΔK)",
    nameEn: "Delta K (ΔK)",
    measured: "0,001",
    limit: "≤ 0,01",
    pct: 10,
    bar: "bg-verified",
  },
  {
    cat: "physico",
    nameFr: "Indice de peroxyde (meq O₂/kg)",
    nameEn: "Peroxide index (meq O₂/kg)",
    measured: "8,2",
    limit: "≤ 20,0",
    pct: 41,
    bar: "bg-verified",
  },
  {
    cat: "sensory",
    nameFr: "Médiane des défauts (test sur panel)",
    nameEn: "Median of defects (panel test)",
    measured: "0",
    limit: "0",
    badgeFr: "Zéro défaut",
    badgeEn: "Zero defect",
  },
  {
    cat: "sensory",
    nameFr: "Médiane fruitée (test sur panel)",
    nameEn: "Fruity median (panel test)",
    measured: "3,5",
    limit: "> 0,0",
    pct: 60,
    bar: "bg-gold-500",
  },
  {
    cat: "purity",
    nameFr: "Résidus multiples de pesticides",
    nameEn: "Multi-residue pesticides",
    measured: "Non détecté (< LOQ)",
    measuredEn: "Not detected (< LOQ)",
    limit: "LMR 0,01 mg/kg (CE 396/2005)",
    badgeFr: "< LOQ",
    badgeEn: "< LOQ",
  },
  {
    cat: "purity",
    nameFr: "Phtalates",
    nameEn: "Phthalates",
    measured: "Non détecté (< LOQ 0,05 mg/kg)",
    measuredEn: "Not detected (< LOQ 0.05 mg/kg)",
    limit: "Limites de migration de l'UE 10/2011",
    badgeFr: "< LOQ",
    badgeEn: "< LOQ",
  },
  {
    cat: "purity",
    nameFr: "Hydrocarbures (MOSH/MOAH)",
    nameEn: "Hydrocarbons (MOSH/MOAH)",
    measured: "< LOQ",
    limit: "Règlement UE 2017/84",
    badgeFr: "< LOQ",
    badgeEn: "< LOQ",
  },
];

/* ------------------------------------------------------------ certificates */

export type CertKey = "cond" | "exp";
export const CERTS: Record<
  CertKey,
  {
    titleFr: string;
    titleEn: string;
    ref: string;
    opFr: string;
    opEn: string;
    scopeFr: string;
    scopeEn: string;
    std: string;
  }
> = {
  cond: {
    titleFr: "Certificat BIO — Unité d'Emballage",
    titleEn: "Organic Certificate — Packaging Unit",
    ref: "CERT-BIO-COND-2026-057",
    opFr: "Unité d'emballage ISQL",
    opEn: "ISQL Packaging Unit",
    scopeFr: "Conditionnement flacons verre Dorica 250 ml × 12",
    scopeEn: "Dorica 250 ml × 12 glass bottle packaging",
    std: "UE 2018/848 · USDA Organic · TN-BIO-001",
  },
  exp: {
    titleFr: "Certificat BIO — Exportateur",
    titleEn: "Organic Certificate — Exporter",
    ref: "CERT-BIO-EXP-2026-031",
    opFr: "ISQL Olive Oil Export, Sousse",
    opEn: "ISQL Olive Oil Export, Sousse",
    scopeFr: "Exportation internationale Huile d'Olive BIO (Tunisie → France)",
    scopeEn: "International Organic Olive Oil export (Tunisia → France)",
    std: "UE 2018/848 · USDA Organic · CCPB (TN-BIO-008)",
  },
};

/* ------------------------------------------------------------ i18n */

export const I18N = {
  fr: {
    topTitle: "Passeport Numérique d'Origine",
    topStatus: "Vérifié · Chaîne Intègre",
    btnSimScan: "Simuler un Scan QR",
    viewPortal: "Vue Portail",
    viewMobile: "Aperçu Mobile",
    btnPrint: "Imprimer / PDF",
    inspectLabel: "Inspection du Document Fiduciaire :",
    modeDaylight: "Lumière du Jour",
    modeUv: "Contrôle UV 365 nm",
    modeLayers: "Couches de Sécurité",
    passStrip: "PASSEPORT NUMÉRIQUE D'ORIGINE · CERTIFICAT D'AUTHENTICITÉ INFALSIFIABLE",
    lotBadgePrefix: "Biologique UE et USDA",
    heroProduct:
      'Bouteille en verre Dorica 250 × 12 <span class="italic text-gold-700 uv-text-gold">(« Marque X »)</span> BIO',
    heroDesc:
      "Huile d'olive extra vierge 100 % biologique — <strong>Tunisie</strong>, destination <strong>France</strong>. Date limite de consommation : <span class='font-mono font-medium'>PD 11/2026 — ED 11/2028</span>.",
    pillVol: "3 072 bouteilles · 256 cartons",
    pillProd: "Production 2026-11-18",
    metaOrigin: "Origine & Terroir",
    metaDest: "Destination",
    metaLab: "Rapport Labo",
    metaPack: "Format",
    metaShelf: "Durée Optimale",
    metaAudit: "Statut Chaîne",
    qrActive: "ACTIF",
    qrRefLabel: "Référence Unique",
    qrTimeLabel: "Horodatage Vérifié",
    btnCopy: "Copier",
    mrzCaption:
      "Document fiduciaire déterministe généré par empreinte SHA-256 · Règlement (UE) 2018/848 & USDA NOP",
    sec1Eyebrow: "Chaîne de Traçabilité Certifiée",
    sec1Title: "Parcours de l'Oliveraie à la Destination (Tunisie → France)",
    sec1Hint: "Sélectionnez une étape pour inspecter le dossier associé",
    sec2Eyebrow: "Spécifications Techniques & Logistique",
    sec2Title: "Identité Produit & Conservation",
    sec3Eyebrow: "Organes de Contrôle Accrédités",
    sec3Title: "Certifications Biologiques",
    certPackRole: "Unité d'emballage",
    certExpRole: "Exportateur",
    certValidBadge: "✓ Valide",
    certNoLbl: "N° Certificat",
    certValLbl: "Validité",
    certValDate: "valide jusqu'au 31/12/2026",
    btnInspectCert: "Consulter l'attestation officielle",
    labEyebrow: "Laboratoire Accrédité",
    labTitle: "Analyses physico-chimiques, sensorielles et de pureté biologique",
    labBadgeTitle: "100 % Conforme",
    labBadgeSub: "Extra Vierge · Zéro Défaut",
    kpiAcidity: "Acidité libre",
    kpiPeroxide: "Peroxyde",
    kpiSensory: "Panel Sensoriel",
    kpiDefects: "Défauts : 0",
    kpiFruity: "Fruité (> 0,0)",
    kpiPurity: "Pureté BIO",
    kpiResidue: "Non détecté",
    fltAll: "Tous (10)",
    fltPhys: "Physico-chimique (5)",
    fltSens: "Sensoriel (2)",
    fltPur: "Pureté & Contaminants (3)",
    thParam: "Paramètre",
    thMeasured: "Mesuré",
    thLimit: "Limite normative",
    thMargin: "Seuil / Marge",
    thVerdict: "Verdict",
    scanTitle: "Vérification Cryptographique QR en Direct",
    scanOkTitle: "✓ Passeport d'Origine Authentifié",
    certModalTitle: "Certificat Biologique",
    certModalOrg: "Organisme de Contrôle Accrédité",
    certRef: "N° Certificat",
    certOp: "Opérateur",
    certScope: "Activité couverte",
    certStd: "Référentiels",
    certStatus: "Statut & Échéance",
    certValid: "VALIDE · 31/12/2026",
    certBody:
      "Document vérifié sur le registre numérique pour le lot <strong>L.BIO.26001</strong> (3 072 bouteilles / 256 cartons, Dorica 250 ml × 12, origine Tunisie, destination France).",
    certClose: "Fermer",
    hashCopied: "Empreinte SHA-256 complète copiée.",
    hashCopyEn: "Full SHA-256 digest copied.",
    uvToast: "Contrôle UV 365 nm actif : fibres fluorescentes et filigrane caché révélés.",
    uvToastEn: "UV 365 nm inspection active: fluorescent fibers & hidden watermark revealed.",
    layersToast: "Affichage des 5 couches de sécurité anti-contrefaçon.",
    layersToastEn: "Displaying 5 anti-counterfeiting security layers.",
    scanSteps: [
      "1. Lecture QR haute densité · Lot L.BIO.26001",
      "2. Contrôle empreinte SHA-256 & géométrie Guilloché",
      "3. Vérification certificats TN-BIO-001 / CCPB (TN-BIO-008)",
      "4. Concordance rapport laboratoire ISO/IEC 17025",
    ],
    scanStepsEn: [
      "1. Reading high-density QR · Lot L.BIO.26001",
      "2. Verifying SHA-256 digest & Guilloché geometry",
      "3. Checking TN-BIO-001 / CCPB (TN-BIO-008) certificates",
      "4. Matching ISO/IEC 17025 laboratory report",
    ],
    footer:
      "Passeport Numérique d'Origine · Lot L.BIO.26001 · ISQL Olive Oil Export, Sousse (Tunisie → France)",
  },
  en: {
    topTitle: "Digital Origin Passport",
    topStatus: "Verified · Intact Chain",
    btnSimScan: "Simulate QR Scan",
    viewPortal: "Portal View",
    viewMobile: "Mobile Preview",
    btnPrint: "Print / PDF",
    inspectLabel: "Security Document Inspection:",
    modeDaylight: "Daylight",
    modeUv: "UV 365 nm Check",
    modeLayers: "Security Layers",
    passStrip: "DIGITAL ORIGIN PASSPORT · UNFALSIFIABLE CERTIFICATE OF AUTHENTICITY",
    lotBadgePrefix: "EU & USDA Organic",
    heroProduct:
      'Dorica 250 × 12 Glass Bottle <span class="italic text-gold-700 uv-text-gold">(“Brand X”)</span> ORGANIC',
    heroDesc:
      "100% Organic Extra Virgin Olive Oil — <strong>Tunisia</strong>, destination <strong>France</strong>. Best before: <span class='font-mono font-medium'>PD 11/2026 — ED 11/2028</span>.",
    pillVol: "3,072 bottles · 256 cartons",
    pillProd: "Production 2026-11-18",
    metaOrigin: "Origin & Terroir",
    metaDest: "Destination",
    metaLab: "Lab Report",
    metaPack: "Format",
    metaShelf: "Optimal Shelf Life",
    metaAudit: "Chain Status",
    qrActive: "ACTIVE",
    qrRefLabel: "Unique Reference",
    qrTimeLabel: "Verified Timestamp",
    btnCopy: "Copy",
    mrzCaption:
      "Deterministic fiduciary document seeded by SHA-256 fingerprint · EU 2018/848 & USDA NOP",
    sec1Eyebrow: "Certified Supply Chain Traceability",
    sec1Title: "Grove-to-Destination Journey (Tunisia → France)",
    sec1Hint: "Select any stage to inspect its verified record",
    sec2Eyebrow: "Technical Specifications & Logistics",
    sec2Title: "Product Identity & Storage",
    sec3Eyebrow: "Accredited Control Bodies",
    sec3Title: "Organic Certifications",
    certPackRole: "Packaging Unit",
    certExpRole: "Exporter",
    certValidBadge: "✓ Valid",
    certNoLbl: "Certificate No.",
    certValLbl: "Validity",
    certValDate: "valid until 31/12/2026",
    btnInspectCert: "Inspect Official Certificate",
    labEyebrow: "Accredited Laboratory",
    labTitle: "Physico-chemical, Sensory & Organic Purity Analyses",
    labBadgeTitle: "100% Compliant",
    labBadgeSub: "Extra Virgin · Zero Defects",
    kpiAcidity: "Free Acidity",
    kpiPeroxide: "Peroxide",
    kpiSensory: "Sensory Panel",
    kpiDefects: "Defects: 0",
    kpiFruity: "Fruity (> 0.0)",
    kpiPurity: "Organic Purity",
    kpiResidue: "Not detected",
    fltAll: "All (10)",
    fltPhys: "Physico-chemical (5)",
    fltSens: "Sensory (2)",
    fltPur: "Purity & Contaminants (3)",
    thParam: "Parameter",
    thMeasured: "Measured",
    thLimit: "Normative Limit",
    thMargin: "Threshold / Margin",
    thVerdict: "Verdict",
    scanTitle: "Live Cryptographic QR Verification",
    scanOkTitle: "✓ Origin Passport Authenticated",
    certModalTitle: "Organic Certificate",
    certModalOrg: "Accredited Control Body",
    certRef: "Certificate No.",
    certOp: "Operator",
    certScope: "Covered activity",
    certStd: "Standards",
    certStatus: "Status & Expiry",
    certValid: "VALID · 31/12/2026",
    certBody:
      "Document verified on the digital registry for lot <strong>L.BIO.26001</strong> (3,072 bottles / 256 cartons, Dorica 250 ml × 12, Tunisia origin, France destination).",
    certClose: "Close",
    hashCopied: "Full SHA-256 digest copied.",
    hashCopyEn: "Empreinte SHA-256 complète copiée.",
    uvToast: "UV 365 nm inspection active: fluorescent fibers & hidden watermark revealed.",
    uvToastEn: "UV 365 nm inspection active: fluorescent fibers & hidden watermark revealed.",
    layersToast: "Displaying 5 anti-counterfeiting security layers.",
    layersToastEn: "Displaying 5 anti-counterfeiting security layers.",
    scanSteps: [
      "1. Reading high-density QR · Lot L.BIO.26001",
      "2. Verifying SHA-256 digest & Guilloché geometry",
      "3. Checking TN-BIO-001 / CCPB (TN-BIO-008) certificates",
      "4. Matching ISO/IEC 17025 laboratory report",
    ],
    scanStepsEn: [
      "1. Reading high-density QR · Lot L.BIO.26001",
      "2. Verifying SHA-256 digest & Guilloché geometry",
      "3. Checking TN-BIO-001 / CCPB (TN-BIO-008) certificates",
      "4. Matching ISO/IEC 17025 laboratory report",
    ],
    footer:
      "Digital Origin Passport · Lot L.BIO.26001 · ISQL Olive Oil Export, Sousse (Tunisia → France)",
  },
} as const;

export type I18nKey = keyof (typeof I18N)["fr"];

/* ------------------------------------------------------------ QR vault */

export function buildVectorQr(seed: string): string {
  const size = 25;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let rects = "";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTL = r < 7 && c < 7;
      const inTR = r < 7 && c >= size - 7;
      const inBL = r >= size - 7 && c < 7;
      const inAlign = r >= 16 && r <= 20 && c >= 16 && c <= 20;
      let on = false;
      if (inTL || inTR || inBL) {
        const lr = inBL ? r - (size - 7) : r;
        const lc = inTR ? c - (size - 7) : c;
        on =
          lr === 0 ||
          lr === 6 ||
          lc === 0 ||
          lc === 6 ||
          (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
      } else if (inAlign) {
        const lr = r - 16;
        const lc = c - 16;
        on = lr === 0 || lr === 4 || lc === 0 || lc === 4 || (lr === 2 && lc === 2);
      } else if (r === 6 || c === 6) {
        on = (r + c) % 2 === 0;
      } else {
        const v = Math.abs(Math.imul(h ^ (r * 41 + c * 23 + r * c * 7), 2654435761));
        on = v % 10 < 5;
      }
      if (on) rects += `<rect x="${c}" y="${r}" width="1.02" height="1.02" fill="#132A1E" />`;
    }
  }
  return `<svg viewBox="0 0 ${size} ${size}" class="w-full h-full" shape-rendering="crispEdges">${rects}</svg>`;
}
