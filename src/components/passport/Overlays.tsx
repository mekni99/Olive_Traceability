import { useEffect, useRef, useState } from "react";
import { CERTS, I18N, buildVectorQr, type CertKey, type PassportLang } from "@/lib/passport";

/* Scan modal — 4-step live QR verification animation */
export function ScanModal({
  open,
  lang,
  onClose,
}: {
  open: boolean;
  lang: PassportLang;
  onClose: () => void;
}) {
  const t = I18N[lang];
  const [stepIdx, setStepIdx] = useState(-1);
  const [done, setDone] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    if (!open) return;
    setStepIdx(-1);
    setDone(false);
    const steps = lang === "fr" ? t.scanSteps : t.scanStepsEn;
    timers.current = steps.map((_, i) =>
      setTimeout(
        () => {
          setStepIdx(i);
          if (i === steps.length - 1) {
            timers.current.push(setTimeout(() => setDone(true), 220));
          }
        },
        420 * (i + 1),
      ),
    );
    return () => timers.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lang]);

  if (!open) return null;
  const steps = lang === "fr" ? t.scanSteps : t.scanStepsEn;
  const qrSvg = buildVectorQr(`https://verify.isql-olive.tn/passport/L.BIO.26001|scan`);

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-olive-950/80 backdrop-blur-xs flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-gold-500/45 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-olive-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 status-dot-pulse" />
            <h3 className="text-sm font-semibold">{t.scanTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-300 hover:text-white text-xl leading-none cursor-pointer"
          >
            &times;
          </button>
        </div>
        <div className="p-6 space-y-5">
          <div className="relative w-40 h-40 mx-auto bg-white rounded-xl p-3 border border-olive-900/15 flex items-center justify-center overflow-hidden">
            <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: qrSvg }} />
            <span className="absolute top-1.5 left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-gold-500" />
            <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-gold-500" />
            <span className="absolute bottom-1.5 left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-gold-500" />
            <span className="absolute bottom-1.5 right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-gold-500" />
            {!done && (
              <div className="modal-laser absolute left-2 right-2 h-0.5 bg-emerald-500 shadow-[0_0_10px_2px_rgba(16,185,129,0.75)]" />
            )}
          </div>
          <div className="space-y-2 text-xs">
            {steps.map((txt, i) => {
              const state = i <= stepIdx ? "done" : "pending";
              return (
                <div
                  key={txt}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-lg border transition-colors ${
                    state === "done"
                      ? "bg-olive-50 border-verified/30 text-olive-900 font-medium"
                      : "bg-ivory border-slate-200 text-slate-400"
                  }`}
                >
                  <span>{txt}</span>
                  <span className="font-mono text-[11px]">
                    {state === "done" ? (
                      <span className="text-verified font-semibold">✓ OK</span>
                    ) : (
                      "•••"
                    )}
                  </span>
                </div>
              );
            })}
          </div>
          {done && (
            <div className="rounded-xl bg-verified text-white p-3.5 text-center space-y-0.5">
              <div className="font-semibold text-sm">{t.scanOkTitle}</div>
              <div className="font-mono text-[11px] text-emerald-100">
                Lot L.BIO.26001 · SHA-256 & ISO/IEC 17025 Validés
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* Certificate preview modal */
export function CertModal({
  cert,
  lang,
  onClose,
}: {
  cert: CertKey | null;
  lang: PassportLang;
  onClose: () => void;
}) {
  const t = I18N[lang];
  if (!cert) return null;
  const c = CERTS[cert];
  return (
    <div
      className="no-print fixed inset-0 z-50 bg-olive-950/75 backdrop-blur-xs flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-ivory border border-gold-500/50 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="bg-olive-900 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-widest text-gold-400">
              {t.certModalOrg}
            </span>
            <h3 className="text-base font-semibold mt-0.5">
              {lang === "fr" ? c.titleFr : c.titleEn}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-300 hover:text-white text-xl leading-none cursor-pointer"
          >
            &times;
          </button>
        </div>
        <div className="p-6 space-y-4 text-xs text-ink">
          <div className="bg-white border border-olive-900/10 rounded-xl p-4 space-y-2.5">
            {[
              [t.certRef, c.ref],
              [t.certOp, lang === "fr" ? c.opFr : c.opEn],
              [t.certScope, lang === "fr" ? c.scopeFr : c.scopeEn],
              [t.certStd, c.std],
              [t.certStatus, t.certValid],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <span className="text-slate-500">{k}</span>
                <span className="font-mono font-semibold text-olive-900 text-right">{v}</span>
              </div>
            ))}
          </div>
          <p
            className="text-[11.5px] text-slate-600 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: t.certBody }}
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-lg bg-olive-900 hover:bg-olive-800 text-white font-semibold text-xs cursor-pointer"
            >
              {t.certClose}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Toast notification */
export function PassportToast({ msg }: { msg: string | null }) {
  if (!msg) return null;
  return (
    <div className="no-print fixed bottom-5 right-5 z-50 bg-olive-900 text-white border border-gold-500/45 px-4 py-3 rounded-xl shadow-xl text-xs font-medium flex items-center gap-2.5">
      <span className="w-2 h-2 rounded-full bg-emerald-400" />
      <span>{msg}</span>
    </div>
  );
}
