"use client";

import { Users, Building2, Wrench, Layers } from "lucide-react";

const TOP_STATS = [
  { label: "TOTAL USERS", value: "1,748", icon: Users, iconColor: "text-rose-400", iconBg: "bg-rose-400/10" },
  { label: "TOTAL COMPANIES", value: "1,008", icon: Building2, iconColor: "text-orange-300", iconBg: "bg-orange-300/10" },
  { label: "USER SKILLS", value: "51", icon: Wrench, iconColor: "text-amber-300", iconBg: "bg-amber-300/10" },
  { label: "COMPANY INDUSTRIES", value: "39", icon: Layers, iconColor: "text-emerald-300", iconBg: "bg-emerald-300/10" },
];

const SKILLS = [
  { label: "AI Triage", value: 86 },
  { label: "Business Dev", value: 72 },
  { label: "Software Dev", value: 78 },
  { label: "Strategy", value: 64 },
  { label: "Dispatch Ops", value: 82 },
  { label: "Plumbing", value: 92 },
  { label: "Electrical", value: 84 },
  { label: "HVAC", value: 68 },
];

const USER_INDUSTRIES = [
  { label: "Plumbing", value: 380 },
  { label: "Electrical", value: 340 },
  { label: "HVAC", value: 300 },
  { label: "Insuretech", value: 210 },
  { label: "Property Mgmt", value: 195 },
  { label: "Body Corporate", value: 170 },
  { label: "Locksmith", value: 150 },
  { label: "Facilities", value: 135 },
];

const COMPANY_INDUSTRIES = [
  { label: "Insurers", value: 165 },
  { label: "Assistance Networks", value: 150 },
  { label: "Plumbing SMEs", value: 118 },
  { label: "Electrical Contractors", value: 96 },
  { label: "HVAC Specialists", value: 88 },
  { label: "Body Corporates", value: 80 },
  { label: "Property Managers", value: 74 },
  { label: "Facilities", value: 68 },
];

function BarList({
  title,
  data,
  barClass,
}: {
  title: string;
  data: { label: string; value: number }[];
  barClass: string;
}) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[var(--theme-card)] p-5">
      <div className="text-[11px] font-semibold uppercase tracking-[.14em] text-slate-300">{title}</div>
      <div className="mt-5 space-y-3">
        {data.map((d) => (
          <div key={d.label} className="flex items-center gap-3">
            <div className="w-28 shrink-0 text-right text-[10px] leading-tight text-slate-400">{d.label}</div>
            <div className="h-6 flex-1 overflow-hidden rounded-sm bg-black/10" title={`${d.label}: ${d.value}`}>
              <div
                className={`h-full rounded-sm ${barClass}`}
                style={{ width: `${(d.value / max) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SkillsRadar() {
  const CX = 170;
  const CY = 170;
  const R = 100;
  const angle = (i: number) => (Math.PI * 2 * i) / SKILLS.length - Math.PI / 2;
  const pt = (i: number, r: number) => [
    CX + Math.cos(angle(i)) * r,
    CY + Math.sin(angle(i)) * r,
  ] as const;

  const rings = [0.25, 0.5, 0.75, 1];
  const ringPoints = (f: number) =>
    SKILLS.map((_, i) => pt(i, R * f).join(",")).join(" ");

  const dataPoints = SKILLS.map((s, i) => pt(i, (s.value / 100) * R).join(",")).join(" ");

  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[var(--theme-card)] p-5">
      <div className="text-[11px] font-semibold uppercase tracking-[.14em] text-slate-300">USER SKILLS</div>
      <div className="mt-3 flex justify-center">
        <svg viewBox="0 0 340 340" className="h-[300px] w-[300px]">
          {rings.map((f) => (
            <polygon
              key={f}
              points={ringPoints(f)}
              fill="none"
              stroke="rgba(100,116,139,0.35)"
              strokeWidth="1"
            />
          ))}
          {SKILLS.map((_, i) => {
            const [x, y] = pt(i, R);
            return (
              <line
                key={i}
                x1={CX}
                y1={CY}
                x2={x}
                y2={y}
                stroke="rgba(100,116,139,0.35)"
                strokeWidth="1"
              />
            );
          })}
          <polygon
            points={dataPoints}
            fill="rgba(244,63,94,0.32)"
            stroke="#fb7185"
            strokeWidth="1.5"
          />
          {SKILLS.map((s, i) => {
            const [x, y] = pt(i, R + 26);
            const anchor =
              Math.abs(x - CX) < 8 ? "middle" : x > CX ? "start" : "end";
            return (
              <text
                key={s.label}
                x={x}
                y={y}
                textAnchor={anchor}
                dominantBaseline="middle"
                fontSize="8.5"
                fill="rgb(148,163,184)"
              >
                {s.label}
              </text>
            );
          })}
        </svg>
      </div>
      <div className="mt-2 flex items-center justify-center gap-2 text-[10px] text-slate-400">
        <span className="inline-block h-2.5 w-2.5 rounded-sm bg-rose-400" />
        Skills
      </div>
    </div>
  );
}

export function EcosystemDashboard() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {TOP_STATS.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-white/[0.07] bg-[var(--theme-card)] p-4"
          >
            <div className="flex items-start justify-between">
              <div className="text-[10px] font-semibold uppercase tracking-[.14em] text-slate-400">
                {s.label}
              </div>
              <span className={`rounded-full p-2 ${s.iconBg} ${s.iconColor}`}>
                <s.icon size={14} />
              </span>
            </div>
            <div className="mt-3 text-2xl font-bold text-slate-100">{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <SkillsRadar />
        <BarList
          title="USER INDUSTRIES"
          data={USER_INDUSTRIES}
          barClass="bg-gradient-to-r from-orange-400 to-orange-300"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <BarList
          title="COMPANY INDUSTRIES"
          data={COMPANY_INDUSTRIES}
          barClass="bg-gradient-to-r from-indigo-500 to-blue-400"
        />
        <div className="hidden xl:block" />
      </div>
    </div>
  );
}