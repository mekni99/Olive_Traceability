import {
  T,
  checkLabels,
  computeDurationMin,
  formatDateFR,
  formatNum,
  type PurgeState,
} from "@/lib/purge";

/* Audit-grade ISO A4 preview of Annexe A — reproduces the reference design:
   regulatory header + ISO control box, mass-flow schematic, verification
   matrix, legal attestation, visas with stamp, SHA-256/QR footer. */

const BIO = {
  50: "#ecfdf5",
  100: "#d1fae5",
  200: "#a7f3d0",
  600: "#16a34a",
  700: "#15803d",
  800: "#166534",
  900: "#14532d",
};
const PURGE = {
  50: "#fffbeb",
  100: "#fef3c7",
  200: "#fde68a",
  600: "#d97706",
  700: "#b45309",
  800: "#92400e",
};

function Fl({
  k,
  flash,
  children,
  purge,
}: {
  k: string;
  flash: string | null;
  children: React.ReactNode;
  purge?: boolean;
}) {
  const active = flash === k;
  return (
    <span
      key={active ? `${k}-${Date.now()}` : k}
      className={active ? (purge ? "flash-purge" : "flash-bio") : ""}
    >
      {children}
    </span>
  );
}

function SecH({ n, title }: { n: number; title: string }) {
  return (
    <div className="mb-1.5 flex items-center gap-2">
      <span
        className="inline-flex h-4 w-4 items-center justify-center rounded text-[9.5px] font-bold text-white"
        style={{ backgroundColor: BIO[900] }}
      >
        {n}
      </span>
      <h2 className="text-[10px] font-bold uppercase tracking-wider" style={{ color: BIO[900] }}>
        {title}
      </h2>
      <div className="h-px flex-1 bg-slate-200" />
    </div>
  );
}

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-white p-2">
      <div className="text-[8.5px] font-bold uppercase text-slate-400">{label}</div>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}

function QrMatrix({ hash }: { hash: string }) {
  const size = 11;
  const rects: React.ReactNode[] = [];
  if (hash) {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inTL = r < 3 && c < 3;
        const inTR = r < 3 && c >= size - 3;
        const inBL = r >= size - 3 && c < 3;
        let on = false;
        if (inTL || inTR || inBL) {
          const lr = inBL ? r - (size - 3) : r;
          const lc = inTR ? c - (size - 3) : c;
          on = lr === 0 || lr === 2 || lc === 0 || lc === 2 || (lr === 1 && lc === 1);
        } else {
          on = parseInt(hash[(r * size + c) % hash.length], 16) % 2 === 0;
        }
        if (on)
          rects.push(<rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0f172a" />);
      }
    }
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full" shapeRendering="crispEdges">
      {rects}
    </svg>
  );
}

export function PurgeA4({
  state,
  flash,
  sha256,
}: {
  state: PurgeState;
  flash: string | null;
  sha256: string;
}) {
  const t = T[state.lang];
  const s = state;
  const totalKg = Math.max(0, Number(s.totalKg) || 0);
  const purgeKg = Math.max(0, Number(s.purgeKg) || 0);
  const purgeOilKg = Math.max(0, Number(s.purgeOilKg) || 0);
  const netBioKg = Math.max(0, totalKg - purgeKg);
  const purgePct = totalKg > 0 ? (purgeKg / totalKg) * 100 : 0;
  const bioPct = totalKg > 0 ? (netBioKg / totalKg) * 100 : 0;
  const yieldPct = purgeKg > 0 ? (purgeOilKg / purgeKg) * 100 : 0;
  const dateFR = formatDateFR(s.date);
  const dur = computeDurationMin(s.startTime, s.endTime);
  const labels = checkLabels(s.lang, purgeKg, purgeOilKg, s.convTank);

  const validated = s.status.startsWith("Validated");
  const pending = s.status.startsWith("Pending");
  const hold = s.status.startsWith("Hold");
  const badgeStyle = validated
    ? { bg: BIO[100], fg: BIO[900], border: BIO[200], dot: BIO[700] }
    : pending
      ? { bg: PURGE[100], fg: PURGE[800], border: PURGE[200], dot: PURGE[600] }
      : hold
        ? { bg: "#ffedd5", fg: "#9a3412", border: "#fdba74", dot: "#ea580c" }
        : { bg: "#fee2e2", fg: "#991b1b", border: "#fca5a5", dot: "#dc2626" };

  return (
    <article
      id="purge-print-area"
      className="a4-sheet relative mx-auto flex h-[297mm] w-[210mm] flex-col justify-between overflow-hidden bg-white p-[12mm] text-slate-900 shadow-[0_25px_50px_-12px_rgba(15,23,42,0.22),0_8px_20px_-6px_rgba(15,23,42,0.10),0_0_0_1px_rgba(15,23,42,0.06)]"
      style={{ fontFamily: "Inter, system-ui, sans-serif" }}
    >
      <div className="space-y-3.5">
        {/* ---------------- regulatory header ---------------- */}
        <header
          className="flex items-start justify-between gap-4 border-b-2 pb-3"
          style={{ borderColor: BIO[900] }}
        >
          <div className="flex items-start gap-3">
            <div
              className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
              style={{ backgroundColor: BIO[900], color: BIO[200] }}
            >
              <svg className="h-7 w-7" viewBox="0 0 32 32" fill="none">
                <path
                  d="M16 4C9.5 6 6 12 6 18.5C6 23.5 10.5 27 16 27C21.5 27 26 23.5 26 18.5C26 12 22.5 6 16 4Z"
                  stroke="#a7f3d0"
                  strokeWidth="1.8"
                />
                <path
                  d="M16 6V26M16 13L11.5 10M16 18L20.5 15M16 21L12 18.5"
                  stroke="#ffffff"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="rounded px-2 py-0.5 font-mono text-[8.5px] font-bold uppercase tracking-wider text-white"
                  style={{ backgroundColor: BIO[900] }}
                >
                  REG. (EU) 2018/848
                </span>
                {s.locked && (
                  <span className="rounded border border-amber-300 bg-amber-100 px-2 py-0.5 font-mono text-[8.5px] font-bold uppercase text-amber-900">
                    {t.lockedPill}
                  </span>
                )}
              </div>
              <h1
                className="mt-1 text-[17px] font-extrabold leading-snug tracking-tight"
                style={{ color: BIO[900] }}
              >
                {t.docTitle}
              </h1>
              <p className="text-[10.5px] font-medium text-slate-600">{t.docSubtitle}</p>
            </div>
          </div>

          <div className="w-[178px] shrink-0 overflow-hidden rounded-md border border-slate-300 text-[9px]">
            <div className="flex justify-between bg-slate-900 px-2.5 py-1 font-mono font-bold uppercase tracking-wider text-white">
              <span>{t.isoControl}</span>
              <span>v2.0</span>
            </div>
            <div className="divide-y divide-slate-200 bg-slate-50/70">
              <div className="flex justify-between gap-2 px-2.5 py-1">
                <span className="font-medium text-slate-500">{t.sheetNo}</span>
                <span className="font-mono font-bold text-slate-900">{s.docNo || "—"}</span>
              </div>
              <div className="flex justify-between gap-2 px-2.5 py-1">
                <span className="font-medium text-slate-500">Date</span>
                <span className="font-mono font-semibold text-slate-900">{dateFR}</span>
              </div>
              <div className="flex items-center justify-between gap-2 px-2.5 py-1">
                <span className="font-medium text-slate-500">Status</span>
                <span
                  className="max-w-[100px] truncate font-mono font-bold"
                  style={{ color: badgeStyle.fg }}
                >
                  {validated ? "VALIDATED" : pending ? "PENDING" : hold ? "ON HOLD" : "REJECTED"}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* ---------------- section 1 : identification ---------------- */}
        <section>
          <SecH n={1} title={t.dSec1} />
          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-md border border-slate-200 bg-slate-200 text-[10px]">
            <Cell label={t.dDocNo}>
              <Fl k="docNo" flash={flash}>
                <span className="font-mono font-bold text-slate-900">{s.docNo || "—"}</span>
              </Fl>
            </Cell>
            <Cell label={t.dBioLot}>
              <Fl k="bioLot" flash={flash}>
                {s.bioLot ? (
                  <span className="block truncate font-mono font-bold" style={{ color: BIO[900] }}>
                    {s.bioLot}
                  </span>
                ) : (
                  <span className="font-mono font-semibold italic text-slate-400">
                    {t.selectRecordDoc}
                  </span>
                )}
              </Fl>
            </Cell>
            <Cell label={t.dDateTime}>
              <Fl k="datetime" flash={flash}>
                <span className="font-mono font-semibold text-slate-900">
                  {dateFR} — {s.startTime}–{s.endTime} ({dur} min)
                </span>
              </Fl>
            </Cell>
            <Cell label={t.dSite}>
              <Fl k="site" flash={flash}>
                <span className="font-semibold text-slate-900">{s.site || "—"}</span>
              </Fl>
            </Cell>
            <Cell label={t.dLine}>
              <Fl k="line" flash={flash}>
                <span className="font-semibold text-slate-900">{s.line || "—"}</span>
              </Fl>
            </Cell>
            <Cell label={t.dCert}>
              <Fl k="certBody" flash={flash}>
                <span className="font-mono font-semibold" style={{ color: BIO[900] }}>
                  {s.certBody || "—"}
                </span>
              </Fl>
            </Cell>
          </div>
        </section>

        {/* ---------------- section 2 : mass flow schematic ---------------- */}
        <section>
          <SecH n={2} title={t.dSec2} />
          <div className="space-y-2.5 rounded-md border border-slate-200 bg-slate-50/50 p-2.5">
            <div className="grid grid-cols-12 items-center gap-2 text-[10px]">
              <div className="col-span-3 rounded-md border border-slate-300 bg-white p-2 text-center">
                <div className="text-[8.5px] font-bold uppercase text-slate-400">{t.dTotalIn}</div>
                <Fl k="massBio" flash={flash}>
                  <div className="font-mono text-[13px] font-extrabold text-slate-900">
                    {formatNum(totalKg)} kg
                  </div>
                </Fl>
                <div className="text-[8.5px] font-semibold" style={{ color: BIO[800] }}>
                  {t.bioOlives}
                </div>
              </div>
              <div className="col-span-1 flex justify-center text-slate-400">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 12h14" />
                </svg>
              </div>
              <div className="col-span-8 space-y-1.5">
                <div
                  className="flex items-center justify-between rounded border px-2.5 py-1.5"
                  style={{ backgroundColor: PURGE[50], borderColor: PURGE[200] }}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: PURGE[600] }}
                    />
                    <Fl k="massPurge" flash={flash} purge>
                      <span className="font-mono font-bold" style={{ color: PURGE[800] }}>
                        {formatNum(purgeKg)} kg {t.activePurge}
                      </span>
                    </Fl>
                  </div>
                  <span className="font-bold" style={{ color: PURGE[600] }}>
                    →
                  </span>
                  <span className="font-mono font-bold" style={{ color: "#78350f" }}>
                    {formatNum(purgeOilKg)} kg {t.oil}{" "}
                    <span className="text-[9px] font-normal" style={{ color: PURGE[700] }}>
                      ({yieldPct.toFixed(1)}%)
                    </span>
                  </span>
                  <span className="font-bold" style={{ color: PURGE[600] }}>
                    →
                  </span>
                  <span
                    className="rounded px-1.5 py-0.5 font-mono text-[9px] font-bold"
                    style={{ backgroundColor: PURGE[200], color: "#78350f" }}
                  >
                    {t.tank} {s.convTank || "—"}
                  </span>
                </div>
                <div
                  className="flex items-center justify-between rounded border px-2.5 py-1.5"
                  style={{ backgroundColor: BIO[50], borderColor: BIO[200] }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: BIO[700] }} />
                    <span className="font-mono font-bold" style={{ color: BIO[900] }}>
                      {formatNum(netBioKg)} kg {t.netBatch}
                    </span>
                  </div>
                  <span className="font-bold" style={{ color: BIO[700] }}>
                    →
                  </span>
                  <span className="text-[9.5px] font-semibold" style={{ color: BIO[800] }}>
                    {t.dBioExt}
                  </span>
                  <span className="font-bold" style={{ color: BIO[700] }}>
                    →
                  </span>
                  <span
                    className="rounded px-1.5 py-0.5 font-mono text-[9px] font-bold"
                    style={{ backgroundColor: BIO[200], color: BIO[900] }}
                  >
                    {t.tank} {s.bioTank || "—"}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between font-mono text-[9px] font-bold">
                <span style={{ color: PURGE[700] }}>
                  {t.purgeLbl}: {purgePct.toFixed(1)}%
                </span>
                <span className="font-normal text-slate-500">
                  {formatNum(totalKg)} kg : {formatNum(purgeKg)} kg purge + {formatNum(netBioKg)} kg
                  BIO
                </span>
                <span style={{ color: BIO[800] }}>
                  {t.netBioLbl}: {bioPct.toFixed(1)}%
                </span>
              </div>
              <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, purgePct)}%`, backgroundColor: PURGE[600] }}
                />
                <div
                  className="h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, bioPct)}%`, backgroundColor: BIO[800] }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- section 3 : verification matrix ---------------- */}
        <section>
          <SecH n={3} title={t.dSec3} />
          <table className="w-full border-collapse overflow-hidden rounded-md border border-slate-200 text-[9.5px]">
            <thead>
              <tr className="bg-slate-100 text-[8.5px] font-bold uppercase text-slate-600">
                <th className="w-7 border-b border-slate-200 px-2 py-1.5 text-center">#</th>
                <th className="border-b border-slate-200 px-2 py-1.5 text-left">{t.dThReq}</th>
                <th className="w-16 border-b border-slate-200 px-2 py-1.5 text-center">
                  {t.dThTime}
                </th>
                <th className="w-20 border-b border-slate-200 px-2 py-1.5 text-center">
                  {t.dThStatus}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {s.checklist.map((item, idx) => (
                <tr key={item.id} className={item.checked ? "" : "bg-amber-50/40"}>
                  <td className="px-2 py-1.5 text-center font-mono font-bold text-slate-500">
                    {item.id}
                  </td>
                  <td className="px-2 py-1.5 font-medium text-slate-800">{labels[idx]}</td>
                  <td className="px-2 py-1.5 text-center font-mono text-slate-600">
                    {item.checked ? item.time : "—"}
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    {item.checked ? (
                      <span
                        className="inline-block rounded-full border px-2 py-0.5 font-mono text-[8.5px] font-bold"
                        style={{
                          backgroundColor: BIO[100],
                          color: BIO[900],
                          borderColor: BIO[200],
                        }}
                      >
                        {t.pass}
                      </span>
                    ) : (
                      <span className="inline-block rounded-full border border-amber-200 bg-amber-100 px-2 py-0.5 font-mono text-[8.5px] font-bold text-amber-800">
                        {t.pending}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* ---------------- section 4 : quality decision ---------------- */}
        <section>
          <SecH n={4} title={t.dSec4} />
          <div className="space-y-1.5 rounded-md border border-slate-200 bg-slate-50/60 p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[9px] font-bold uppercase text-slate-500">{t.dQualDec}</span>
              <Fl k="status" flash={flash}>
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[9.5px] font-bold"
                  style={{
                    backgroundColor: badgeStyle.bg,
                    color: badgeStyle.fg,
                    borderColor: badgeStyle.border,
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: badgeStyle.dot }}
                  />
                  {s.status}
                </span>
              </Fl>
            </div>
            <p className="text-justify text-[9.5px] leading-[1.45] text-slate-700">
              {t.statement(s, netBioKg)}
            </p>
            {s.remarks.trim() && (
              <div className="border-t border-slate-200 pt-1 text-[9.5px]">
                <span className="text-[8.5px] font-bold uppercase text-slate-600">
                  {t.dRemarks}
                </span>
                <span className="text-slate-800">{s.remarks.trim()}</span>
              </div>
            )}
          </div>
        </section>

        {/* ---------------- section 5 : visas & signatures ---------------- */}
        <section>
          <SecH n={5} title={t.dSec5} />
          <div className="grid grid-cols-2 gap-3">
            {[
              [t.opRole, s.opName, s.opSigData, "op"] as const,
              [t.qmRole, s.qmName, s.qmSigData, "qm"] as const,
            ].map(([role, name, sig, who]) => (
              <div
                key={who}
                className="relative flex h-[88px] flex-col justify-between overflow-hidden rounded-md border border-slate-200 bg-white p-2.5"
              >
                <div className="relative z-10 flex items-baseline justify-between">
                  <span className="text-[8.5px] font-bold uppercase" style={{ color: BIO[900] }}>
                    {role}
                  </span>
                  <span className="font-mono text-[8px] text-slate-400">{dateFR}</span>
                </div>
                <div className="relative z-10 flex h-10 items-center justify-center border-b border-dashed border-slate-300">
                  {sig ? (
                    <img src={sig} alt="Signature" className="max-h-9 max-w-full object-contain" />
                  ) : (
                    <span className="font-mono text-[8.5px] uppercase text-slate-300">
                      Visa / Signature
                    </span>
                  )}
                </div>
                <div className="relative z-10 text-[10px] font-bold text-slate-900">
                  {name || "—"}
                </div>
                {who === "qm" && s.stamp && (
                  <div className="pointer-events-none absolute bottom-0.5 right-1.5 -rotate-12 opacity-85">
                    <svg width="72" height="72" viewBox="0 0 120 120">
                      <defs>
                        <path id="stTop" d="M 60,60 m -43,0 a 43,43 0 1,1 86,0" />
                        <path id="stBot" d="M 60,60 m 43,0 a 43,43 0 1,1 -86,0" />
                      </defs>
                      <circle
                        cx="60"
                        cy="60"
                        r="54"
                        fill="none"
                        stroke={BIO[900]}
                        strokeWidth="2.6"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r="49"
                        fill="none"
                        stroke={BIO[900]}
                        strokeWidth="1"
                        strokeDasharray="3 2"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r="30"
                        fill="none"
                        stroke={BIO[900]}
                        strokeWidth="1.2"
                      />
                      <text fill={BIO[900]} fontSize="7.8" fontWeight="800" letterSpacing="1">
                        <textPath href="#stTop" startOffset="50%" textAnchor="middle">
                          {(s.site || "HUILERIE").split("—")[0].trim().toUpperCase().slice(0, 28)}
                        </textPath>
                      </text>
                      <text fill={BIO[900]} fontSize="6.8" fontWeight="700" letterSpacing="0.6">
                        <textPath href="#stBot" startOffset="50%" textAnchor="middle">
                          ZERO MIXING VALIDATED
                        </textPath>
                      </text>
                      <text
                        x="60"
                        y="57"
                        textAnchor="middle"
                        fill={BIO[900]}
                        fontSize="8.5"
                        fontWeight="800"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        EU 2018/848
                      </text>
                      <text
                        x="60"
                        y="68"
                        textAnchor="middle"
                        fill={BIO[900]}
                        fontSize="7.5"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {dateFR}
                      </text>
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ---------------- footer : digital integrity ---------------- */}
      <footer className="mt-2 flex items-center justify-between gap-3 border-t-2 border-slate-200 pt-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="h-10 w-10 shrink-0 rounded border border-slate-300 bg-white p-0.5">
            <QrMatrix hash={sha256} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[8px] font-bold uppercase tracking-wider text-slate-500">
                {t.shaLabel}
              </span>
              <span className="font-mono text-[8px] font-semibold" style={{ color: BIO[700] }}>
                {t.scanVerify}
              </span>
            </div>
            <div className="max-w-[420px] truncate font-mono text-[7.8px] text-slate-700">
              {sha256 || "…"}
            </div>
            <div className="font-mono text-[7.8px] text-slate-400">
              {t.generated} {new Date().toISOString().replace("T", " ").slice(0, 19)} UTC •{" "}
              {t.canonical}
            </div>
          </div>
        </div>
        <div className="shrink-0 text-right font-mono text-[8.5px] text-slate-500">
          <div className="font-bold text-slate-700">{t.page}</div>
          <div>EU 2018/848</div>
        </div>
      </footer>
    </article>
  );
}
