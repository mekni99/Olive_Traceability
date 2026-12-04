import * as React from "react";
import { I18N, LOT_CODE, type PassportLang, type SecurityMode } from "@/lib/passport";
import { SecurityCanvas } from "@/components/passport/SecurityCanvas";
import { SvgSecurityLayers } from "@/components/passport/SvgSecurityLayers";

/* Diplomatic passport card — flat, zero 3D tilt.
   Layers: canvas substrate → metallic thread → SVG micro-print/UV → content. */

const THREAD_TEXT = "TN•BIO•001";

function Callout({ n, label, className }: { n: number; label: string; className: string }) {
  return (
    <div
      className={`hidden items-center gap-1.5 absolute bg-olive-900/95 text-white border border-gold-400/70 rounded-md px-2.5 py-1 text-[10px] font-mono shadow-md ${className}`}
    >
      <span className="w-4 h-4 rounded-full bg-gold-500 text-olive-950 font-bold inline-flex items-center justify-center text-[9px]">
        {n}
      </span>
      <span>{label}</span>
    </div>
  );
}

export function PassportCard({
  sha256,
  mode,
  qrSvg,
  lang,
  onScan,
  onCopyHash,
}: {
  sha256: string;
  mode: SecurityMode;
  qrSvg: string;
  lang: PassportLang;
  onScan: () => void;
  onCopyHash: () => void;
}) {
  const t = I18N[lang];

  return (
    <article
      className={`passport-card rounded-2xl overflow-hidden ${mode === "uv" ? "mode-uv" : ""} ${
        mode === "layers" ? "mode-layers" : ""
      }`}
    >
      <SecurityCanvas sha256={sha256} mode={mode} />

      {/* Layer D — fenestrated metallic security thread */}
      <div className="security-thread" aria-hidden="true">
        <div className="security-thread-line" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={`thread-window ${i >= 4 ? "mp-hide" : ""}`}>
            <span>{THREAD_TEXT}</span>
          </div>
        ))}
      </div>

      <SvgSecurityLayers sha256={sha256} />

      {/* Architectural callouts — only in "layers" mode */}
      <div className="callout-overlay absolute inset-0 z-30 p-3 sm:p-4" aria-hidden="true">
        <Callout
          n={1}
          label={`Fil Fenêtré Métallique · ${THREAD_TEXT}`}
          className="top-20 left-11 hidden sm:flex"
        />
        <Callout
          n={2}
          label="Micro-impression Diplomatique Périmétrique"
          className="top-3.5 left-1/2 -translate-x-1/2 hidden md:flex"
        />
        <Callout
          n={3}
          label="Topographie Bir Ali, Sfax (34.74°N, 10.10°E)"
          className="bottom-32 left-16 hidden lg:flex"
        />
        <Callout
          n={4}
          label="Guilloché & Rosaces Irisées SHA-256"
          className="top-28 right-[36%] hidden lg:flex"
        />
        <Callout
          n={5}
          label="Empreinte Cryptographique SHA-256 & MRZ ICAO"
          className="bottom-20 right-10 hidden sm:flex"
        />
      </div>

      {/* Foreground content */}
      <div className="relative z-20 pl-12 pr-5 py-6 sm:pl-14 sm:pr-9 sm:py-8 mp-pad space-y-6">
        {/* Official passport header strip */}
        <div className="pb-4 border-b border-gold-500/40 uv-divider flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.18em] text-gold-700 uv-text-gold">
                {t.passStrip}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {/* Euroleaf */}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-olive-900 text-white text-[11px] font-medium">
                <svg className="w-5 h-3.5 rounded-[1px] shrink-0" viewBox="0 0 36 24" fill="none">
                  <rect width="36" height="24" rx="1.5" fill="#4D9A2A" />
                  <path
                    d="M7.5 15.2C11.2 9.8 18.4 6.8 27.5 9.1 23.2 15.2 16.5 18.2 7.5 15.2Z"
                    stroke="#FFFFFF"
                    strokeWidth="1.35"
                    strokeDasharray="1.8 1.6"
                  />
                </svg>
                Biologique UE · Euroleaf
              </span>
              {/* USDA Organic */}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-olive-900/15 text-olive-900 text-[11px] font-semibold">
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
                  <circle
                    cx="12"
                    cy="12"
                    r="10.5"
                    fill="#FFFFFF"
                    stroke="#157347"
                    strokeWidth="1.8"
                  />
                  <path d="M2.5 12.8h19a9.5 9.5 0 01-19 0z" fill="#157347" />
                  <path d="M7 10.5h10" stroke="#8A5A2B" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
                USDA Organic
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-gold-100/90 border border-gold-500/40 font-mono text-[10.5px] font-semibold text-olive-900">
                TN-BIO-001 / CCPB (TN-BIO-008)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right hidden sm:block">
              <div className="font-mono text-[10px] uppercase tracking-wider text-olive-700/80 uv-text-secondary">
                Bir Ali · Sfax, Tunisie
              </div>
              <div className="font-mono text-[11px] font-semibold text-olive-900 uv-text-primary">
                34.74°N · 10.10°E
              </div>
            </div>
            {/* Embossed gold seal */}
            <div
              className="embossed-gold-seal w-16 h-16 rounded-full flex items-center justify-center p-1 shrink-0 select-none"
              title="Sceau Officiel Gaufré Or — Authentifié"
            >
              <svg viewBox="0 0 100 100" className="w-full h-full">
                <defs>
                  <path id="sealArcTop" d="M 50,50 m -36,0 a 36,36 0 1,1 72,0" />
                  <path id="sealArcBot" d="M 50,50 m 36,0 a 36,36 0 1,1 -72,0" />
                </defs>
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="#132A1E"
                  strokeWidth="1.3"
                  strokeDasharray="2.2 1.8"
                />
                <circle cx="50" cy="50" r="27" fill="#132A1E" stroke="#F4E6C1" strokeWidth="1" />
                <text
                  fill="#132A1E"
                  fontSize="7.4"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                  letterSpacing="0.9"
                >
                  <textPath href="#sealArcTop" startOffset="50%" textAnchor="middle">
                    CERTIFIÉ ORIGINE
                  </textPath>
                </text>
                <text
                  fill="#132A1E"
                  fontSize="7.2"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                  letterSpacing="0.8"
                >
                  <textPath href="#sealArcBot" startOffset="50%" textAnchor="middle">
                    UE 2018/848 • BIO
                  </textPath>
                </text>
                <path
                  d="M50 34c-5.5 3-8.5 8.5-8.5 14.2 0 4.8 3.8 8.8 8.5 8.8s8.5-4 8.5-8.8c0-5.7-3-11.2-8.5-14.2z"
                  fill="none"
                  stroke="#F4E6C1"
                  strokeWidth="1.5"
                />
                <path d="M50 36v19" stroke="#C9A860" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        {/* Layers legend — visible only in layers mode */}
        {mode === "layers" && (
          <div className="rounded-xl bg-olive-900 text-white px-4 py-3 border border-gold-500/50 text-xs">
            <div className="font-mono text-[10px] uppercase tracking-widest text-gold-400 mb-2">
              Architecture Anti-Contrefaçon Active (5 Couches Vérifiables)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-[11px]">
              {[
                "Fil Fenêtré TN•BIO•001",
                "Micro-impression Bordure",
                "Topographie Bir Ali, Sfax",
                "Guilloché Irisé SHA-256",
                "Empreinte & MRZ ICAO",
              ].map((lbl, i) => (
                <div key={lbl} className="flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-gold-500 text-olive-950 font-mono font-bold text-[9px] inline-flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span>{lbl}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Main body — 2 columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mp-stack">
          {/* LEFT — identity & dossier */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-olive-900 text-gold-200 font-mono text-xs font-medium tracking-wider">
                <span>{t.lotBadgePrefix}</span>
                <span className="text-gold-500">|</span>
                <span className="text-white font-semibold">Lot {LOT_CODE}</span>
              </div>
              <h1
                className="font-serif text-3xl sm:text-[38px] font-bold tracking-tight leading-[1.1] text-olive-900 uv-text-primary"
                dangerouslySetInnerHTML={{ __html: t.heroProduct }}
              />
              <p
                className="text-sm text-ink/90 uv-text-primary leading-relaxed max-w-2xl"
                dangerouslySetInnerHTML={{ __html: t.heroDesc }}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { dot: "bg-olive-900", text: t.pillVol },
                { dot: "bg-gold-500", text: t.pillProd },
                { dot: "bg-verified", text: "Euroleaf + TN-BIO-001 / CCPB (TN-BIO-008)" },
              ].map((p) => (
                <div
                  key={p.text}
                  className="uv-surface inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/85 border border-gold-500/35 text-xs"
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${p.dot}`} />
                  <span className="font-mono font-semibold text-olive-900 uv-text-primary">
                    {p.text}
                  </span>
                </div>
              ))}
            </div>

            {/* Structured dossier grid */}
            <div className="uv-surface rounded-xl bg-white/80 border border-gold-500/30 overflow-hidden">
              <div className="grid grid-cols-2 sm:grid-cols-3 divide-x divide-y divide-gold-500/20 text-xs mp-cols-2">
                {[
                  [t.metaOrigin, "Tunisie · Sfax, Bir Ali", "Chemlali · 2026/2027"],
                  [t.metaDest, "France (UE)", "Label vert FR-BIO"],
                  [t.metaLab, "RA-EXT-BIO-26001", "ISO/IEC 17025 · 10/10", true],
                  [t.metaPack, "Dorica 250 ml × 12", "Capsule alu 31,5 × 24 mm"],
                  [t.metaShelf, "PD 11/2026 → ED 11/2028", "24 mois garantis"],
                  [t.metaAudit, "100 % Conforme", "Acidité 0,28 % · 0 défaut", true],
                ].map(([label, v1, v2, verified]) => (
                  <div key={label as string} className="p-3">
                    <div className="font-mono text-[9.5px] uppercase tracking-wider text-olive-700/75 uv-text-secondary">
                      {label}
                    </div>
                    <div
                      className={`font-semibold mt-0.5 ${verified ? "text-verified uv-text-gold" : "text-olive-900 uv-text-primary"}`}
                    >
                      {v1}
                    </div>
                    <div
                      className={`text-[11px] ${verified ? "text-verified uv-text-gold font-medium" : "text-slate-600 uv-text-secondary"}`}
                    >
                      {v2}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT — QR vault */}
          <div className="lg:col-span-5">
            <div className="uv-surface rounded-xl bg-white/90 border border-gold-500/45 p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-gold-500/25 uv-divider pb-2.5">
                <span className="font-mono text-[10.5px] font-semibold uppercase tracking-widest text-olive-900 uv-text-primary">
                  QR VAULT · AUTHENTIFICATION
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold text-verified uv-text-gold">
                  <span className="w-1.5 h-1.5 rounded-full bg-verified" />
                  <span>{t.qrActive}</span>
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                <button
                  type="button"
                  onClick={onScan}
                  className="relative w-40 h-40 shrink-0 bg-white rounded-lg p-3.5 border-2 border-olive-900/15 hover:border-verified transition-colors duration-200 flex items-center justify-center cursor-pointer"
                  title="Cliquer pour lancer la vérification en direct"
                >
                  <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: qrSvg }} />
                  <span className="pointer-events-none absolute top-1.5 left-1.5 w-3 h-3 border-t-2 border-l-2 border-gold-500" />
                  <span className="pointer-events-none absolute top-1.5 right-1.5 w-3 h-3 border-t-2 border-r-2 border-gold-500" />
                  <span className="pointer-events-none absolute bottom-1.5 left-1.5 w-3 h-3 border-b-2 border-l-2 border-gold-500" />
                  <span className="pointer-events-none absolute bottom-1.5 right-1.5 w-3 h-3 border-b-2 border-r-2 border-gold-500" />
                </button>

                <div className="flex-1 w-full space-y-2.5 text-center sm:text-left">
                  <div>
                    <div className="font-mono text-[9.5px] uppercase tracking-wider text-slate-500 uv-text-secondary">
                      {t.qrRefLabel}
                    </div>
                    <div className="font-mono text-xs font-semibold text-olive-900 uv-text-primary mt-0.5">
                      DPP-TN-2026-26001
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[9.5px] uppercase tracking-wider text-slate-500 uv-text-secondary">
                      {t.qrTimeLabel}
                    </div>
                    <LiveClock lang={lang} />
                  </div>
                  <button
                    type="button"
                    onClick={onScan}
                    className="no-print w-full py-2 px-3 rounded-lg bg-olive-900 hover:bg-olive-800 text-gold-200 font-semibold text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4 7V5a1 1 0 011-1h2M4 17v2a1 1 0 001 1h2m10-16h2a1 1 0 011 1v2m-3 14h2a1 1 0 001-1v-2M7 12h10"
                      />
                    </svg>
                    <span>{t.btnSimScan}</span>
                  </button>
                </div>
              </div>

              {/* SHA-256 */}
              <div className="pt-3 border-t border-gold-500/25 uv-divider space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[9.5px] font-semibold uppercase tracking-wider text-olive-800 uv-text-secondary">
                    Empreinte Cryptographique SHA-256
                  </span>
                  <button
                    type="button"
                    onClick={onCopyHash}
                    className="no-print inline-flex items-center gap-1 px-2 py-0.5 rounded bg-olive-50 hover:bg-olive-100 border border-olive-900/15 font-mono text-[10px] font-semibold text-olive-900 transition cursor-pointer"
                  >
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      viewBox="0 0 24 24"
                    >
                      <rect x="9" y="9" width="13" height="13" rx="2" />
                      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                    </svg>
                    <span>{t.btnCopy}</span>
                  </button>
                </div>
                <div className="font-mono text-[10px] leading-relaxed break-all text-olive-900 uv-text-primary bg-ivory/90 uv-surface border border-olive-900/10 rounded-md px-2.5 py-1.5 select-all">
                  {sha256 || "Calcul SHA-256…"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* MRZ strip */}
        <div className="pt-1 space-y-1.5">
          <div className="uv-mrz rounded-lg bg-olive-950 border border-gold-500/40 px-4 py-2.5 font-mono text-[11px] sm:text-xs tracking-[0.15em] text-gold-200 overflow-x-auto whitespace-nowrap select-all mp-mrz">
            <div>P&lt;TUNL.BIO.26001&lt;&lt;MARQUEX&lt;DORICA250&lt;&lt;EVOO&lt;&lt;&lt;</div>
            <div>TN001202611188FRA2811003072B256C&lt;ISO17025&lt;08</div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-olive-800/80 uv-text-secondary px-0.5">
            <span>{t.mrzCaption}</span>
            <span className="font-semibold text-verified uv-text-gold">
              IOC/T.15/NC n° 3/Rev.22/2026
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

function LiveClock({ lang }: { lang: PassportLang }) {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="font-mono text-[11px] text-olive-800 uv-text-primary mt-0.5">
      {now.toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })}
    </div>
  );
}
