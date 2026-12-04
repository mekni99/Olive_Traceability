import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Code2,
  Copy,
  Download,
  Lock,
  LockOpen,
  Printer,
  RotateCcw,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  DEFAULT_WASH,
  SEALS_CHECK_OPTIONS,
  WASH_STATUS_OPTIONS,
  WT,
  buildWashPayload,
  composeWashValues,
  washStepsMeta,
  type WashState,
} from "@/lib/wash";
import { computeSha256 } from "@/lib/purge";
import { printNode } from "@/lib/print-doc";
import { WashA4 } from "@/components/backoffice/WashA4";
import { SignaturePad } from "@/components/backoffice/SignaturePad";

/* Full-screen Annexe B editor — same split-screen architecture as Annexe A. */

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs transition focus:border-[#166534] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#15803d]/25";
const monoInputCls = `${inputCls} font-mono`;

function SectionCard({
  n,
  title,
  badge,
  badgeTone = "bio",
  children,
}: {
  n: number;
  title: string;
  badge: string;
  badgeTone?: "bio" | "amber" | "red";
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const tones = {
    bio: "border-[#a7f3d0] bg-[#ecfdf5] text-[#166534]",
    amber: "border-amber-200 bg-amber-50 text-amber-800",
    red: "border-red-200 bg-red-50 text-red-700",
  };
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 transition hover:bg-slate-50/80"
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[#14532d] text-[11px] font-bold text-white">
            {n}
          </span>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800">{title}</h2>
        </div>
        <span
          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${tones[badgeTone]}`}
        >
          {badge}
        </span>
      </button>
      {open && <div className="space-y-3 border-t border-slate-100 px-4 pb-4 pt-3">{children}</div>}
    </section>
  );
}

function Lbl({ children }: { children: React.ReactNode }) {
  return <label className="mb-1 block text-[11px] font-semibold text-slate-600">{children}</label>;
}

export function WashEditor({
  initial,
  onSave,
  editing,
}: {
  initial: WashState;
  onSave: (values: Record<string, string | boolean>) => void;
  editing: boolean;
}) {
  const [state, setState] = useState<WashState>(initial);
  const [flash, setFlash] = useState<string | null>(null);
  const [sha, setSha] = useState("");
  const [zoom, setZoom] = useState<string>("fit");
  const [jsonOpen, setJsonOpen] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const sheetWrapRef = useRef<HTMLDivElement>(null);

  const t = WT[state.lang];
  const meta = washStepsMeta(state.lang);
  const set = useCallback(
    <K extends keyof WashState>(key: K, value: WashState[K], flashKey?: string) => {
      setState((s) => ({ ...s, [key]: value }));
      if (flashKey) setFlash(flashKey);
    },
    [],
  );

  useEffect(() => {
    let alive = true;
    computeSha256(JSON.stringify(buildWashPayload(state))).then((h) => {
      if (alive) setSha(h);
    });
    return () => {
      alive = false;
    };
  }, [state]);

  const applyZoom = useCallback(() => {
    const panel = previewRef.current;
    const wrap = sheetWrapRef.current;
    if (!panel || !wrap) return;
    const sheetW = 794;
    let scale = 1;
    if (zoom === "fit") {
      scale = Math.min(1, Math.max(0.4, (panel.clientWidth - 48) / sheetW));
    } else {
      scale = Number(zoom) || 1;
    }
    const sheet = wrap.querySelector<HTMLElement>(".a4-sheet");
    if (sheet) sheet.style.transform = `scale(${scale})`;
    wrap.style.height = `${Math.ceil(1123 * scale) + 20}px`;
  }, [zoom]);

  useEffect(() => {
    applyZoom();
    const onResize = () => applyZoom();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [applyZoom]);

  const verifiedCount = state.steps.filter((st) => st.checked).length;
  const sigCount = (state.stationSigData ? 1 : 0) + (state.verifierSigData ? 1 : 0);
  const compliant = verifiedCount === 5 && state.status.startsWith("Validated");

  const fullPayload = useMemo(
    () => ({ ...buildWashPayload(state), integrity: { algorithm: "SHA-256", sha256: sha } }),
    [state, sha],
  );

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(fullPayload, null, 2));
      toast.success("JSON payload copied to clipboard.");
    } catch {
      toast.error("Copy failed");
    }
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(fullPayload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${state.certNo || "annexe-b"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const dis = state.locked;

  return (
    <div className="flex h-full flex-col bg-slate-100">
      {/* ================= top action bar ================= */}
      <header className="z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 text-white shadow-sm sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#16a34a]/50 bg-[#166534] shadow-inner">
            <ShieldCheck className="h-4 w-4 text-[#a7f3d0]" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-xs font-bold tracking-tight sm:text-sm">
              {t.topbarTitle}
            </h1>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold ${
                  compliant
                    ? "border-[#15803d]/80 bg-[#14532d]/90 text-[#a7f3d0]"
                    : "border-amber-700 bg-amber-900/80 text-amber-200"
                }`}
              >
                {compliant ? t.compliant : t.incomplete}
              </span>
              {state.locked && (
                <span className="inline-flex items-center gap-1 rounded border border-amber-500/30 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                  🔒 Locked
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="hidden items-center gap-3 xl:flex">
          <div className="flex items-center rounded-lg border border-slate-700 bg-slate-800 p-0.5">
            {(["en", "fr"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => set("lang", l)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                  state.lang === l ? "bg-[#15803d] text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                {l.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="flex items-center rounded-lg border border-slate-700 bg-slate-800 p-0.5 font-mono text-[11px]">
            {["0.75", "0.9", "1", "fit"].map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setZoom(z)}
                className={`rounded-md px-2 py-1 transition ${
                  zoom === z
                    ? "bg-slate-700 font-semibold text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {z === "fit" ? "Fit" : `${Number(z) * 100}%`}
              </button>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setJsonOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            <Code2 className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden sm:inline">JSON / API</span>
          </button>
          <button
            type="button"
            onClick={() => {
              set("locked", !state.locked);
              toast.success(
                state.locked
                  ? "Record unlocked for editing."
                  : "Record finalized & digitally locked.",
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-slate-700"
          >
            {state.locked ? <LockOpen className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            <span className="hidden md:inline">{state.locked ? t.unlock : t.lock}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setState(structuredClone(DEFAULT_WASH));
              toast.success("Form reset to the default template.");
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">{t.reset}</span>
          </button>
          <button
            type="button"
            onClick={() => printNode("wash-print-area", "Annexe B — Tanker Wash Certificate")}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803d] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#16a34a] active:scale-[0.98]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{t.print}</span>
          </button>
        </div>
      </header>

      {/* ================= split workspace ================= */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside
          className={`w-full space-y-3.5 overflow-y-auto border-b border-slate-200 bg-slate-50 p-4 lg:h-full lg:min-h-0 lg:w-[42%] lg:min-w-[420px] lg:border-b-0 lg:border-r ${
            dis ? "pointer-events-none select-none opacity-70" : ""
          }`}
        >
          {state.locked && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-900">
              <Lock className="h-4 w-4 shrink-0 text-amber-600" />
              {t.lockedMsg}
            </div>
          )}

          {/* section 1 : identification */}
          <SectionCard n={1} title={t.sec1} badge={state.certNo ? t.ready : "…"}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Lbl>{t.certNo}</Lbl>
                <input
                  className={`${monoInputCls} font-semibold`}
                  value={state.certNo}
                  placeholder="LAV-CIT-2026-045"
                  onChange={(e) => set("certNo", e.target.value, "certNo")}
                />
              </div>
              <div>
                <Lbl>{t.approvalNo}</Lbl>
                <input
                  className={monoInputCls}
                  value={state.approvalNo}
                  placeholder="TN-LAV-014"
                  onChange={(e) => set("approvalNo", e.target.value, "station")}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <Lbl>{t.date}</Lbl>
                <input
                  type="date"
                  className={monoInputCls}
                  value={state.date}
                  onChange={(e) => set("date", e.target.value, "datetime")}
                />
              </div>
              <div>
                <Lbl>{t.start}</Lbl>
                <input
                  type="time"
                  className={monoInputCls}
                  value={state.startTime}
                  onChange={(e) => set("startTime", e.target.value, "datetime")}
                />
              </div>
              <div>
                <Lbl>{t.end}</Lbl>
                <input
                  type="time"
                  className={monoInputCls}
                  value={state.endTime}
                  onChange={(e) => set("endTime", e.target.value, "datetime")}
                />
              </div>
            </div>
            <div>
              <Lbl>{t.station}</Lbl>
              <input
                className={inputCls}
                value={state.station}
                placeholder="Station Agro-Clean Sfax"
                onChange={(e) => set("station", e.target.value, "station")}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Lbl>{t.carrier}</Lbl>
                <input
                  className={inputCls}
                  value={state.carrier}
                  placeholder="Trans-Olives Sud"
                  onChange={(e) => set("carrier", e.target.value, "carrier")}
                />
              </div>
              <div>
                <Lbl>{t.driver}</Lbl>
                <input
                  className={inputCls}
                  value={state.driver}
                  placeholder="RAMI"
                  onChange={(e) => set("driver", e.target.value, "carrier")}
                />
              </div>
              <div>
                <Lbl>{t.tractorPlate}</Lbl>
                <input
                  className={monoInputCls}
                  value={state.tractorPlate}
                  placeholder="100 TU 1001"
                  onChange={(e) => set("tractorPlate", e.target.value, "tractor")}
                />
              </div>
              <div>
                <Lbl>{t.tankerNo}</Lbl>
                <input
                  className={monoInputCls}
                  value={state.tankerNo}
                  placeholder="123456"
                  onChange={(e) => set("tankerNo", e.target.value, "tractor")}
                />
              </div>
            </div>
            <div>
              <Lbl>{t.previousLoad}</Lbl>
              <input
                className={inputCls}
                value={state.previousLoad}
                placeholder="Extra virgin olive oil (compatible food product)"
                onChange={(e) => set("previousLoad", e.target.value, "previousLoad")}
              />
            </div>
          </SectionCard>

          {/* section 2 : wash protocol */}
          <SectionCard n={2} title={t.sec2} badge={`${verifiedCount} / 5 ${t.verified}`}>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-[#15803d] transition-all duration-300"
                style={{ width: `${(verifiedCount / 5) * 100}%` }}
              />
            </div>
            <div className="space-y-2">
              {state.steps.map((step, i) => (
                <div
                  key={step.id}
                  className={`rounded-lg border p-2.5 transition ${
                    step.checked
                      ? "border-[#a7f3d0] bg-[#ecfdf5]/60"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <label className="flex cursor-pointer items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={step.checked}
                      onChange={(e) =>
                        setState((s) => ({
                          ...s,
                          steps: s.steps.map((x) =>
                            x.id === step.id ? { ...x, checked: e.target.checked } : x,
                          ),
                        }))
                      }
                      className="h-4 w-4 shrink-0 cursor-pointer rounded accent-[#166534]"
                    />
                    <span
                      className={`text-xs font-semibold ${step.checked ? "text-slate-900" : "text-slate-500"}`}
                    >
                      {step.id}. {meta[i].title}
                    </span>
                  </label>
                  <div className="mt-2 pl-6">
                    {step.id === 5 ? (
                      <input
                        className={monoInputCls}
                        placeholder="SC-9012 / SC-9013"
                        value={state.sealNos}
                        onChange={(e) => set("sealNos", e.target.value, "step5")}
                      />
                    ) : (
                      <input
                        className={monoInputCls}
                        placeholder={meta[i].ph}
                        value={step.value}
                        onChange={(e) => {
                          setState((s) => ({
                            ...s,
                            steps: s.steps.map((x) =>
                              x.id === step.id ? { ...x, value: e.target.value } : x,
                            ),
                          }));
                          setFlash(`step${step.id}`);
                        }}
                      />
                    )}
                    <p className="mt-1 text-[10px] text-slate-400">
                      {meta[i].params} · {meta[i].control}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* section 3 : quality decision & seals */}
          <SectionCard
            n={3}
            title={t.sec3}
            badge={state.status.startsWith("Validated") ? t.validated : "…"}
          >
            <div>
              <Lbl>{t.status}</Lbl>
              <select
                className={`${inputCls} font-semibold`}
                value={state.status}
                onChange={(e) => set("status", e.target.value, "status")}
              >
                {WASH_STATUS_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Lbl>{t.sealsCheck}</Lbl>
              <select
                className={`${inputCls} font-semibold`}
                value={state.sealsCheck}
                onChange={(e) => set("sealsCheck", e.target.value, "sealsCheck")}
              >
                {SEALS_CHECK_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
          </SectionCard>

          {/* section 4 : visas */}
          <SectionCard
            n={4}
            title={t.sec4}
            badge={`${sigCount} / 2 ${t.signed}`}
            badgeTone={sigCount === 2 ? "bio" : "amber"}
          >
            <div className="space-y-2 rounded-lg border border-slate-200/80 bg-slate-50 p-3">
              <Lbl>{t.stationOp}</Lbl>
              <input
                className={`${inputCls} bg-white`}
                value={state.stationOperator}
                placeholder="H. Mejri — Station Agro-Clean"
                onChange={(e) => set("stationOperator", e.target.value)}
              />
              <SignaturePad
                label={t.sigHint}
                quickName={state.stationOperator}
                value={state.stationSigData}
                onChange={(v) => set("stationSigData", v)}
              />
            </div>
            <div className="space-y-2 rounded-lg border border-slate-200/80 bg-slate-50 p-3">
              <Lbl>{t.verifier}</Lbl>
              <input
                className={`${inputCls} bg-white`}
                value={state.verifierName}
                placeholder="Resp. Qualité Huilerie"
                onChange={(e) => set("verifierName", e.target.value)}
              />
              <SignaturePad
                label={t.sigHint}
                quickName={state.verifierName}
                value={state.verifierSigData}
                onChange={(v) => set("verifierSigData", v)}
              />
            </div>
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#a7f3d0] bg-[#ecfdf5]/70 p-2.5">
              <span className="text-xs font-semibold text-[#14532d]">{t.stampLabel}</span>
              <input
                type="checkbox"
                checked={state.stamp}
                onChange={(e) => set("stamp", e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded accent-[#166534]"
              />
            </label>
          </SectionCard>

          <div className="sticky bottom-0 -mx-1 flex items-center justify-end gap-3 bg-slate-50/90 px-1 py-3 backdrop-blur">
            <button
              type="button"
              disabled={dis}
              onClick={() => onSave(composeWashValues(state))}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#15803d] px-8 text-sm font-bold text-white shadow-md transition hover:bg-[#16a34a] disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              {editing ? t.saveChanges : t.save}
            </button>
          </div>
        </aside>

        {/* right : A4 studio preview */}
        <main
          ref={previewRef}
          className="dot-grid-bg flex-1 overflow-auto px-4 py-6 lg:h-full lg:min-h-0"
        >
          <div ref={sheetWrapRef} className="flex justify-center">
            <WashA4 state={state} flash={flash} sha256={sha} />
          </div>
        </main>
      </div>

      {/* JSON / API modal */}
      {jsonOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setJsonOpen(false);
          }}
        >
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  Structured JSON Payload &amp; Cryptographic Integrity
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-slate-400">
                  Ready for REST API / MongoDB / EPCIS / Blockchain anchoring
                </p>
              </div>
              <button
                type="button"
                onClick={() => setJsonOpen(false)}
                className="px-2 text-xl font-bold text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/60 px-5 py-2.5 font-mono text-[11px]">
              <div className="truncate">
                <span className="text-slate-400">SHA-256: </span>
                <span className="font-semibold text-emerald-400">{sha}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={copyJson}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 font-sans text-xs font-semibold text-white transition hover:bg-slate-700"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy JSON
                </button>
                <button
                  type="button"
                  onClick={downloadJson}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803d] px-3 py-1.5 font-sans text-xs font-semibold text-white transition hover:bg-[#16a34a]"
                >
                  <Download className="h-3.5 w-3.5" /> Download .json
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-950 p-5 font-mono text-xs leading-relaxed">
              <pre className="whitespace-pre-wrap break-words text-emerald-200/90">
                {JSON.stringify(fullPayload, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
