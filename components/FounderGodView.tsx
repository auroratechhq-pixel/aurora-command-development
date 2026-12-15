"use client";

import { useState } from "react";
import { Building2, Mail, Phone, ChevronDown, ChevronRight, Plus, CheckCircle2, XCircle } from "lucide-react";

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
    jobsToday: 12,
    sla: "96.2%",
    location: "Cape Town",
    contact: { name: "Megan Jacobs", email: "megan@ctnightworks.co.za", phone: "+27 21 555 0184" },
    theirClients: [
      { name: "Camps Bay Body Corporate", jobs: 4, sla: "98.1%", active: true },
      { name: "Gardens Residential Estate", jobs: 3, sla: "95.4%", active: true },
      { name: "Sea Point Serviced Apartments", jobs: 5, sla: "94.9%", active: true },
    ],
  },
  {
    id: "dmp",
    name: "Durban Metro Plumbing",
    tier: "Sentinel",
    mrr: 2800,
    jobsToday: 8,
    sla: "92.6%",
    location: "Durban",
    contact: { name: "Sipho Ngcobo", email: "sipho@durbanmetro.co.za", phone: "+27 31 555 0199" },
    theirClients: [
      { name: "Umhlanga Ridge Body Corp", jobs: 3, sla: "91.0%", active: true },
      { name: "Berea Residential", jobs: 2, sla: "94.2%", active: true },
    ],
  },
  {
    id: "ami",
    name: "Ami Assist Demo Network",
    tier: "Command",
    mrr: 25000,
    jobsToday: 34,
    sla: "96.2%",
    location: "National",
    contact: { name: "Christelle Colman", email: "christelle@ami.co.za", phone: "+27 87 700 9695" },
    theirClients: [
      { name: "Ami Home Assist Panel", jobs: 18, sla: "97.0%", active: true },
      { name: "Ami Roadside Network", jobs: 9, sla: "95.8%", active: true },
      { name: "Ami Commercial Lines", jobs: 7, sla: "94.9%", active: true },
    ],
  },
  {
    id: "hollard",
    name: "Hollard Home Assist Demo",
    tier: "Sentinel",
    mrr: 12000,
    jobsToday: 11,
    sla: "91.4%",
    location: "National",
    contact: { name: "Hollard Claims Ops", email: "mypolicyclaims@hollard.co.za", phone: "0800 935 465" },
    theirClients: [
      { name: "Hollard Home Assist — Gauteng", jobs: 6, sla: "92.3%", active: true },
      { name: "Hollard Home Assist — KZN", jobs: 5, sla: "90.1%", active: true },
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

export function FounderGodView() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [apps, setApps] = useState<Application[]>(APPLICATIONS);

  function dismiss(id: string) {
    setApps((a) => a.filter((x) => x.id !== id));
  }

  const totalMrr = INSURERS.reduce((s, i) => s + i.mrr, 0);
  const totalClients = INSURERS.reduce((s, i) => s + i.theirClients.length, 0);
  const totalJobs = INSURERS.reduce((s, i) => s + i.jobsToday, 0);

  return (
    <div className="space-y-6">
      {/* Founder God Stats */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div className="rounded-2xl border border-cyan-300/15 bg-gradient-to-br from-[#0f172a]/95 to-[#0b1422]/90 p-4">
          <div className="text-xs text-slate-400">Insurers on platform</div>
          <div className="mt-3 text-3xl font-semibold text-slate-100">{INSURERS.length}</div>
        </div>
        <div className="rounded-2xl border border-cyan-300/15 bg-gradient-to-br from-[#0f172a]/95 to-[#0b1422]/90 p-4">
          <div className="text-xs text-slate-400">Their clients</div>
          <div className="mt-3 text-3xl font-semibold text-slate-100">{totalClients}</div>
        </div>
        <div className="rounded-2xl border border-cyan-300/15 bg-gradient-to-br from-[#0f172a]/95 to-[#0b1422]/90 p-4">
          <div className="text-xs text-slate-400">Platform MRR</div>
          <div className="mt-3 text-3xl font-semibold text-emerald-300">R{totalMrr.toLocaleString()}</div>
        </div>
        <div className="rounded-2xl border border-cyan-300/15 bg-gradient-to-br from-[#0f172a]/95 to-[#0b1422]/90 p-4">
          <div className="text-xs text-slate-400">Jobs today</div>
          <div className="mt-3 text-3xl font-semibold text-slate-100">{totalJobs}</div>
        </div>
      </div>

      {/* Insurers list with drill-down */}
      <div>
        <div className="mb-3 text-lg font-semibold text-slate-100">All clients on Aurora</div>
        <div className="space-y-2">
          {INSURERS.map((ins) => {
            const isOpen = expanded === ins.id;
            return (
              <div key={ins.id} className="overflow-hidden rounded-2xl border border-cyan-300/15 bg-gradient-to-br from-[#0f172a]/95 to-[#0b1422]/90">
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
            <div key={app.id} className="rounded-2xl border border-white/[0.07] bg-gradient-to-br from-[#0f172a]/95 to-[#0b1422]/90 p-4">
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