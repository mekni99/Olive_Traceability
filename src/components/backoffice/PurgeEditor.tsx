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
  DEFAULT_PURGE,
  STATUS_OPTIONS,
  T,
  buildCanonicalPayload,
  checkLabels,
  composeValues,
  computeSha256,
  formatNum,
  type PurgeState,
} from "@/lib/purge";
import { printNode } from "@/lib/print-doc";
import { useTable } from "@/lib/db";
import { PurgeA4 } from "@/components/backoffice/PurgeA4";
import { SignaturePad } from "@/components/backoffice/SignaturePad";

/* Full-screen Annexe A editor — asymmetric split screen (42/58):
   left SaaS form inspector, right audit-grade A4 studio preview. */

const inputCls =
  "w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs transition focus:border-[#166534] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#15803d]/25";
const monoInputCls = `${inputCls} font-mono`;
const purgeInputCls =
  "w-full rounded-lg border border-[#fde68a] bg-[#fffbeb]/60 px-2.5 py-1.5 font-mono text-xs font-semibold transition focus:border-[#d97706] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#d97706]/25";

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

function Lbl({ children, tone }: { children: React.ReactNode; tone?: "purge" | "bio" }) {
  return (
    <label
      className="mb-1 block text-[11px] font-semibold"
      style={{ color: tone === "purge" ? "#b45309" : tone === "bio" ? "#166534" : "#475569" }}
    >
      {children}
    </label>
  );
}

export function PurgeEditor({
  initial,
  onSave,
  editing,
}: {
  initial: PurgeState;
  onSave: (values: Record<string, string | boolean>) => void;
  editing: boolean;
}) {
  const [state, setState] = useState<PurgeState>(initial);
  const [flash, setFlash] = useState<string | null>(null);
  const [sha, setSha] = useState("");
  const [zoom, setZoom] = useState<string>("fit");
  const [jsonOpen, setJsonOpen] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const sheetWrapRef = useRef<HTMLDivElement>(null);
  const { rows: lotRows } = useTable("olive_receptions");

  const t = T[state.lang];
  const set = useCallback(
    <K extends keyof PurgeState>(key: K, value: PurgeState[K], flashKey?: string) => {
      setState((s) => ({ ...s, [key]: value }));
      if (flashKey) setFlash(flashKey);
    },
    [],
  );

  /* SHA-256 of the canonical payload, recomputed on each change */
  useEffect(() => {
    let alive = true;
    computeSha256(JSON.stringify(buildCanonicalPayload(state))).then((h) => {
      if (alive) setSha(h);
    });
    return () => {
      alive = false;
    };
  }, [state]);

  /* zoom fit calculation */
  const applyZoom = useCallback(() => {
    const panel = previewRef.current;
    const wrap = sheetWrapRef.current;
    if (!panel || !wrap) return;
    const sheetW = 794; // 210mm @96dpi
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

  const totalKg = Math.max(0, Number(state.totalKg) || 0);
  const purgeKg = Math.max(0, Number(state.purgeKg) || 0);
  const purgeOilKg = Math.max(0, Number(state.purgeOilKg) || 0);
  const netBioKg = Math.max(0, totalKg - purgeKg);
  const invalidMass = totalKg <= 0 || purgeKg >= totalKg;
  const purgePct = totalKg > 0 ? (purgeKg / totalKg) * 100 : 0;
  const bioPct = totalKg > 0 ? (netBioKg / totalKg) * 100 : 0;
  const yieldPct = purgeKg > 0 ? (purgeOilKg / purgeKg) * 100 : 0;
  const verifiedCount = state.checklist.filter((c) => c.checked).length;
  const sigCount = (state.opSigData ? 1 : 0) + (state.qmSigData ? 1 : 0);
  const compliant = verifiedCount === 5 && !invalidMass && state.status.startsWith("Validated");

  const labels = checkLabels(state.lang, purgeKg, purgeOilKg, state.convTank);
  const lotOptions = useMemo(
    () => lotRows.map((r) => String(r.bio_lot ?? "")).filter(Boolean),
    [lotRows],
  );

  const fullPayload = useMemo(
    () => ({ ...buildCanonicalPayload(state), integrity: { algorithm: "SHA-256", sha256: sha } }),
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
    a.download = `${state.docNo || "annexe-a"}.json`;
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
            title="View structured JSON payload & SHA-256 hash"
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
              setState(structuredClone(DEFAULT_PURGE));
              toast.success("Form reset to the default template.");
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">{t.reset}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              printNode("purge-print-area", "Annexe A — Segregation & Purge Attestation")
            }
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803d] px-3 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#16a34a] active:scale-[0.98]"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>{t.print}</span>
          </button>
        </div>
      </header>

      {/* ================= split workspace ================= */}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* ------------ left : form panel (42%) ------------ */}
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

          {/* section 1 */}
          <SectionCard n={1} title={t.sec1} badge={state.docNo ? t.ready : "…"}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Lbl>{t.docNo}</Lbl>
                <input
                  className={`${monoInputCls} font-semibold`}
                  value={state.docNo}
                  placeholder="NET-TRIT-2026-118"
                  onChange={(e) => set("docNo", e.target.value, "docNo")}
                />
              </div>
              <div>
                <Lbl>{t.certBody}</Lbl>
                <input
                  className={monoInputCls}
                  value={state.certBody}
                  placeholder="Ecocert (TN-BIO-001)"
                  onChange={(e) => set("certBody", e.target.value, "certBody")}
                />
              </div>
            </div>
            <div>
              <Lbl>{t.bioLot}</Lbl>
              <select
                className={inputCls}
                value={
                  lotOptions.includes(state.bioLot) || state.bioLot === ""
                    ? state.bioLot
                    : "__custom__"
                }
                onChange={(e) => {
                  if (e.target.value !== "__custom__") set("bioLot", e.target.value, "bioLot");
                  else set("bioLot", "", "bioLot");
                }}
              >
                <option value="">{t.selectLot}</option>
                {lotOptions.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
                <option value="__custom__">{t.customLot}</option>
              </select>
              {(!lotOptions.includes(state.bioLot) || state.bioLot === "") && (
                <input
                  className={`${monoInputCls} mt-2`}
                  placeholder="BIO-181120260001"
                  value={state.bioLot}
                  onChange={(e) => set("bioLot", e.target.value, "bioLot")}
                />
              )}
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
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <Lbl>{t.site}</Lbl>
                <input
                  className={inputCls}
                  value={state.site}
                  placeholder="Huilerie Baraka BIO — Bir Ali, Sfax"
                  onChange={(e) => set("site", e.target.value, "site")}
                />
              </div>
              <div>
                <Lbl>{t.line}</Lbl>
                <input
                  className={inputCls}
                  value={state.line}
                  placeholder="Machine 1 (POLAT) + malaxers 2–5"
                  onChange={(e) => set("line", e.target.value, "line")}
                />
              </div>
            </div>
          </SectionCard>

          {/* section 2 */}
          <SectionCard
            n={2}
            title={t.sec2}
            badge={invalidMass ? t.check : t.balanced}
            badgeTone={invalidMass ? "red" : "bio"}
          >
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <Lbl>{t.totalKg}</Lbl>
                <input
                  type="number"
                  min={0}
                  step={50}
                  className={`${monoInputCls} font-semibold`}
                  value={state.totalKg}
                  onChange={(e) => set("totalKg", Number(e.target.value), "massBio")}
                />
              </div>
              <div>
                <Lbl tone="purge">{t.purgeKg}</Lbl>
                <input
                  type="number"
                  min={0}
                  step={10}
                  className={purgeInputCls}
                  value={state.purgeKg}
                  onChange={(e) => set("purgeKg", Number(e.target.value), "massPurge")}
                />
              </div>
              <div>
                <Lbl tone="bio">{t.netBio}</Lbl>
                <div className="w-full rounded-lg border border-[#a7f3d0] bg-[#ecfdf5] px-2.5 py-1.5 font-mono text-xs font-bold text-[#14532d]">
                  {formatNum(netBioKg)}
                </div>
              </div>
            </div>
            {invalidMass && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700">
                {t.massWarning}
              </div>
            )}
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <Lbl tone="purge">{t.purgeOil}</Lbl>
                <input
                  type="number"
                  min={0}
                  step={5}
                  className={purgeInputCls}
                  value={state.purgeOilKg}
                  onChange={(e) => set("purgeOilKg", Number(e.target.value), "massPurge")}
                />
              </div>
              <div>
                <Lbl tone="purge">{t.convTank}</Lbl>
                <input
                  className={purgeInputCls}
                  value={state.convTank}
                  onChange={(e) => set("convTank", e.target.value, "massPurge")}
                />
              </div>
              <div>
                <Lbl tone="bio">{t.bioTank}</Lbl>
                <input
                  className={`${monoInputCls} border-[#a7f3d0] bg-[#ecfdf5]/60 font-semibold`}
                  value={state.bioTank}
                  onChange={(e) => set("bioTank", e.target.value, "massBio")}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="rounded-lg border border-[#fde68a]/80 bg-[#fffbeb] px-2.5 py-1.5 text-center">
                <div className="text-[9.5px] font-semibold uppercase text-[#b45309]">
                  {t.purgeRatio}
                </div>
                <div className="font-mono text-xs font-bold text-[#92400e]">
                  {purgePct.toFixed(1)}%
                </div>
              </div>
              <div className="rounded-lg border border-[#a7f3d0]/80 bg-[#ecfdf5] px-2.5 py-1.5 text-center">
                <div className="text-[9.5px] font-semibold uppercase text-[#15803d]">
                  {t.netShare}
                </div>
                <div className="font-mono text-xs font-bold text-[#14532d]">
                  {bioPct.toFixed(1)}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-center">
                <div className="text-[9.5px] font-semibold uppercase text-slate-600">
                  {t.purgeYield}
                </div>
                <div className="font-mono text-xs font-bold text-slate-800">
                  {yieldPct.toFixed(1)}%
                </div>
              </div>
            </div>
          </SectionCard>

          {/* section 3 */}
          <SectionCard n={3} title={t.sec3} badge={`${verifiedCount} / 5 ${t.verified}`}>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-[#15803d] transition-all duration-300"
                style={{ width: `${(verifiedCount / 5) * 100}%` }}
              />
            </div>
            <div className="space-y-1.5">
              {state.checklist.map((item, idx) => (
                <label
                  key={item.id}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border p-2 transition hover:border-[#a7f3d0] ${
                    item.checked
                      ? "border-[#a7f3d0] bg-[#ecfdf5]/60"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={(e) => {
                        const now = new Date();
                        setState((s) => ({
                          ...s,
                          checklist: s.checklist.map((c) =>
                            c.id === item.id
                              ? {
                                  ...c,
                                  checked: e.target.checked,
                                  time: e.target.checked ? now.toTimeString().slice(0, 5) : c.time,
                                }
                              : c,
                          ),
                        }));
                      }}
                      className="h-4 w-4 shrink-0 cursor-pointer rounded accent-[#166534]"
                    />
                    <span
                      className={`truncate text-xs font-medium ${item.checked ? "text-slate-900" : "text-slate-500"}`}
                    >
                      {labels[idx]}
                    </span>
                  </div>
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] ${
                      item.checked
                        ? "border border-[#a7f3d0] bg-white text-[#166534]"
                        : "text-slate-400"
                    }`}
                  >
                    {item.checked ? item.time : "--:--"}
                  </span>
                </label>
              ))}
            </div>
          </SectionCard>

          {/* section 4 */}
          <SectionCard
            n={4}
            title={t.sec4}
            badge={state.status.startsWith("Validated") ? t.validated : "…"}
          >
            <div>
              <Lbl>{t.status}</Lbl>
              <select
                className={`${inputCls} font-semibold`}
                value={state.status}
                onChange={(e) => set("status", e.target.value, "status")}
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Lbl>{t.remarks}</Lbl>
              <textarea
                rows={2}
                className={`${inputCls} resize-none`}
                placeholder={t.remarksPh}
                value={state.remarks}
                onChange={(e) => set("remarks", e.target.value, "remarks")}
              />
            </div>
          </SectionCard>

          {/* section 5 */}
          <SectionCard
            n={5}
            title={t.sec5}
            badge={`${sigCount} / 2 ${t.signed}`}
            badgeTone={sigCount === 2 ? "bio" : "amber"}
          >
            <div className="space-y-2 rounded-lg border border-slate-200/80 bg-slate-50 p-3">
              <Lbl>{t.opRole}</Lbl>
              <input
                className={`${inputCls} bg-white`}
                value={state.opName}
                placeholder="M. Karim Trabelsi"
                onChange={(e) => set("opName", e.target.value, "opName")}
              />
              <SignaturePad
                label={t.sigHint}
                quickName={state.opName}
                value={state.opSigData}
                onChange={(v) => set("opSigData", v)}
              />
            </div>
            <div className="space-y-2 rounded-lg border border-slate-200/80 bg-slate-50 p-3">
              <Lbl>{t.qmRole}</Lbl>
              <input
                className={`${inputCls} bg-white`}
                value={state.qmName}
                placeholder="Resp. Qualité Huilerie"
                onChange={(e) => set("qmName", e.target.value, "qmName")}
              />
              <SignaturePad
                label={t.sigHint}
                quickName={state.qmName}
                value={state.qmSigData}
                onChange={(v) => set("qmSigData", v)}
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
              onClick={() => onSave(composeValues(state))}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#15803d] px-8 text-sm font-bold text-white shadow-md transition hover:bg-[#16a34a] disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              {editing ? t.saveChanges : t.save}
            </button>
          </div>
        </aside>

        {/* ------------ right : A4 studio preview (58%) ------------ */}
        <main
          ref={previewRef}
          className="dot-grid-bg flex-1 overflow-auto px-4 py-6 lg:h-full lg:min-h-0"
        >
          <div ref={sheetWrapRef} className="flex justify-center">
            <PurgeA4 state={state} flash={flash} sha256={sha} />
          </div>
        </main>
      </div>

      {/* ================= JSON / API modal ================= */}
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
