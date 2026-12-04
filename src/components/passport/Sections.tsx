import { useState } from "react";
import {
  CERTS,
  IDENTITY_CARDS,
  LAB_ROWS,
  TIMELINE_STAGES,
  I18N,
  type CertKey,
  type LabCat,
  type PassportLang,
} from "@/lib/passport";

/* Section 1 — 5-step supply chain timeline */
export function TimelineSection({ lang }: { lang: PassportLang }) {
  const t = I18N[lang];
  const [stage, setStage] = useState(1);
  const s = TIMELINE_STAGES.find((x) => x.id === stage)!;

  return (
    <section className="bg-white rounded-2xl border border-olive-900/10 shadow-xs p-5 sm:p-8 mp-section-pad avoid-break">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-gold-600">
            {t.sec1Eyebrow}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-olive-900 mt-0.5">
            {t.sec1Title}
          </h2>
        </div>
        <span className="text-xs text-slate-500">{t.sec1Hint}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 mp-timeline-scroll">
        {TIMELINE_STAGES.map((st) => {
          const active = st.id === stage;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setStage(st.id)}
              className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                active
                  ? "bg-olive-900 text-white border-olive-900"
                  : "bg-ivory hover:bg-olive-50 text-olive-900 border-olive-900/10"
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span
                  className={`w-6 h-6 rounded-md font-mono text-[11px] font-semibold inline-flex items-center justify-center ${
                    active
                      ? "bg-gold-500 text-olive-950"
                      : "bg-white text-olive-900 border border-olive-900/15"
                  }`}
                >
                  0{st.id}
                </span>
                <span
                  className={`font-mono text-[10px] ${active ? "text-emerald-300" : "text-verified"}`}
                >
                  ✓
                </span>
              </div>
              <div className="text-xs font-semibold leading-snug">
                {lang === "fr" ? st.shortFr : st.shortEn}
              </div>
              <div
                className={`text-[11px] mt-0.5 truncate ${active ? "text-olive-100/80" : "text-slate-500"}`}
              >
                {st.sub}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-5 rounded-xl bg-olive-50/75 border border-olive-900/10 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-sm font-semibold text-olive-900">
            {lang === "fr" ? s.titleFr : s.titleEn}
          </div>
          <p className="text-xs text-slate-700 leading-relaxed max-w-3xl">
            {lang === "fr" ? s.descFr : s.descEn}
          </p>
        </div>
        <div className="shrink-0 px-3.5 py-2 rounded-lg bg-white border border-olive-900/10 font-mono text-[11px] font-medium text-olive-900">
          {s.proof}
        </div>
      </div>
    </section>
  );
}

/* Section 2 — product identity grid */
export function IdentitySection({ lang }: { lang: PassportLang }) {
  const t = I18N[lang];
  return (
    <section className="space-y-4 avoid-break">
      <div>
        <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-gold-600">
          {t.sec2Eyebrow}
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-olive-900 mt-0.5">
          {t.sec2Title}
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mp-cols-1">
        {IDENTITY_CARDS.map((c) => (
          <div
            key={c.kEn}
            className={`bg-white rounded-2xl border ${c.isShelf ? "border-gold-500/45" : "border-olive-900/10"} p-5 shadow-xs flex flex-col justify-between`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    c.isShelf ? "bg-gold-100 text-gold-700" : "bg-olive-50 text-olive-900"
                  }`}
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    viewBox="0 0 24 24"
                    dangerouslySetInnerHTML={{ __html: c.icon }}
                  />
                </div>
                {c.isShelf && (
                  <span className="font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-olive-50 text-verified border border-verified/20">
                    24 mois
                  </span>
                )}
              </div>
              <h3 className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-gold-600">
                {lang === "fr" ? c.kFr : c.kEn}
              </h3>
              <p className="mt-1.5 text-xs font-medium text-ink leading-relaxed">
                {lang === "fr" ? c.vFr : c.vEn}
              </p>
            </div>
            {c.isShelf && (
              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="flex justify-between font-mono text-[10px] text-slate-500 mb-1.5">
                  <span>PD 11/2026</span>
                  <span className="text-verified font-semibold">
                    {lang === "fr" ? "Fraîcheur optimale" : "Optimal freshness"}
                  </span>
                  <span>ED 11/2028</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-olive-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-verified to-gold-500"
                    style={{ width: "12%" }}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

/* Section 3 — certifications */
export function CertificationsSection({
  lang,
  onOpenCert,
}: {
  lang: PassportLang;
  onOpenCert: (key: CertKey) => void;
}) {
  const t = I18N[lang];
  return (
    <section className="space-y-4 avoid-break">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-gold-600">
            {t.sec3Eyebrow}
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-olive-900 mt-0.5">
            {t.sec3Title}
          </h2>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          {["Euroleaf (UE 2018/848)", "USDA Organic", "TN-BIO-001", "CCPB (TN-BIO-008)"].map(
            (b) => (
              <span
                key={b}
                className="px-2.5 py-1 rounded-md bg-white border border-olive-900/10 font-medium text-olive-900"
              >
                {b}
              </span>
            ),
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mp-cols-1">
        {(["cond", "exp"] as const).map((key) => {
          const c = CERTS[key];
          return (
            <div
              key={key}
              className="bg-white rounded-2xl border border-olive-900/10 p-5 sm:p-6 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-gold-600">
                      {key === "cond" ? t.certPackRole : t.certExpRole}
                    </div>
                    <h3 className="text-lg font-semibold text-olive-900 mt-0.5">
                      {key === "cond" ? "Unité d'emballage ISQL" : "ISQL Olive Oil Export, Sousse"}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-verified border border-verified/20 text-[11px] font-semibold">
                    {t.certValidBadge}
                  </span>
                </div>
                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">{t.certNoLbl}</span>
                    <span className="font-mono font-semibold text-olive-900">{c.ref}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">{t.certValLbl}</span>
                    <span className="font-mono font-medium text-verified">{t.certValDate}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenCert(key)}
                className="no-print mt-5 w-full py-2.5 rounded-lg bg-olive-50 hover:bg-olive-900 hover:text-white text-olive-900 border border-olive-900/10 text-xs font-semibold transition cursor-pointer"
              >
                {t.btnInspectCert}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* Section 4 — lab analysis dashboard */
export function LabSection({ lang }: { lang: PassportLang }) {
  const t = I18N[lang];
  const [filter, setFilter] = useState<"all" | LabCat>("all");
  const rows = filter === "all" ? LAB_ROWS : LAB_ROWS.filter((r) => r.cat === filter);

  const filters: { key: "all" | LabCat; label: string }[] = [
    { key: "all", label: t.fltAll },
    { key: "physico", label: t.fltPhys },
    { key: "sensory", label: t.fltSens },
    { key: "purity", label: t.fltPur },
  ];

  const kpis = [
    { label: t.kpiAcidity, pct: "35 %", value: "0,28 %", sub: "/ ≤ 0,80 %", width: 35 },
    { label: t.kpiPeroxide, pct: "41 %", value: "8,2", sub: "/ ≤ 20,0 meq", width: 41 },
    {
      label: t.kpiSensory,
      pct: t.kpiDefects,
      value: "3,5",
      sub: t.kpiFruity,
      width: 60,
      gold: true,
    },
  ];

  return (
    <section className="bg-white rounded-2xl border border-olive-900/10 shadow-xs overflow-hidden avoid-break">
      <div className="p-5 sm:p-8 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4 mp-section-pad">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-gold-600">
              {t.labEyebrow}
            </span>
            <span className="px-2.5 py-0.5 rounded bg-olive-900 text-gold-200 font-mono text-[11px] font-medium">
              RA-EXT-BIO-26001 · ISO/IEC 17025
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-olive-900 mt-1">
            {t.labTitle}
          </h2>
        </div>
        <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-olive-50 border border-verified/25 shrink-0">
          <div className="w-10 h-10 rounded-lg bg-verified text-white flex items-center justify-center font-mono font-semibold text-sm">
            10/10
          </div>
          <div>
            <div className="text-xs font-semibold text-olive-900">{t.labBadgeTitle}</div>
            <div className="text-[11px] text-verified font-medium">{t.labBadgeSub}</div>
          </div>
        </div>
      </div>

      {/* KPI cards */}
      <div className="p-5 sm:px-8 pt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mp-cols-1 mp-section-pad">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-xl bg-ivory border border-olive-900/10 p-4">
            <div className="flex justify-between text-[11px] font-semibold uppercase text-slate-500">
              <span>{k.label}</span>
              <span className="font-mono text-verified">{k.pct}</span>
            </div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-semibold text-olive-900">{k.value}</span>
              <span className="font-mono text-xs text-slate-400">{k.sub}</span>
            </div>
            <div className="mt-2.5 w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full rounded-full ${k.gold ? "bg-gold-500" : "bg-verified"}`}
                style={{ width: `${k.width}%` }}
              />
            </div>
          </div>
        ))}
        <div className="rounded-xl bg-ivory border border-olive-900/10 p-4">
          <div className="flex justify-between text-[11px] font-semibold uppercase text-slate-500">
            <span>{t.kpiPurity}</span>
            <span className="font-mono text-verified">100 %</span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-semibold text-verified">&lt; LOQ</span>
            <span className="font-mono text-xs text-slate-500">{t.kpiResidue}</span>
          </div>
          <div className="mt-2.5 flex gap-1">
            <span className="flex-1 h-1.5 rounded-full bg-verified" />
            <span className="flex-1 h-1.5 rounded-full bg-verified" />
            <span className="flex-1 h-1.5 rounded-full bg-verified" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="no-print px-5 sm:px-8 pt-4 pb-3 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`px-3.5 py-1.5 rounded-lg text-xs transition cursor-pointer ${
              filter === f.key
                ? "font-semibold bg-olive-900 text-white"
                : "font-medium bg-olive-50 text-olive-900 hover:bg-olive-100"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="px-5 sm:px-8 pb-6 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-200 font-mono text-[10.5px] uppercase tracking-wider text-slate-500">
              <th className="py-3 pr-4">{t.thParam}</th>
              <th className="py-3 px-4">{t.thMeasured}</th>
              <th className="py-3 px-4">{t.thLimit}</th>
              <th className="py-3 px-4 w-40">{t.thMargin}</th>
              <th className="py-3 pl-4 text-right">{t.thVerdict}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {rows.map((r) => {
              const name = lang === "fr" ? r.nameFr : r.nameEn;
              const measured = lang === "en" && r.measuredEn ? r.measuredEn : r.measured;
              const badge = lang === "fr" ? r.badgeFr : r.badgeEn;
              return (
                <tr key={name} className="hover:bg-ivory/75 transition-colors">
                  <td className="py-3 pr-4 font-medium text-olive-900">{name}</td>
                  <td className="py-3 px-4 font-mono font-semibold text-olive-900">{measured}</td>
                  <td className="py-3 px-4 font-mono text-slate-500">{r.limit}</td>
                  <td className="py-3 px-4">
                    {badge ? (
                      <span className="inline-block px-2 py-0.5 rounded bg-olive-50 text-verified font-mono text-[10.5px] font-semibold">
                        {badge}
                      </span>
                    ) : (
                      <div className="w-28 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${r.bar}`}
                          style={{ width: `${r.pct}%` }}
                        />
                      </div>
                    )}
                  </td>
                  <td className="py-3 pl-4 text-right">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-verified border border-verified/20 font-semibold text-[11px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-verified" />
                      {lang === "fr" ? "Conforme" : "Compliant"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="bg-olive-900 text-olive-100 px-5 sm:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-[11px]">
        <span>IOC/T.15/NC n° 3/Rev.22/2026 · UE 2018/848 · rapport RA-EXT-BIO-26001</span>
        <span className="text-gold-400 font-medium">Accréditation ISO/IEC 17025</span>
      </div>
    </section>
  );
}
