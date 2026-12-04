import { WT, computeDurationMin, formatDateFR, washStepsMeta, type WashState } from "@/lib/wash";

/* Audit-grade ISO A4 preview of Annexe B — food-grade tanker wash certificate
   (ECD type), faithful to the dossier model. */

const BIO = {
  50: "#ecfdf5",
  100: "#d1fae5",
  200: "#a7f3d0",
  600: "#16a34a",
  700: "#15803d",
  800: "#166534",
  900: "#14532d",
};

function Fl({
  k,
  flash,
  children,
}: {
  k: string;
  flash: string | null;
  children: React.ReactNode;
}) {
  const active = flash === k;
  return (
    <span key={active ? `${k}-${Date.now()}` : k} className={active ? "flash-bio" : ""}>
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

export function WashA4({
  state,
  flash,
  sha256,
}: {
  state: WashState;
  flash: string | null;
  sha256: string;
}) {
  const t = WT[state.lang];
  const s = state;
  const meta = washStepsMeta(s.lang);
  const dateFR = formatDateFR(s.date);
  const dur = computeDurationMin(s.startTime, s.endTime);
  const validated = s.status.startsWith("Validated") || s.status.startsWith("Validé");
  const pending = s.status.startsWith("Pending");
  const hold = s.status.startsWith("Hold");
  const badgeStyle = validated
    ? { bg: BIO[100], fg: BIO[900], border: BIO[200], dot: BIO[700] }
    : pending
      ? { bg: "#fef3c7", fg: "#92400e", border: "#fde68a", dot: "#d97706" }
      : hold
        ? { bg: "#ffedd5", fg: "#9a3412", border: "#fdba74", dot: "#ea580c" }
        : { bg: "#fee2e2", fg: "#991b1b", border: "#fca5a5", dot: "#dc2626" };

  return (
    <article
      id="wash-print-area"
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
              <svg
                className="h-7 w-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3v3m0 0c-2.5 1.5-4 4-4 6.5a4 4 0 008 0C16 10 14.5 7.5 12 6zm-7 12h14M5 21h14"
                />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="rounded px-2 py-0.5 font-mono text-[8.5px] font-bold uppercase tracking-wider text-white"
                  style={{ backgroundColor: BIO[900] }}
                >
                  ECD · (CE) 852/2004
                </span>
                {s.locked && (
                  <span className="rounded border border-amber-300 bg-amber-100 px-2 py-0.5 font-mono text-[8.5px] font-bold uppercase text-amber-900">
                    {t.lockedPill}
                  </span>
                )}
              </div>
              <h1
                className="mt-1 text-[15px] font-extrabold leading-snug tracking-tight"
                style={{ color: BIO[900] }}
              >
                {t.docTitle}
              </h1>
              <p className="text-[10px] font-medium text-slate-600">{t.docSubtitle}</p>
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
                <span className="font-mono font-bold text-slate-900">{s.certNo || "—"}</span>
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
            <Cell label={t.dCertNo}>
              <Fl k="certNo" flash={flash}>
                <span className="font-mono font-bold text-slate-900">{s.certNo || "—"}</span>
              </Fl>
            </Cell>
            <Cell label={t.dDateTime}>
              <Fl k="datetime" flash={flash}>
                <span className="font-mono font-semibold text-slate-900">
                  {dateFR} — {s.startTime}–{s.endTime} ({dur} min)
                </span>
              </Fl>
            </Cell>
            <Cell label={t.dStation}>
              <Fl k="station" flash={flash}>
                <span className="font-semibold text-slate-900">
                  {s.station || "—"}
                  {s.approvalNo && (
                    <span
                      className="block font-mono text-[8.5px] font-semibold"
                      style={{ color: BIO[800] }}
                    >
                      {s.approvalNo}
                    </span>
                  )}
                </span>
              </Fl>
            </Cell>
            <Cell label={t.dCarrier}>
              <Fl k="carrier" flash={flash}>
                <span className="font-semibold text-slate-900">
                  {s.carrier || "—"}
                  {s.driver && <span className="text-slate-600"> / {s.driver}</span>}
                </span>
              </Fl>
            </Cell>
            <Cell label={t.dTractor}>
              <Fl k="tractor" flash={flash}>
                <span className="font-mono font-semibold text-slate-900">
                  {s.tractorPlate || "—"}
                  {s.tankerNo && (
                    <span className="block text-[8.5px] text-slate-500">
                      {tankerLabel(s.lang)} {s.tankerNo} · {t.compartment}
                    </span>
                  )}
                </span>
              </Fl>
            </Cell>
            <Cell label={t.dPrevious}>
              <Fl k="previousLoad" flash={flash}>
                <span className="font-semibold text-slate-900">{s.previousLoad || "—"}</span>
              </Fl>
            </Cell>
          </div>
        </section>

        {/* ---------------- section 2 : wash protocol matrix ---------------- */}
        <section>
          <SecH n={2} title={t.dSec2} />
          <table className="w-full border-collapse overflow-hidden rounded-md border border-slate-200 text-[9px]">
            <thead>
              <tr className="bg-slate-100 text-[8.5px] font-bold uppercase text-slate-600">
                <th className="w-7 border-b border-slate-200 px-2 py-1.5 text-center">#</th>
                <th className="border-b border-slate-200 px-2 py-1.5 text-left">{t.dThStep}</th>
                <th className="border-b border-slate-200 px-2 py-1.5 text-left">{t.dThParams}</th>
                <th className="border-b border-slate-200 px-2 py-1.5 text-left">{t.dThControl}</th>
                <th className="w-24 border-b border-slate-200 px-2 py-1.5 text-left">
                  {t.dThValue}
                </th>
                <th className="w-20 border-b border-slate-200 px-2 py-1.5 text-center">
                  {t.dThStatus}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {s.steps.map((step, i) => (
                <tr key={step.id} className={step.checked ? "" : "bg-amber-50/40"}>
                  <td className="px-2 py-1.5 text-center font-mono font-bold text-slate-500">
                    {step.id}
                  </td>
                  <td className="px-2 py-1.5 font-semibold text-slate-800">{meta[i].title}</td>
                  <td className="px-2 py-1.5 text-slate-600">{meta[i].params}</td>
                  <td className="px-2 py-1.5 text-slate-600">{meta[i].control}</td>
                  <td className="px-2 py-1.5">
                    <Fl k={`step${step.id}`} flash={flash}>
                      <span
                        className="font-mono font-semibold"
                        style={{ color: step.checked ? BIO[900] : "#94a3b8" }}
                      >
                        {step.id === 5 ? s.sealNos || meta[i].ph : step.value || meta[i].ph}
                      </span>
                    </Fl>
                  </td>
                  <td className="px-2 py-1.5 text-center">
                    {step.checked ? (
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

        {/* ---------------- section 3 : quality decision ---------------- */}
        <section>
          <SecH n={3} title={t.dSec3} />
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
              {t.statement(s, dur)}
            </p>
            <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-1.5 text-[9.5px]">
              <span className="text-[8.5px] font-bold uppercase text-slate-600">
                {t.dSealsCheck}
              </span>
              <Fl k="sealsCheck" flash={flash}>
                <span className="font-mono font-bold" style={{ color: BIO[900] }}>
                  {s.sealNos ? `${s.sealNos} — ` : ""}
                  {s.sealsCheck}
                </span>
              </Fl>
            </div>
          </div>
        </section>

        {/* ---------------- section 4 : visas & signatures ---------------- */}
        <section>
          <SecH n={4} title={t.dSec4} />
          <div className="grid grid-cols-2 gap-3">
            {[
              [t.dStationSign, s.stationOperator, s.stationSigData, "st"] as const,
              [t.dVerifierSign, s.verifierName, s.verifierSigData, "vr"] as const,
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
                {who === "st" && s.stamp && (
                  <div className="pointer-events-none absolute bottom-0.5 right-1.5 -rotate-12 opacity-85">
                    <svg width="72" height="72" viewBox="0 0 120 120">
                      <defs>
                        <path id="wstTop" d="M 60,60 m -43,0 a 43,43 0 1,1 86,0" />
                        <path id="wstBot" d="M 60,60 m 43,0 a 43,43 0 1,1 -86,0" />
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
                        <textPath href="#wstTop" startOffset="50%" textAnchor="middle">
                          {(s.station || "STATION").toUpperCase().slice(0, 28)}
                        </textPath>
                      </text>
                      <text fill={BIO[900]} fontSize="6.8" fontWeight="700" letterSpacing="0.6">
                        <textPath href="#wstBot" startOffset="50%" textAnchor="middle">
                          FOOD-GRADE WASH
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
                        ECD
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
          <div>(CE) 852/2004</div>
        </div>
      </footer>
    </article>
  );
}

function tankerLabel(lang: "en" | "fr") {
  return lang === "fr" ? "Citerne inox n°" : "Stainless tanker no.";
}
