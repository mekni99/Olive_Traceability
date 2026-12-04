import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { listRows } from "@/lib/db";
import {
  I18N,
  LOT_CODE,
  PASSPORT_CANONICAL,
  PASSPORT_URL,
  buildVectorQr,
  computePassportSha256,
  type CertKey,
  type PassportLang,
  type SecurityMode,
} from "@/lib/passport";
import { PassportCard } from "@/components/passport/PassportCard";
import {
  CertificationsSection,
  IdentitySection,
  LabSection,
  TimelineSection,
} from "@/components/passport/Sections";
import { CertModal, PassportToast, ScanModal } from "@/components/passport/Overlays";

export const Route = createFileRoute("/trace/$lot")({
  loader: async ({ params }) => {
    const [packaging, certs, labs] = await Promise.all([
      listRows("bottling_packaging"),
      listRows("company_certificates"),
      listRows("lab_analyses"),
    ]);
    const pack = packaging.find((r) => String(r.finished_lot) === params.lot);
    if (!pack) throw notFound();
    const lab = labs.find((r) => String(r.linked_lot) === params.lot);
    return { pack, certs, lab };
  },
  head: () => ({
    meta: [
      { title: "Passeport Numérique d'Origine — Lot L.BIO.26001" },
      {
        name: "description",
        content:
          "Passeport numérique d'origine — certificat d'authenticité infalsifiable, lot L.BIO.26001.",
      },
    ],
  }),
  component: TracePage,
});

function TracePage() {
  Route.useLoaderData(); // keep notFound + data contract
  const [lang, setLang] = useState<PassportLang>("fr");
  const [mode, setMode] = useState<SecurityMode>("daylight");
  const [mobile, setMobile] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [cert, setCert] = useState<CertKey | null>(null);
  const [sha, setSha] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const t = I18N[lang];
  const qrSeed = `${PASSPORT_URL}|${sha.slice(0, 12)}`;
  const qrSvg = buildVectorQr(sha ? qrSeed : `${PASSPORT_URL}|init`);

  useEffect(() => {
    let alive = true;
    computePassportSha256(PASSPORT_CANONICAL).then((h) => {
      if (alive) setSha(h);
    });
    return () => {
      alive = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const copyHash = async () => {
    try {
      await navigator.clipboard.writeText(sha);
      showToast(lang === "fr" ? t.hashCopied : t.hashCopyEn);
    } catch {
      showToast(t.hashCopied);
    }
  };

  const setSecMode = (m: SecurityMode) => {
    setMode(m);
    if (m === "uv") showToast(lang === "fr" ? t.uvToast : t.uvToastEn);
    if (m === "layers") showToast(lang === "fr" ? t.layersToast : t.layersToastEn);
  };

  const modeBtn = (m: SecurityMode, activeCls: string, idleCls: string) =>
    mode === m ? activeCls : idleCls;

  return (
    <div
      className={`passport-page min-h-screen ${mobile ? "mobile-preview" : ""}`}
      style={{ background: mobile ? undefined : "#FAF8F3" }}
    >
      {/* ============ top control bar ============ */}
      <header className="no-print sticky top-0 z-40 bg-olive-900 text-white border-b border-gold-500/30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-olive-800 border border-gold-500/50 flex items-center justify-center shrink-0">
              <svg
                className="w-5 h-5 text-gold-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3C7.8 5.2 5.5 9.4 5.5 13.8 5.5 17.8 8.4 21 12 21s6.5-3.2 6.5-7.2C18.5 9.4 16.2 5.2 12 3z"
                />
                <path strokeLinecap="round" d="M12 5.5V20M12 11.5l-3-2M12 15.2l3-2" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-semibold tracking-tight truncate">
                  {t.topTitle}
                </span>
                <span className="hidden sm:inline text-gold-500/60">·</span>
                <span className="hidden sm:inline font-mono text-xs text-gold-400 font-medium">
                  {LOT_CODE}
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 status-dot-pulse" />
                <span className="text-[11px] font-mono text-emerald-300 tracking-wide">
                  {t.topStatus}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setScanOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gold-500 hover:bg-gold-400 text-olive-950 font-semibold text-xs transition cursor-pointer"
            >
              <svg
                className="w-4 h-4 shrink-0"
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
              <span className="hidden sm:inline">{t.btnSimScan}</span>
            </button>

            <div className="hidden md:flex items-center bg-olive-950/70 border border-white/10 rounded-lg p-0.5 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => setMobile(false)}
                className={`px-2.5 py-1.5 rounded-md transition cursor-pointer flex items-center gap-1.5 ${
                  !mobile ? "bg-white/15 text-white" : "text-slate-300 hover:text-white"
                }`}
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <rect x="2" y="4" width="20" height="14" rx="2" />
                  <path d="M8 20h8M12 18v2" />
                </svg>
                <span>{t.viewPortal}</span>
              </button>
              <button
                type="button"
                onClick={() => setMobile(true)}
                className={`px-2.5 py-1.5 rounded-md transition cursor-pointer flex items-center gap-1.5 ${
                  mobile ? "bg-white/15 text-white" : "text-slate-300 hover:text-white"
                }`}
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  viewBox="0 0 24 24"
                >
                  <rect x="7" y="2" width="10" height="20" rx="2" />
                  <path d="M11 18h2" />
                </svg>
                <span>{t.viewMobile}</span>
              </button>
            </div>

            <div className="flex items-center bg-olive-950/70 border border-white/10 rounded-lg p-0.5 text-[11px] font-semibold">
              {(["fr", "en"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={`px-2 py-1.5 rounded-md transition cursor-pointer uppercase ${
                    lang === l ? "bg-gold-500/25 text-gold-200" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-olive-800 hover:bg-olive-700 border border-white/10 text-xs font-medium text-white transition cursor-pointer"
              title="Imprimer / PDF"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                />
              </svg>
              <span className="hidden lg:inline">{t.btnPrint}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ============ viewport shell ============ */}
      <div id="viewport-shell" className={`w-full ${mobile ? "mobile-frame" : ""}`}>
        {mobile && (
          <div className="no-print bg-olive-950 text-white px-5 pt-2.5 pb-2 flex items-center justify-between text-[11px] font-mono shrink-0 relative">
            <span>10:02</span>
            <div className="w-24 h-4 bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-2" />
            <div className="flex items-center gap-1.5">
              <span>5G</span>
              <span className="inline-block w-4 h-2 border border-white/60 rounded-[2px] p-[1px]">
                <span className="block w-full h-full bg-emerald-400" />
              </span>
            </div>
          </div>
        )}

        <div className={mobile ? "mobile-scroll" : ""}>
          <main
            className={`max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-9 space-y-8 sm:space-y-10 ${mobile ? "" : ""}`}
          >
            {/* inspection bar */}
            <section className="avoid-break space-y-3">
              <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-olive-900/10 rounded-xl px-4 py-2.5 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-medium text-olive-900">
                  <svg
                    className="w-4 h-4 text-gold-600 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                    />
                  </svg>
                  <span>{t.inspectLabel}</span>
                </div>
                <div className="inline-flex flex-wrap items-center gap-1 bg-ivory border border-olive-900/10 rounded-lg p-1 text-xs">
                  {(
                    [
                      [
                        "daylight",
                        t.modeDaylight,
                        "M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41",
                        "M12 2a10 10 0 100 20 10 10 0 000-20zm0 4a6 6 0 110 12 6 6 0 010-12z",
                      ],
                      ["uv", t.modeUv, "M13 10V3L4 14h7v7l9-11h-7z", ""],
                      [
                        "layers",
                        t.modeLayers,
                        "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5",
                        "",
                      ],
                    ] as const
                  ).map(([m, label, path, circle]) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSecMode(m)}
                      className={`px-3 py-1.5 rounded-md transition cursor-pointer flex items-center gap-1.5 ${modeBtn(
                        m,
                        "font-semibold bg-olive-900 text-white",
                        "font-medium text-olive-900 hover:bg-olive-100/70",
                      )}`}
                    >
                      <svg
                        className={`w-3.5 h-3.5 ${m === "uv" ? "text-sky-600" : m === "layers" ? "text-verified" : ""}`}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d={path} />
                        {circle && <circle cx="12" cy="12" r="4" />}
                      </svg>
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <PassportCard
                sha256={sha}
                mode={mode}
                qrSvg={qrSvg}
                lang={lang}
                onScan={() => setScanOpen(true)}
                onCopyHash={copyHash}
              />
            </section>

            <TimelineSection lang={lang} />
            <IdentitySection lang={lang} />
            <CertificationsSection lang={lang} onOpenCert={setCert} />
            <LabSection lang={lang} />

            <footer className="text-center text-xs text-slate-500 pb-6">
              {t.footer.split("L.BIO.26001").map((part, i) => (
                <span key={i}>
                  {part}
                  {i === 0 && (
                    <span className="font-mono font-medium text-olive-900">{LOT_CODE}</span>
                  )}
                </span>
              ))}
            </footer>
          </main>
        </div>
      </div>

      <ScanModal open={scanOpen} lang={lang} onClose={() => setScanOpen(false)} />
      <CertModal cert={cert} lang={lang} onClose={() => setCert(null)} />
      <PassportToast msg={toast} />
    </div>
  );
}
