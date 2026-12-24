"use client";

import { useState } from "react";
import {
  Building2, Mail, Phone, ChevronDown, ChevronRight,
  CheckCircle2, XCircle, Car, Trophy, TrendingUp,
} from "lucide-react";
import { EcosystemDashboard } from "./EcosystemDashboard";

type ClientUnderInsurer = { name: string; jobs: number; sla: string; active: boolean };

type Insurer = {
  id: string;
  name: string;
  tier: "Blueprint" | "Sentinel" | "Command";
  mrr: number;
  jobsToday: number;
  sla: string;
  location: string;
  contact: { name: string; email: string; phone: string };
  theirClients: ClientUnderInsurer[];
};

type Application = {
  id: string;
  company: string;
  contactName: string;
  email: string;
  phone: string;
  submittedAt: string;
  location: string;
};

const INSURERS: Insurer[] = [
  {
    id: "ctnw",
    name: "Cape Town Nightworks",
    tier: "Command",
    mrr: 5996,
    jobsToday: 8,
    sla: "94.8%",
    location: "Cape Town",
    contact: { name: "Megan Jacobs", email: "megan@ctnightworks.co.za", phone: "+27 21 555 0184" },
    theirClients: [
      { name: "Camps Bay Body Corporate", jobs: 3, sla: "98.1%", active: true },
      { name: "Gardens Residential Estate", jobs: 2, sla: "95.4%", active: true },
      { name: "Sea Point Serviced Apartments", jobs: 3, sla: "94.9%", active: true },
    ],
  },
  {
    id: "dmp",
    name: "Durban Metro Plumbing",
    tier: "Sentinel",
    mrr: 14800,
    jobsToday: 11,
    sla: "92.6%",
    location: "Durban",
    contact: { name: "Ravi Naidoo", email: "ravi@durbanmetro.co.za", phone: "+27 31 555 0199" },
    theirClients: [
      { name: "Umhlanga Ridge Body Corp", jobs: 4, sla: "91.0%", active: true },
      { name: "Berea Residential", jobs: 3, sla: "94.2%", active: true },
      { name: "Durban North Homes", jobs: 4, sla: "93.1%", active: true },
    ],
  },
  {
    id: "ami",
    name: "Ami Assist Demo Network",
    tier: "Command",
    mrr: 8200,
    jobsToday: 14,
    sla: "96.2%",
    location: "National",
    contact: { name: "Palesa Mokoena", email: "palesa@amiassist.co.za", phone: "+27 87 700 9695" },
    theirClients: [
      { name: "Ami Home Assist Panel", jobs: 6, sla: "97.0%", active: true },
      { name: "Ami Roadside Network", jobs: 5, sla: "95.8%", active: true },
      { name: "Ami Commercial Lines", jobs: 3, sla: "94.9%", active: true },
    ],
  },
  {
    id: "hollard",
    name: "Hollard Home Assist Demo",
    tier: "Sentinel",
    mrr: 3400,
    jobsToday: 5,
    sla: "91.4%",
    location: "National",
    contact: { name: "Lindiwe Dube", email: "mypolicyclaims@hollard.co.za", phone: "0800 935 465" },
    theirClients: [
      { name: "Hollard Home Assist — Gauteng", jobs: 3, sla: "92.3%", active: true },
      { name: "Hollard Home Assist — KZN", jobs: 2, sla: "90.1%", active: true },
    ],
  },
  {
    id: "jhb",
    name: "Joburg Pro Assist",
    tier: "Blueprint",
    mrr: 1800,
    jobsToday: 4,
    sla: "78.3%",
    location: "Johannesburg",
    contact: { name: "Zodwa Khumalo", email: "zodwa@joburgpro.co.za", phone: "+27 11 555 0144" },
    theirClients: [
      { name: "Soweto Rapid Fix Panel", jobs: 2, sla: "74.0%", active: true },
      { name: "Kempton Residential", jobs: 2, sla: "82.0%", active: true },
    ],
  },
  {
    id: "sanlam",
    name: "Sanlam Enterprise Network",
    tier: "Command",
    mrr: 45600,
    jobsToday: 27,
    sla: "98.7%",
    location: "Gauteng",
    contact: { name: "Dumisani Nkosi", email: "dumisani.nkosi@sanlam.co.za", phone: "+27 21 947 9111" },
    theirClients: [
      { name: "Sanlam Home Assist", jobs: 12, sla: "99.1%", active: true },
      { name: "Sanlam Commercial Lines", jobs: 9, sla: "98.4%", active: true },
      { name: "Sanlam Roadside", jobs: 6, sla: "98.2%", active: true },
    ],
  },
];

const APPLICATIONS: Application[] = [
  { id: "B-001", company: "Umhlanga Plumbing Co", contactName: "Sipho Ndlovu", email: "sipho@umhlangaplumbing.co.za", phone: "+27 82 555 0101", submittedAt: "2h ago", location: "Umhlanga, KZN" },
  { id: "B-002", company: "FixIt Brothers", contactName: "Thabo Mokoena", email: "hello@fixitbrothers.co.za", phone: "+27 83 555 0102", submittedAt: "4h ago", location: "Sandton, GP" },
  { id: "B-003", company: "Northern Suburbs Electrical", contactName: "Lerato Dlamini", email: "info@nselec.co.za", phone: "+27 84 555 0103", submittedAt: "6h ago", location: "Bellville, WC" },
  { id: "B-004", company: "Durban Deep Trades", contactName: "Riaan van der Merwe", email: "riaan@ddtrades.co.za", phone: "+27 85 555 0104", submittedAt: "9h ago", location: "Pinetown, KZN" },
  { id: "B-005", company: "Cape Peninsula Plumbing", contactName: "Zanele Mokoena", email: "zanele@cpplumbing.co.za", phone: "+27 86 555 0105", submittedAt: "1d ago", location: "Constantia, WC" },
  { id: "B-006", company: "Gauteng Geyser Experts", contactName: "Johan Botha", email: "johan@gge.co.za", phone: "+27 87 555 0106", submittedAt: "1d ago", location: "Centurion, GP" },
  { id: "B-007", company: "Coastal Home Assist", contactName: "Nandi Khumalo", email: "nandi@cha.co.za", phone: "+27 88 555 0107", submittedAt: "2d ago", location: "Ballito, KZN" },
  { id: "B-008", company: "Soweto Rapid Fix", contactName: "Tumelo Sithole", email: "tumelo@srf.co.za", phone: "+27 89 555 0108", submittedAt: "2d ago", location: "Soweto, GP" },
  { id: "B-009", company: "Pretoria Pro Plumbers", contactName: "Andries Pretorius", email: "andries@ppp.co.za", phone: "+27 82 555 0109", submittedAt: "3d ago", location: "Pretoria, GP" },
  { id: "B-010", company: "Port Elizabeth Plumbworks", contactName: "Noluvuyo Mbeki", email: "noluvuyo@peplumb.co.za", phone: "+27 83 555 0110", submittedAt: "3d ago", location: "Gqeberha, EC" },
];

const FOUNDER_GOAL = {
  name: "Renault Megane RS 300 Trophy",
  price: 449900,
  saved: 0,
  finance: "R9,364 / month · 60 months",
  meta: "2020 · 44,632 km · Richmond (WC)",
};

export function FounderGodView() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [apps, setApps] = useState<Application[]>(APPLICATIONS);

  function dismiss(id: string) {
    setApps((a) => a.filter((x) => x.id !== id));
  }

  const totalMrr = INSURERS.reduce((s, i) => s + i.mrr, 0);
  const totalClients = INSURERS.reduce((s, i) => s + i.theirClients.length, 0);
  const totalJobs = INSURERS.reduce((s, i) => s + i.jobsToday, 0);

  const rev = Array.from({ length: 30 }, (_, i) => {
    const base = 1900 + i * 18;
    const wobble = Math.sin(i * 0.7) * 220 + Math.cos(i * 1.3) * 140;
    return Math.max(600, Math.round(base + wobble));
  });
  const maxRev = Math.max(...rev);
  const total30 = rev.reduce((s, x) => s + x, 0);

  const goalPct = Math.min(100, Math.round((FOUNDER_GOAL.saved / FOUNDER_GOAL.price) * 100));
  const remaining = FOUNDER_GOAL.price - FOUNDER_GOAL.saved;
  const monthsToGoal = Math.max(1, Math.ceil(remaining / (totalMrr * 0.15)));

  return (
    <div className="space-y-6">
      {/* Founder God Stats */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div className="rounded-2xl border border-cyan-300/15 bg-[var(--theme-card)] p-4">
          <div className="text-xs text-slate-400">Insurers on platform</div>
          <div className="mt-3 text-3xl font-semibold text-slate-100">{INSURERS.length}</div>
        </div>
        <div className="rounded-2xl border border-cyan-300/15 bg-[var(--theme-card)] p-4">
          <div className="text-xs text-slate-400">Their clients</div>
          <div className="mt-3 text-3xl font-semibold text-slate-100">{totalClients}</div>
        </div>
        <div className="rounded-2xl border border-cyan-300/15 bg-[var(--theme-card)] p-4">
          <div className="text-xs text-slate-400">Platform MRR</div>
          <div className="mt-3 text-3xl font-semibold text-emerald-300">R{totalMrr.toLocaleString()}</div>
        </div>
        <div className="rounded-2xl border border-cyan-300/15 bg-[var(--theme-card)] p-4">
          <div className="text-xs text-slate-400">Jobs today</div>
          <div className="mt-3 text-3xl font-semibold text-slate-100">{totalJobs}</div>
        </div>
      </div>

      {/* NEW: Ecosystem Analytics Dashboard */}
      <EcosystemDashboard />

      {/* Milestone + Revenue timeline */}
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="rounded-2xl border border-violet-300/20 bg-[var(--theme-card)] p-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[.15em] text-violet-300">
                <Trophy size={12} /> Founder milestone
              </div>
              <div className="mt-2 text-base font-semibold text-slate-100">{FOUNDER_GOAL.name}</div>
              <div className="mt-1 text-[11px] text-slate-500">{FOUNDER_GOAL.meta}</div>
            </div>
            <span className="rounded-xl bg-violet-300/10 p-3 text-violet-300"><Car size={20} /></span>
          </div>

          <div className="mt-5 flex items-end justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-slate-500">Saved so far</div>
              <div className="mt-1 text-2xl font-bold text-slate-100">R{FOUNDER_GOAL.saved.toLocaleString()}</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wider text-slate-500">Target</div>
              <div className="mt-1 text-sm font-semibold text-slate-200">R{FOUNDER_GOAL.price.toLocaleString()}</div>
            </div>
          </div>

          <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-black/10">
            <div className="h-full rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400" style={{ width: `${goalPct}%` }} />
          </div>
          <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
            <span>{goalPct}% funded</span>
            <span>R{remaining.toLocaleString()} to go</span>
          </div>

          <div className="mt-4 rounded-lg border border-white/[0.06] bg-black/10 px-3 py-2 text-[10px] text-slate-400">
            At 15% MRR reinvestment (R{Math.round(totalMrr * 0.15).toLocaleString()}/mo): ~{monthsToGoal} months to goal. Finance option: {FOUNDER_GOAL.finance}.
          </div>
        </div>

        <div className="rounded-2xl border border-cyan-300/15 bg-[var(--theme-card)] p-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[.15em] text-cyan-300">
                <TrendingUp size={12} /> Revenue — last 30 days
              </div>
              <div className="mt-2 text-base font-semibold text-slate-100">Platform revenue trend</div>
              <div className="mt-1 text-[11px] text-slate-500">Demo projection · daily blended across all insurers and their clients</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-wider text-slate-500">30-day total</div>
              <div className="mt-1 text-lg font-bold text-emerald-300">R{total30.toLocaleString()}</div>
            </div>
          </div>

          <div className="mt-6 flex h-40 items-end gap-[3px]">
            {rev.map((v, i) => (
              <div key={i} className="group relative flex-1">
                <div
                  className="w-full rounded-sm bg-gradient-to-t from-cyan-400/40 to-cyan-300"
                  style={{ height: `${(v / maxRev) * 100}%` }}
                />
                <div className="pointer-events-none absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-black/80 px-2 py-1 font-mono text-[9px] text-cyan-200 group-hover:block">
                  Day {i + 1}: R{v.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between text-[10px] text-slate-600">
            <span>30 days ago</span>
            <span>Today</span>
          </div>
        </div>
      </div>

      {/* Insurers list with drill-down */}
      <div>
        <div className="mb-3 text-lg font-semibold text-slate-100">All clients on Aurora</div>
        <div className="space-y-2">
          {INSURERS.map((ins) => {
            const isOpen = expanded === ins.id;
            return (
              <div key={ins.id} className="overflow-hidden rounded-2xl border border-cyan-300/15 bg-[var(--theme-card)]">
                <button
                  onClick={() => setExpanded(isOpen ? null : ins.id)}
                  className="flex w-full items-center justify-between p-4 text-left hover:bg-white/[0.02]"
                >
                  <div className="flex items-center gap-3">
                    {isOpen ? <ChevronDown size={16} className="text-cyan-300" /> : <ChevronRight size={16} className="text-slate-500" />}
                    <Building2 size={16} className="text-cyan-300" />
                    <div>
                      <div className="text-sm font-semibold text-slate-100">{ins.name}</div>
                      <div className="mt-0.5 text-[10px] text-slate-500">{ins.location} · {ins.theirClients.length} clients · {ins.jobsToday} jobs today</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="rounded-md border border-violet-300/20 bg-violet-300/[0.06] px-2 py-1 text-[10px] text-violet-200">{ins.tier}</span>
                    <span className="font-mono text-sm text-emerald-300">R{ins.mrr.toLocaleString()}</span>
                    <span className="font-mono text-xs text-slate-400">{ins.sla}</span>
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-white/[0.06] bg-black/20 p-4">
                    <div className="mb-3 flex flex-wrap gap-2 text-[10px]">
                      <a href={`mailto:${ins.contact.email}`} className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-300/20 bg-cyan-300/[0.04] px-2.5 py-1.5 text-cyan-200 hover:bg-cyan-300/[0.08]">
                        <Mail size={11} /> {ins.contact.email}
                      </a>
                      <a href={`tel:${ins.contact.phone}`} className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-300/20 bg-cyan-300/[0.04] px-2.5 py-1.5 text-cyan-200 hover:bg-cyan-300/[0.08]">
                        <Phone size={11} /> {ins.contact.phone}
                      </a>
                    </div>

                    <div className="mb-2 text-[10px] uppercase tracking-[.14em] text-slate-500">Their clients — you can see everything</div>
                    <div className="space-y-1.5">
                      {ins.theirClients.map((c) => (
                        <div key={c.name} className="flex items-center justify-between rounded-lg border border-white/[0.05] bg-black/20 px-3 py-2 text-xs">
                          <div className="flex items-center gap-2">
                            <span className={`h-1.5 w-1.5 rounded-full ${c.active ? "bg-emerald-400" : "bg-slate-600"}`} />
                            <span className="text-slate-200">{c.name}</span>
                          </div>
                          <div className="flex items-center gap-3 text-[10px] text-slate-500">
                            <span>{c.jobs} jobs</span>
                            <span className="font-mono text-slate-400">{c.sla}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* New business applications */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <div className="text-lg font-semibold text-slate-100">New business applications</div>
          <span className="rounded-full bg-cyan-300/10 px-2 py-1 font-mono text-[10px] text-cyan-200">{apps.length} pending</span>
        </div>
        <div className="space-y-2">
          {apps.length === 0 && (
            <div className="rounded-2xl border border-white/[0.06] bg-black/10 p-6 text-center text-xs text-slate-500">
              All applications reviewed. Nothing pending.
            </div>
          )}
          {apps.map((app) => (
            <div key={app.id} className="rounded-2xl border border-white/[0.07] bg-[var(--theme-card)] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-slate-500">{app.id}</span>
                    <span className="text-sm font-semibold text-slate-100">{app.company}</span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    {app.contactName} · {app.location} · {app.submittedAt}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a href={`mailto:${app.email}?subject=Your%20Aurora%20application&body=Hi%20${app.contactName},%20thanks%20for%20your%20interest%20in%20Aurora%20Technologies.%20Let's%20set%20up%20a%20call.`} className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-300/20 bg-cyan-300/[0.04] px-2.5 py-1.5 text-[10px] text-cyan-200 hover:bg-cyan-300/[0.08]">
                    <Mail size={11} /> Email
                  </a>
                  <a href={`tel:${app.phone}`} className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-300/20 bg-cyan-300/[0.04] px-2.5 py-1.5 text-[10px] text-cyan-200 hover:bg-cyan-300/[0.08]">
                    <Phone size={11} /> Call
                  </a>
                  <button onClick={() => dismiss(app.id)} className="inline-flex items-center gap-1 rounded-lg border border-emerald-300/20 bg-emerald-300/[0.06] px-2.5 py-1.5 text-[10px] text-emerald-200 hover:bg-emerald-300/[0.12]">
                    <CheckCircle2 size={11} /> Approved
                  </button>
                  <button onClick={() => dismiss(app.id)} className="inline-flex items-center gap-1 rounded-lg border border-red-300/20 bg-red-300/[0.06] px-2.5 py-1.5 text-[10px] text-red-200 hover:bg-red-300/[0.12]">
                    <XCircle size={11} /> Decline
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}