"use client";

import { JarvisCore } from "../components/JarvisCore";
import { PhotoAnalysis } from "../components/PhotoAnalysis";
import { FounderGodView } from "../components/FounderGodView";
import { Notifications } from "../components/Notifications";
import { AuroraBot } from "../components/AuroraBot";
import { JobMap } from "../components/JobMap";
import { TeamSettings } from "../components/TeamSettings";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  LayoutDashboard, LifeBuoy, BriefcaseBusiness, Sparkles, Network, BarChart3,
  CreditCard, Settings, Plus, ArrowRight, ArrowLeft, Check, CheckCircle2,
  Clock3, MapPin, Shield, ShieldAlert, Zap, Radio, MessageSquare,
  Building2, Activity, FileText, Headphones, Phone, ChevronLeft, ChevronRight,
  ChevronDown, Bell, Search, Menu, X, MoreHorizontal,
  Sun, Moon, Monitor, LogOut,
} from "lucide-react";
import {
  triage, type IssueType, type PropertyType, type CustomerType,
} from "../lib/triage";

type Screen =
  | "Overview"
  | "Customer Intake"
  | "Technician View"
  | "Jarvis"
  | "Super Admin"
  | "Founder View"
  | "Pricing"
  | "Settings";

type JobStatus = "Dispatched" | "Accepted" | "En route" | "Resolved";
type Role = "founder" | "insurer" | "technician" | "customer";

type Job = {
  id: string;
  title: string;
  issueType: IssueType;
  suburb: string;
  address: string;
  technician: string;
  elapsed: string;
  status: JobStatus;
  priority: number;
  propertyType: PropertyType;
  customerType: CustomerType;
};

type Technician = { name: string; trade: string; area: string; status: string; initials: string };
type TenantKpis = { onDuty: string; avgResponse: string; sla: string; slaChange: string };
type TenantScenario = { status: "normal" | "elevated" | "incident"; queueDepth: number; lastIncident: string };
type TenantPortfolio = { mrr: number; growth: number; churnRisk: number; totalJobs: number; avgResolution: string };

const TENANTS = [
  { name: "Cape Town Nightworks", tier: "Command", status: "Active", sla: "94.8%" },
  { name: "Durban Metro Plumbing", tier: "Sentinel", status: "Active", sla: "92.6%" },
  { name: "Ami Assist Demo Network", tier: "Command", status: "Active", sla: "96.2%" },
  { name: "Hollard Home Assist Demo", tier: "Sentinel", status: "Active", sla: "91.4%" },
  { name: "Joburg Pro Assist", tier: "Blueprint", status: "Trial", sla: "78.3%" },
  { name: "Sanlam Enterprise Network", tier: "Command", status: "Active", sla: "98.7%" },
];

const INITIAL_JOBS: Job[] = [
  { id: "AUR-2841", title: "Geyser burst — active leak", issueType: "geyser_burst", suburb: "Gardens, Cape Town", address: "14 Kloof Street, Gardens, Cape Town", technician: "Sipho Mbeki", elapsed: "22 min ago", status: "Accepted", priority: 91, propertyType: "residential", customerType: "insurer_panel" },
  { id: "AUR-2839", title: "DB board fault, no power", issueType: "db_board_fault", suburb: "Umgeni, Durban", address: "7 Umgeni Road, Durban", technician: "Thabo Nkosi", elapsed: "6 min ago", status: "En route", priority: 84, propertyType: "commercial", customerType: "returning" },
  { id: "AUR-2828", title: "Burst pipe — kitchen", issueType: "burst_pipe", suburb: "Rosebank, Johannesburg", address: "22 Oxford Road, Rosebank", technician: "Lerato Dlamini", elapsed: "1h ago", status: "Resolved", priority: 62, propertyType: "residential", customerType: "new" },
  { id: "AUR-2844", title: "Geyser not heating", issueType: "geyser_not_heating", suburb: "Sea Point, Cape Town", address: "31 Regent Road, Sea Point", technician: "Unassigned", elapsed: "3 min ago", status: "Dispatched", priority: 58, propertyType: "body_corporate", customerType: "insurer_panel" },
  { id: "AUR-2845", title: "Electrical fault — partial power", issueType: "electrical_partial", suburb: "Berea, Durban", address: "21 Currie Road, Berea", technician: "Thabo Nkosi", elapsed: "14 min ago", status: "Accepted", priority: 54, propertyType: "residential", customerType: "returning" },
];

const DURBAN_JOBS: Job[] = [
  { id: "DBN-4410", title: "Burst pipe — kitchen ceiling", issueType: "burst_pipe", suburb: "Berea, Durban", address: "21 Currie Road, Berea, Durban", technician: "Sipho Ngcobo", elapsed: "8 min ago", status: "Dispatched", priority: 76, propertyType: "residential", customerType: "insurer_panel" },
  { id: "DBN-4409", title: "DB board fault — no power", issueType: "db_board_fault", suburb: "Umhlanga, Durban", address: "48 Lagoon Drive, Umhlanga", technician: "Thabo Nkosi", elapsed: "22 min ago", status: "Accepted", priority: 88, propertyType: "commercial", customerType: "returning" },
  { id: "DBN-4407", title: "Geyser leak — slow drip", issueType: "geyser_not_heating", suburb: "Durban North", address: "7 Langeberg Rd, Durban North", technician: "Unassigned", elapsed: "45 min ago", status: "Dispatched", priority: 51, propertyType: "residential", customerType: "new" },
  { id: "DBN-4403", title: "Geyser burst — flat roof", issueType: "geyser_burst", suburb: "Pinetown, Durban", address: "12 Josiah Gumede Rd, Pinetown", technician: "Sipho Ngcobo", elapsed: "1h ago", status: "Resolved", priority: 93, propertyType: "residential", customerType: "insurer_panel" },
];

const AMI_JOBS: Job[] = [
  { id: "AMI-8821", title: "Geyser burst — active flood", issueType: "geyser_burst", suburb: "Sandton, GP", address: "12 Rivonia Road, Sandton", technician: "Lerato Dlamini", elapsed: "4 min ago", status: "En route", priority: 94, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "AMI-8819", title: "Locksmith — keys locked in car", issueType: "routine", suburb: "Rosebank, GP", address: "50 Oxford Road, Rosebank", technician: "Thabo Nkosi", elapsed: "12 min ago", status: "Accepted", priority: 68, propertyType: "residential", customerType: "insurer_panel" },
  { id: "AMI-8817", title: "Electrical fault — partial outage", issueType: "electrical_partial", suburb: "Pretoria CBD", address: "44 Church Street, Pretoria CBD", technician: "Sipho Mbeki", elapsed: "33 min ago", status: "Resolved", priority: 47, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "AMI-8812", title: "HVAC not cooling — boardroom", issueType: "electrical_partial", suburb: "Midrand, GP", address: "9 Richards Drive, Midrand", technician: "Zanele Mokoena", elapsed: "1h ago", status: "Resolved", priority: 55, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "AMI-8805", title: "Burst pipe — retail backroom", issueType: "burst_pipe", suburb: "Centurion, GP", address: "3 John Vorster Drive, Centurion", technician: "Lerato Dlamini", elapsed: "2h ago", status: "Resolved", priority: 72, propertyType: "commercial", customerType: "insurer_panel" },
];

const HOLLARD_JOBS: Job[] = [
  { id: "HOL-3301", title: "Burst geyser — ceiling damage", issueType: "geyser_burst", suburb: "Cape Town CBD", address: "1 Adderley Street, Cape Town", technician: "Sipho Mbeki", elapsed: "6 min ago", status: "Accepted", priority: 89, propertyType: "body_corporate", customerType: "insurer_panel" },
  { id: "HOL-3298", title: "Pipe burst — garden line", issueType: "burst_pipe", suburb: "Constantia, WC", address: "12 Spaanschemat River Rd, Constantia", technician: "Lerato Dlamini", elapsed: "18 min ago", status: "Dispatched", priority: 71, propertyType: "residential", customerType: "returning" },
  { id: "HOL-3295", title: "Geyser fault — no hot water", issueType: "geyser_not_heating", suburb: "Bellville, WC", address: "7 Voortrekker Rd, Bellville", technician: "Unassigned", elapsed: "40 min ago", status: "Dispatched", priority: 55, propertyType: "residential", customerType: "insurer_panel" },
];

const JOBURG_JOBS: Job[] = [
  { id: "JHB-1102", title: "Burst pipe — apartment block", issueType: "burst_pipe", suburb: "Soweto, GP", address: "12 Vilakazi Street, Soweto", technician: "Bongani Mthembu", elapsed: "2h ago", status: "Dispatched", priority: 78, propertyType: "body_corporate", customerType: "new" },
  { id: "JHB-1101", title: "Electrical fault — no power", issueType: "electrical_partial", suburb: "Kempton Park", address: "9 CR Swart Drive, Kempton Park", technician: "Pieter Botha", elapsed: "3h ago", status: "En route", priority: 71, propertyType: "residential", customerType: "new" },
  { id: "JHB-1099", title: "Geyser leak — slow drip", issueType: "geyser_not_heating", suburb: "Roodepoort", address: "7 Main Reef Road, Roodepoort", technician: "Bongani Mthembu", elapsed: "4h ago", status: "Accepted", priority: 55, propertyType: "residential", customerType: "new" },
  { id: "JHB-1098", title: "Geyser burst — active leak", issueType: "geyser_burst", suburb: "Bedfordview", address: "22 Van Buuren Road, Bedfordview", technician: "Pieter Botha", elapsed: "5h ago", status: "Dispatched", priority: 82, propertyType: "residential", customerType: "new" },
];

const SANLAM_JOBS: Job[] = [
  { id: "SLM-7712", title: "Geyser burst — active flood", issueType: "geyser_burst", suburb: "Sandton, GP", address: "15 Alice Lane, Sandton", technician: "Mandla Zulu", elapsed: "2 min ago", status: "Accepted", priority: 94, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "SLM-7711", title: "DB board fault — no power", issueType: "db_board_fault", suburb: "Rosebank, GP", address: "50 Oxford Road, Rosebank", technician: "Kgosi Moyo", elapsed: "8 min ago", status: "En route", priority: 88, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "SLM-7710", title: "Burst pipe — office kitchen", issueType: "burst_pipe", suburb: "Midrand, GP", address: "9 Richards Drive, Midrand", technician: "Thabo Sithole", elapsed: "12 min ago", status: "Resolved", priority: 68, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "SLM-7709", title: "HVAC not cooling", issueType: "electrical_partial", suburb: "Pretoria CBD", address: "44 Church Street, Pretoria", technician: "Naledi Dube", elapsed: "25 min ago", status: "Resolved", priority: 51, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "SLM-7708", title: "Geyser not heating", issueType: "geyser_not_heating", suburb: "Fourways, GP", address: "3 Witkoppen Road, Fourways", technician: "Reabetswe Mogale", elapsed: "40 min ago", status: "Resolved", priority: 62, propertyType: "residential", customerType: "insurer_panel" },
  { id: "SLM-7707", title: "Burst pipe — retail backroom", issueType: "burst_pipe", suburb: "Soweto, GP", address: "12 Vilakazi Street, Soweto", technician: "Sizwe Ndlovu", elapsed: "1h ago", status: "Resolved", priority: 74, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "SLM-7706", title: "Electrical fault — partial power", issueType: "electrical_partial", suburb: "Krugersdorp, GP", address: "7 Voortrekker Road, Krugersdorp", technician: "Lebo Mahlangu", elapsed: "1h ago", status: "Resolved", priority: 66, propertyType: "residential", customerType: "insurer_panel" },
];

const TENANT_DATA: Record<string, {
  jobs: Job[]; kpis: TenantKpis; technicians: Technician[]; insurerAdmin: { name: string; title: string; initials: string };
  region: string; scenario: TenantScenario; portfolio: TenantPortfolio;
}> = {
  "Cape Town Nightworks": {
    jobs: INITIAL_JOBS,
    kpis: { onDuty: "03 / 04", avgResponse: "18m", sla: "94.8%", slaChange: "+2.3% this month" },
    technicians: [
      { name: "Sipho Mbeki", trade: "Plumbing", area: "Gardens · City Bowl", status: "On duty", initials: "SM" },
      { name: "Thabo Nkosi", trade: "Electrical", area: "Claremont · Rondebosch", status: "On job", initials: "TN" },
      { name: "Lerato Dlamini", trade: "Plumbing", area: "Sea Point · Green Point", status: "On duty", initials: "LD" },
      { name: "Zanele Mokoena", trade: "HVAC", area: "V&A Waterfront", status: "Off duty", initials: "ZM" },
    ],
    insurerAdmin: { name: "Megan Jacobs", title: "Operations · Cape Town Nightworks", initials: "MJ" },
    region: "Cape Town",
    scenario: { status: "normal", queueDepth: 12, lastIncident: "None in the last 30 days" },
    portfolio: { mrr: 5996, growth: 8.4, churnRisk: 2.1, totalJobs: 8, avgResolution: "18m" },
  },
  "Durban Metro Plumbing": {
    jobs: DURBAN_JOBS,
    kpis: { onDuty: "02 / 03", avgResponse: "24m", sla: "92.6%", slaChange: "+0.8% this month" },
    technicians: [
      { name: "Sipho Ngcobo", trade: "Plumbing", area: "Berea · Musgrave", status: "On duty", initials: "SN" },
      { name: "Thabo Nkosi", trade: "Electrical", area: "Umhlanga · La Lucia", status: "On job", initials: "TN" },
      { name: "Naledi Khumalo", trade: "Plumbing", area: "Durban North", status: "Off duty", initials: "NK" },
    ],
    insurerAdmin: { name: "Ravi Naidoo", title: "Operations · Durban Metro Plumbing", initials: "RN" },
    region: "Durban",
    scenario: { status: "elevated", queueDepth: 27, lastIncident: "WhatsApp delivery lag — 4 min delay, resolved" },
    portfolio: { mrr: 14800, growth: 4.2, churnRisk: 5.4, totalJobs: 11, avgResolution: "24m" },
  },
  "Ami Assist Demo Network": {
    jobs: AMI_JOBS,
    kpis: { onDuty: "04 / 04", avgResponse: "14m", sla: "96.2%", slaChange: "+3.1% this month" },
    technicians: [
      { name: "Lerato Dlamini", trade: "Plumbing", area: "Sandton · Bryanston", status: "On duty", initials: "LD" },
      { name: "Thabo Nkosi", trade: "Electrical", area: "Rosebank · Parktown", status: "On job", initials: "TN" },
      { name: "Sipho Mbeki", trade: "Plumbing", area: "Midrand · Centurion", status: "On duty", initials: "SM" },
      { name: "Zanele Mokoena", trade: "HVAC", area: "Pretoria CBD", status: "On duty", initials: "ZM" },
    ],
    insurerAdmin: { name: "Palesa Mokoena", title: "Operations · Ami Assist", initials: "PM" },
    region: "Gauteng",
    scenario: { status: "normal", queueDepth: 8, lastIncident: "None in the last 30 days" },
    portfolio: { mrr: 8200, growth: 12.1, churnRisk: 1.2, totalJobs: 14, avgResolution: "14m" },
  },
  "Hollard Home Assist Demo": {
    jobs: HOLLARD_JOBS,
    kpis: { onDuty: "02 / 03", avgResponse: "28m", sla: "91.4%", slaChange: "-1.2% this month" },
    technicians: [
      { name: "Sipho Mbeki", trade: "Plumbing", area: "Cape Town CBD", status: "On duty", initials: "SM" },
      { name: "Lerato Dlamini", trade: "Plumbing", area: "Constantia · Tokai", status: "On job", initials: "LD" },
      { name: "Ruan van der Merwe", trade: "Electrical", area: "Bellville · Durbanville", status: "Off duty", initials: "RM" },
    ],
    insurerAdmin: { name: "Lindiwe Dube", title: "Operations · Hollard Home Assist", initials: "LD" },
    region: "Western Cape",
    scenario: { status: "incident", queueDepth: 41, lastIncident: "SLA breach on HOL-3295 — response 42m vs 30m target" },
    portfolio: { mrr: 3400, growth: -2.8, churnRisk: 11.7, totalJobs: 5, avgResolution: "28m" },
  },
  "Joburg Pro Assist": {
    jobs: JOBURG_JOBS,
    kpis: { onDuty: "01 / 02", avgResponse: "47m", sla: "78.3%", slaChange: "-9.1% this month" },
    technicians: [
      { name: "Bongani Mthembu", trade: "Plumbing", area: "Soweto · Roodepoort", status: "Off duty", initials: "BM" },
      { name: "Pieter Botha", trade: "Electrical", area: "Kempton Park · Bedfordview", status: "On job", initials: "PB" },
    ],
    insurerAdmin: { name: "Zodwa Khumalo", title: "Operations · Joburg Pro Assist", initials: "ZK" },
    region: "Johannesburg",
    scenario: { status: "incident", queueDepth: 63, lastIncident: "Multiple SLA breaches — 3 jobs over 90min without acceptance" },
    portfolio: { mrr: 1800, growth: -15.4, churnRisk: 28.4, totalJobs: 4, avgResolution: "47m" },
  },
  "Sanlam Enterprise Network": {
    jobs: SANLAM_JOBS,
    kpis: { onDuty: "06 / 08", avgResponse: "11m", sla: "98.7%", slaChange: "+1.4% this month" },
    technicians: [
      { name: "Mandla Zulu", trade: "Plumbing", area: "Sandton · Bryanston", status: "On duty", initials: "MZ" },
      { name: "Kgosi Moyo", trade: "Electrical", area: "Rosebank · Parktown", status: "On duty", initials: "KM" },
      { name: "Thabo Sithole", trade: "Plumbing", area: "Midrand · Centurion", status: "On job", initials: "TS" },
      { name: "Naledi Dube", trade: "HVAC", area: "Pretoria CBD", status: "On duty", initials: "ND" },
      { name: "Reabetswe Mogale", trade: "Plumbing", area: "Fourways · Lanseria", status: "On duty", initials: "RM" },
      { name: "Sizwe Ndlovu", trade: "Electrical", area: "Soweto · Alexandra", status: "On job", initials: "SN" },
      { name: "Johan Pretorius", trade: "HVAC", area: "Vereeniging · Vanderbijlpark", status: "Off duty", initials: "JP" },
      { name: "Lebo Mahlangu", trade: "Plumbing", area: "Krugersdorp · Roodepoort", status: "On duty", initials: "LM" },
    ],
    insurerAdmin: { name: "Dumisani Nkosi", title: "Operations Director · Sanlam", initials: "DN" },
    region: "Gauteng",
    scenario: { status: "normal", queueDepth: 45, lastIncident: "Enterprise SLA · all nominal" },
    portfolio: { mrr: 45600, growth: 22.8, churnRisk: 0.8, totalJobs: 27, avgResolution: "11m" },
  },
};

const NAV_ITEMS: { label: Screen; icon: typeof LayoutDashboard; group?: string }[] = [
  { label: "Overview", icon: LayoutDashboard, group: "WORKSPACE" },
  { label: "Customer Intake", icon: LifeBuoy },
  { label: "Technician View", icon: BriefcaseBusiness },
  { label: "Jarvis", icon: Sparkles, group: "INTELLIGENCE" },
  { label: "Super Admin", icon: Network, group: "PLATFORM" },
  { label: "Founder View", icon: BarChart3 },
  { label: "Pricing", icon: CreditCard, group: "ACCOUNT" },
  { label: "Settings", icon: Settings },
];

const ROLE_NAV: Record<Role, Screen[]> = {
  founder: ["Overview", "Customer Intake", "Technician View", "Jarvis", "Super Admin", "Founder View", "Pricing", "Settings"],
  insurer: ["Overview", "Customer Intake", "Technician View", "Jarvis", "Super Admin", "Settings"],
  technician: ["Technician View", "Jarvis", "Settings"],
  customer: ["Customer Intake"],
};

const NAV_LABEL_OVERRIDE: Record<Role, Partial<Record<Screen, string>>> = {
  founder: {},
  insurer: { "Customer Intake": "Complaints" },
  technician: {},
  customer: { "Customer Intake": "Report Emergency" },
};

const ROLE_USER: Record<Role, { name: string; title: string; initials: string }> = {
  founder: { name: "Jonathan Kahutu", title: "Founder & CEO", initials: "JK" },
  insurer: { name: "Megan Jacobs", title: "Operations · Cape Town Nightworks", initials: "MJ" },
  technician: { name: "Sipho Mbeki", title: "Plumbing · City Bowl", initials: "SM" },
  customer: { name: "Nomsa Khumalo", title: "Policyholder", initials: "NK" },
};

const cn = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

function ThemeStyles() {
  return (
    <style>{`
      @keyframes spin-slow { to { transform: rotate(360deg); } }
      @keyframes wave { 0%,100% { transform: scaleY(.45); opacity: .55; } 50% { transform: scaleY(1); opacity: 1; } }
      .animate-spin-slow { animation: spin-slow 18s linear infinite; }
      .wave-bar { animation: wave 1s ease-in-out infinite; }
      .orb-glow { box-shadow: 0 0 36px rgba(0,229,255,.25), inset 0 0 35px rgba(0,229,255,.12); }

      :root, html[data-theme="dark"] {
        --theme-bg: #060b14;
        --theme-sidebar: #080f1c;
        --theme-header: #0b1422;
        --theme-card: #0f172a;
        --theme-input: #0a1321;
        --theme-drawer: #09111e;
      }
      html[data-theme="light"] {
        --theme-bg: #f1f5f9;
        --theme-sidebar: #ffffff;
        --theme-header: #ffffff;
        --theme-card: #ffffff;
        --theme-input: #ffffff;
        --theme-drawer: #ffffff;
      }

      html[data-theme="light"] .text-slate-50  { color: #0f172a !important; }
      html[data-theme="light"] .text-slate-100 { color: #0f172a !important; }
      html[data-theme="light"] .text-slate-200 { color: #1e293b !important; }
      html[data-theme="light"] .text-slate-300 { color: #334155 !important; }
      html[data-theme="light"] .text-slate-400 { color: #475569 !important; }
      html[data-theme="light"] .text-slate-500 { color: #64748b !important; }
      html[data-theme="light"] .text-slate-600 { color: #64748b !important; }
      html[data-theme="light"] .text-slate-700 { color: #94a3b8 !important; }

      html[data-theme="light"] .text-cyan-100    { color: #0e7490 !important; }
      html[data-theme="light"] .text-cyan-200    { color: #0e7490 !important; }
      html[data-theme="light"] .text-cyan-300    { color: #0891b2 !important; }
      html[data-theme="light"] .text-cyan-300\\/75 { color: rgba(8, 145, 178, 0.9) !important; }
      html[data-theme="light"] .text-emerald-200 { color: #059669 !important; }
      html[data-theme="light"] .text-emerald-300 { color: #059669 !important; }
      html[data-theme="light"] .text-amber-200   { color: #b45309 !important; }
      html[data-theme="light"] .text-amber-300   { color: #b45309 !important; }
      html[data-theme="light"] .text-red-200     { color: #dc2626 !important; }
      html[data-theme="light"] .text-red-300     { color: #dc2626 !important; }
      html[data-theme="light"] .text-violet-200  { color: #7c3aed !important; }
      html[data-theme="light"] .text-violet-300  { color: #7c3aed !important; }

      html[data-theme="light"] .bg-\\[\\#060b14\\]      { background-color: #f1f5f9 !important; }
      html[data-theme="light"] .bg-\\[\\#060b14\\]\\/90 { background-color: rgba(255,255,255,0.92) !important; }
      html[data-theme="light"] .bg-\\[\\#080f1c\\]      { background-color: #ffffff !important; }
      html[data-theme="light"] .bg-\\[\\#0b1422\\]      { background-color: #ffffff !important; }
      html[data-theme="light"] .bg-\\[\\#0a1321\\]      { background-color: #ffffff !important; }
      html[data-theme="light"] .bg-\\[\\#09111e\\]      { background-color: #ffffff !important; }
      html[data-theme="light"] .bg-\\[\\#0d1727\\]      { background-color: #ffffff !important; }
      html[data-theme="light"] .bg-\\[\\#0f1c2b\\]      { background-color: #ffffff !important; }

      html[data-theme="light"] .bg-white\\/\\[0\\.02\\]  { background-color: rgba(15,23,42,0.03) !important; }
      html[data-theme="light"] .bg-white\\/\\[0\\.025\\] { background-color: rgba(15,23,42,0.04) !important; }
      html[data-theme="light"] .bg-white\\/\\[0\\.035\\] { background-color: rgba(15,23,42,0.05) !important; }
      html[data-theme="light"] .bg-white\\/\\[0\\.04\\]  { background-color: rgba(15,23,42,0.06) !important; }
      html[data-theme="light"] .bg-white\\/\\[0\\.05\\]  { background-color: rgba(15,23,42,0.07) !important; }
      html[data-theme="light"] .bg-black\\/10           { background-color: rgba(15,23,42,0.04) !important; }
      html[data-theme="light"] .bg-black\\/20           { background-color: rgba(15,23,42,0.06) !important; }
      html[data-theme="light"] .bg-black\\/55           { background-color: rgba(15,23,42,0.45) !important; }

      html[data-theme="light"] .border-white\\/\\[0\\.05\\] { border-color: rgba(15,23,42,0.07) !important; }
      html[data-theme="light"] .border-white\\/\\[0\\.06\\] { border-color: rgba(15,23,42,0.09) !important; }
      html[data-theme="light"] .border-white\\/\\[0\\.07\\] { border-color: rgba(15,23,42,0.11) !important; }
      html[data-theme="light"] .border-white\\/\\[0\\.08\\] { border-color: rgba(15,23,42,0.13) !important; }
      html[data-theme="light"] .divide-white\\/\\[0\\.045\\] > * + * { border-color: rgba(15,23,42,0.07) !important; }

      html[data-theme="light"] .hover\\:bg-white\\/\\[0\\.02\\]:hover  { background-color: rgba(15,23,42,0.03) !important; }
      html[data-theme="light"] .hover\\:bg-white\\/\\[0\\.025\\]:hover { background-color: rgba(15,23,42,0.04) !important; }
      html[data-theme="light"] .hover\\:bg-white\\/\\[0\\.035\\]:hover { background-color: rgba(15,23,42,0.05) !important; }
      html[data-theme="light"] .hover\\:bg-white\\/\\[0\\.04\\]:hover  { background-color: rgba(15,23,42,0.06) !important; }
      html[data-theme="light"] .hover\\:bg-white\\/\\[0\\.05\\]:hover  { background-color: rgba(15,23,42,0.07) !important; }
    `}</style>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-cyan-300/15 bg-[var(--theme-card)] shadow-[inset_0_1px_0_rgba(255,255,255,0.025),0_14px_44px_rgba(0,0,0,0.12)] backdrop-blur-sm", className)}>
      {children}
    </section>
  );
}

function LiveDot() {
  return <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400"><span className="absolute inset-[-3px] animate-ping rounded-full bg-emerald-400/40" /></span>;
}

function PriorityBadge({ score }: { score: number }) {
  const color = score >= 75 ? "border-red-400/25 bg-red-400/10 text-red-300" : score >= 55 ? "border-amber-300/25 bg-amber-300/10 text-amber-200" : "border-cyan-300/20 bg-cyan-300/[0.06] text-cyan-200";
  return <span className={cn("inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono text-[11px]", color)}><Zap size={11} />{score}</span>;
}

function StatusBadge({ status }: { status: JobStatus }) {
  const color = status === "Resolved" ? "border-emerald-300/20 bg-emerald-300/[0.08] text-emerald-300" : status === "En route" ? "border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-200" : status === "Accepted" ? "border-violet-300/20 bg-violet-300/[0.08] text-violet-200" : "border-amber-300/20 bg-amber-300/[0.08] text-amber-200";
  return <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-medium", color)}>{status}</span>;
}

function StatCard({ label, value, change, icon: Icon, accent = "cyan" }: { label: string; value: string; change?: string; icon: typeof Activity; accent?: "cyan" | "green" | "purple" | "amber" }) {
  const colors = { cyan: "bg-cyan-300/10 text-cyan-300", green: "bg-emerald-400/10 text-emerald-300", purple: "bg-violet-400/10 text-violet-300", amber: "bg-amber-300/10 text-amber-200" };
  return (
    <Card className="p-4 md:p-5">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span className={cn("rounded-lg p-2", colors[accent])}><Icon size={16} /></span>
      </div>
      <div className="mt-4 font-bold text-[27px] tracking-tight text-slate-100">{value}</div>
      {change && <div className="mt-1 text-xs text-emerald-300">{change}</div>}
    </Card>
  );
}

function PageHeading({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[radial-gradient(ellipse_at_4%_0%,rgba(0,229,255,0.09),transparent_47%)] px-1 py-2 md:flex-row md:items-end">
      <div>
        {eyebrow && <div className="mb-2 font-mono text-[10px] tracking-[.2em] text-cyan-300/75">{eyebrow}</div>}
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50 md:text-[30px]">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

function Breakdown({ result }: { result: ReturnType<typeof triage> }) {
  const rows: [string, number, string][] = [
    ["Temporal risk", result.breakdown.temporalRisk, "25%"],
    ["Issue severity", result.breakdown.issueSeverity, "30%"],
    ["Recovery probability", result.breakdown.recoveryProb, "20%"],
    ["Property risk", result.breakdown.propertyRisk, "15%"],
    ["Customer history", result.breakdown.customerHist, "10%"],
  ];
  return (
    <div className="rounded-xl border border-white/[0.07] bg-black/10 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-xs font-semibold text-slate-200">Priority score breakdown</div>
        <div className="font-mono text-lg font-semibold text-cyan-200">{result.score}<span className="text-xs text-slate-500"> / 100</span></div>
      </div>
      <div className="space-y-2">
        {rows.map(([label, value, weight]) => (
          <div key={label} className="grid grid-cols-[1fr_34px_34px] items-center gap-2 text-[11px]">
            <span className="text-slate-400">{label}</span>
            <span className="text-right font-mono text-slate-300">{value}</span>
            <span className="text-right font-mono text-slate-600">{weight}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!now) return <>--:--:--</>;
  return <>{now.toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}</>;
}

function PortfolioChart() {
  const clients = [
    { name: "Cape Town Nightworks", region: "WC", mrr: 5996, growth: 8.4, churn: 2.1, status: "" },
    { name: "Durban Metro", region: "KZN", mrr: 14800, growth: 4.2, churn: 5.4, status: "" },
    { name: "Ami Assist", region: "GP", mrr: 8200, growth: 12.1, churn: 1.2, status: "" },
    { name: "Hollard Home", region: "WC", mrr: 3400, growth: -2.8, churn: 11.7, status: "" },
    { name: "Joburg Pro Assist", region: "GP", mrr: 1800, growth: -15.4, churn: 28.4, status: "TRIAL" },
    { name: "Sanlam Enterprise", region: "GP", mrr: 45600, growth: 22.8, churn: 0.8, status: "ENTERPRISE" },
  ];
  const maxMrr = Math.max(...clients.map((c) => c.mrr));
  const totalMrr = clients.reduce((s, c) => s + c.mrr, 0);
  const worst = [...clients].sort((a, b) => a.growth - b.growth)[0];
  const best = [...clients].sort((a, b) => b.growth - a.growth)[0];

  return (
    <Card className="p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100"><BarChart3 size={15} className="text-cyan-300" /> Portfolio performance</div>
          <div className="mt-1 text-xs text-slate-500">Monthly recurring revenue by client · growth and churn risk</div>
        </div>
        <div className="flex items-end gap-6">
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Total MRR</div>
            <div className="mt-1 text-2xl font-bold text-slate-100">R{totalMrr.toLocaleString("en-ZA")}</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Best performer</div>
            <div className="mt-1 text-sm font-semibold text-emerald-300">{best.name} · +{best.growth}%</div>
          </div>
        </div>
      </div>

      <div className="mt-7 space-y-4">
        {clients.map((client) => {
          const widthPct = Math.max(2, (client.mrr / maxMrr) * 100);
          const isWorst = client === worst;
          const isBest = client === best;
          return (
            <div key={client.name}>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-200">
                  <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[9px] text-slate-500">{client.region}</span>
                  {client.name}
                  {client.status && <span className="rounded bg-violet-400/10 px-1.5 py-0.5 font-mono text-[8px] font-bold tracking-wider text-violet-300">{client.status}</span>}
                </span>
                <span className={cn("font-mono text-[11px]", client.growth >= 0 ? "text-emerald-300" : "text-red-300")}>
                  {client.growth >= 0 ? "+" : ""}{client.growth}%
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-3">
                <div className="relative h-7 flex-1 overflow-hidden rounded-md bg-white/[0.04]">
                  <div
                    className={cn(
                      "h-full rounded-md transition-all",
                      isWorst ? "bg-gradient-to-r from-red-400/70 to-red-300"
                        : isBest ? "bg-gradient-to-r from-violet-400/70 to-violet-300"
                        : "bg-gradient-to-r from-cyan-400/70 to-cyan-300"
                    )}
                    style={{ width: `${widthPct}%` }}
                  />
                  {client.growth < 0 && (
                    <div className="absolute inset-y-0 right-2 flex items-center text-[10px] font-semibold text-red-200">↓</div>
                  )}
                </div>
                <span className="w-20 text-right font-mono text-xs text-slate-300">R{client.mrr.toLocaleString("en-ZA")}</span>
              </div>
              {isWorst && (
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-red-300/20 bg-red-300/[0.06] px-2.5 py-1.5 text-[10px] text-red-200">
                  <ShieldAlert size={11} /> Falling off — churn risk {client.churn}%. Schedule a retention call this week.
                </div>
              )}
              {isBest && (
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-300/[0.06] px-2.5 py-1.5 text-[10px] text-violet-200">
                  <Sparkles size={11} /> Top performer — consider upsell (Command → dedicated account manager).
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function LoginScreen({ onLogin }: { onLogin: (params: { role: Role; tenant: string }) => void }) {
  const [selectedRole, setSelectedRole] = useState<Role>("founder");
  const [selectedTenant, setSelectedTenant] = useState(TENANTS[0].name);
  const isFounder = selectedRole === "founder";

  const roles: { value: Role; label: string; description: string; icon: typeof Activity }[] = [
    { value: "founder", label: "Founder", description: "Full access · God Mode", icon: Network },
    { value: "insurer", label: "Insurer Admin", description: "Panel operations", icon: Building2 },
    { value: "technician", label: "Technician", description: "Field dispatch", icon: BriefcaseBusiness },
    { value: "customer", label: "Customer", description: "Report emergency", icon: LifeBuoy },
  ];

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--theme-bg)] px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <img src="/aurora-technologies-logo.jpeg" alt="Aurora" className="mx-auto h-14 w-14 rounded-2xl object-cover" />
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-50">Aurora Command</h1>
          <p className="mt-2 text-sm text-slate-400">Sign in to your after-hours response network</p>
        </div>

        <Card className="p-6 md:p-7">
          <div className="space-y-6">
            <div>
              <label className="mb-2 block font-mono text-[10px] tracking-[.16em] text-slate-500">WORKSPACE</label>
              <div className="relative">
                <select
                  value={selectedTenant}
                  onChange={(e) => setSelectedTenant(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-white/[0.08] bg-[var(--theme-input)] py-3 pl-4 pr-10 text-sm font-medium text-slate-200 outline-none focus:border-cyan-300/40"
                >
                  {TENANTS.map((t) => <option key={t.name}>{t.name}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-4 text-slate-500" size={16} />
              </div>
            </div>

            <div>
              <label className="mb-2 block font-mono text-[10px] tracking-[.16em] text-slate-500">ROLE</label>
              <div className="grid gap-2 sm:grid-cols-2">
                {roles.map((role) => {
                  const active = selectedRole === role.value;
                  return (
                    <button
                      key={role.value}
                      onClick={() => setSelectedRole(role.value)}
                      className={cn(
                        "flex items-start gap-3 rounded-xl border p-3 text-left transition",
                        active
                          ? role.value === "founder"
                            ? "border-violet-300/40 bg-violet-300/[0.08]"
                            : "border-cyan-300/40 bg-cyan-300/[0.08]"
                          : "border-white/[0.08] hover:border-white/[0.15]",
                      )}
                    >
                      <span className={cn(
                        "rounded-lg p-1.5",
                        role.value === "founder" ? "bg-violet-300/10 text-violet-300" : "bg-cyan-300/10 text-cyan-300",
                      )}>
                        <role.icon size={14} />
                      </span>
                      <span className="flex-1">
                        <span className="block text-xs font-semibold text-slate-100">{role.label}</span>
                        <span className="mt-0.5 block text-[10px] text-slate-500">{role.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => onLogin({ role: selectedRole, tenant: selectedTenant })}
              className={cn(
                "w-full rounded-xl px-4 py-3 text-sm font-semibold",
                isFounder
                  ? "bg-gradient-to-r from-violet-400 to-violet-500 text-white hover:brightness-110"
                  : "bg-gradient-to-r from-cyan-300 to-cyan-400 text-slate-950 hover:brightness-105",
              )}
            >
              {isFounder ? "Enter God Mode" : `Sign in as ${roles.find((r) => r.value === selectedRole)?.label}`}
            </button>

            <div className="flex items-center gap-2 text-[10px] text-slate-500">
              <Shield size={12} className="text-emerald-300" />
              Demo environment — any credentials accepted. Production will require proper authentication.
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function Home() {
  const [authed, setAuthed] = useState(false);
  const [screen, setScreen] = useState<Screen>("Overview");
  const [role, setRole] = useState<Role>("founder");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tenant, setTenant] = useState(TENANTS[0].name);
  const tenantData = TENANT_DATA[tenant] ?? TENANT_DATA["Cape Town Nightworks"];
  const [jobs, setJobs] = useState<Job[]>(tenantData.jobs);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [toast, setToast] = useState("");
  const [theme, setTheme] = useState<"system" | "dark" | "light">("system");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem("aurora-theme");
    if (stored === "system" || stored === "dark" || stored === "light") setTheme(stored);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem("aurora-theme", theme);
    const apply = () => {
      const effective = theme === "system"
        ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
        : theme;
      document.documentElement.setAttribute("data-theme", effective);
    };
    apply();
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    setJobs(TENANT_DATA[tenant]?.jobs ?? INITIAL_JOBS);
  }, [tenant]);

  const currentUser = useMemo(() => {
    if (role === "insurer") return tenantData.insurerAdmin;
    if (role === "technician") {
      const tech = tenantData.technicians[0];
      return { name: tech.name, title: `${tech.trade} · ${tech.area}`, initials: tech.initials };
    }
    return ROLE_USER[role];
  }, [role, tenantData]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  }

  function updateJob(id: string, status: JobStatus) {
    setJobs((curr) => curr.map((j) => (j.id === id ? { ...j, status } : j)));
    notify(`Job ${id} → ${status}`);
  }

  function createJob(job: Job) {
    setJobs((curr) => [job, ...curr]);
  }

  function simulateCall() {
    const t = triage({ issueType: "burst_pipe", propertyType: "residential", customerType: "insurer_panel" });
    const simulated: Job = {
      id: `AUR-${Math.floor(2850 + Math.random() * 80)}`,
      title: "Burst pipe — active water ingress",
      issueType: "burst_pipe",
      suburb: "Morningside, Durban",
      address: "48 Florida Road, Morningside, Durban",
      technician: tenantData.technicians[0]?.name ?? "Unassigned",
      elapsed: "Just now",
      status: "Dispatched",
      priority: t.score,
      propertyType: "residential",
      customerType: "insurer_panel",
    };
    setJobs((curr) => [simulated, ...curr]);
    notify(`Simulated emergency · ${simulated.id} · Score ${t.score}`);
  }

  function cycleTheme() {
    setTheme((curr) => (curr === "system" ? "dark" : curr === "dark" ? "light" : "system"));
  }

  function signOut() {
    setAuthed(false);
    setSelectedJob(null);
    setToast("");
  }

  function handleLogin(params: { role: Role; tenant: string }) {
    setRole(params.role);
    setTenant(params.tenant);
    setAuthed(true);
    if (params.role === "founder") {
      setScreen("Founder View");
      notify("Founder access — God Mode active");
    } else {
      setScreen(ROLE_NAV[params.role][0]);
      notify(`Signed in as ${params.role}`);
    }
  }

  if (!authed) {
    return (
      <>
        <ThemeStyles />
        <LoginScreen onLogin={handleLogin} />
      </>
    );
  }

  const content = (() => {
    switch (screen) {
      case "Overview":
        if (role === "insurer") return <InsurerOverview jobs={jobs} tenant={tenant} kpis={tenantData.kpis} technicians={tenantData.technicians} onSelectJob={setSelectedJob} onNavigate={setScreen} />;
        if (role === "technician") return <TechnicianView jobs={jobs} onUpdate={updateJob} technician={tenantData.technicians[0]} />;
        if (role === "customer") return <CustomerIntake onCreated={createJob} />;
        return <Overview jobs={jobs} onSelectJob={setSelectedJob} onNavigate={setScreen} onSimulate={simulateCall} tenant={tenant} kpis={tenantData.kpis} technicians={tenantData.technicians} />;

      case "Customer Intake":
        if (role === "insurer") return <InsurerComplaintsView jobs={jobs} onSelectJob={setSelectedJob} />;
        return <CustomerIntake onCreated={createJob} />;

      case "Technician View": return <TechnicianView jobs={jobs} onUpdate={updateJob} technician={tenantData.technicians[0]} />;
      case "Jarvis": return <Jarvis notify={notify} role={role} tenant={tenant} portfolio={tenantData.portfolio} />;
      case "Super Admin": return <SuperAdminConsole jobs={jobs} tenant={tenant} onSimulate={simulateCall} scenario={tenantData.scenario} />;
      case "Founder View": return <FounderView />;
      case "Pricing": return <Pricing notify={notify} />;
      case "Settings": return <SettingsPage />;
    }
  })();

  return (
    <div className="min-h-screen bg-[var(--theme-bg)] text-slate-200">
      <ThemeStyles />

      {!mobileOpen && <Sidebar active={screen} onNavigate={setScreen} collapsed={collapsed} setCollapsed={setCollapsed} tenant={tenant} setTenant={setTenant} role={role} />}

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button aria-label="Close" className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative h-full w-[280px]">
            <Sidebar active={screen} onNavigate={(s) => { setScreen(s); setMobileOpen(false); }} collapsed={false} setCollapsed={() => {}} tenant={tenant} setTenant={setTenant} role={role} />
          </div>
        </div>
      )}

      <main className={cn("min-h-screen transition-[margin] duration-200", collapsed ? "lg:ml-[76px]" : "lg:ml-[252px]")}>
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] bg-[var(--theme-header)] px-4 py-2 text-[11px] text-slate-400 md:px-7">
          <span className="flex items-center gap-2"><LiveDot /> Aurora Command Network <span className="hidden text-slate-600 sm:inline">·</span> <span className="hidden sm:inline">24/7 dispatch coverage active</span></span>
          <span className="font-mono text-[10px] text-slate-500">Demo environment — seeded data</span>
        </div>

        <header className="sticky top-0 z-30 flex h-[62px] items-center justify-between border-b border-white/[0.06] bg-[var(--theme-header)] px-4 backdrop-blur-xl md:px-7">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.04] lg:hidden" aria-label="Open menu"><Menu size={18} /></button>
            <div className="text-xs text-slate-500 sm:hidden">{screen}</div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 text-[10px] text-slate-500 md:flex">
              <LiveDot /> All systems normal
              <span className="mx-1 text-slate-700">·</span>
              <span className="font-mono text-cyan-300"><Clock /></span>
            </span>
            <button onClick={cycleTheme} className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.04] hover:text-slate-200" title={`Theme: ${theme}`} aria-label="Cycle theme">
              {theme === "system" ? <Monitor size={15} /> : theme === "dark" ? <Moon size={15} /> : <Sun size={15} />}
            </button>
            <Notifications onNavigate={(screen) => setScreen(screen as Screen)} />
            <select
              value={role}
              onChange={(e) => {
                const newRole = e.target.value as Role;
                setRole(newRole);
                if (!ROLE_NAV[newRole].includes(screen)) setScreen(ROLE_NAV[newRole][0]);
              }}
              className="hidden rounded-lg border border-cyan-300/20 bg-[var(--theme-input)] px-2 py-1 text-[10px] font-medium text-cyan-100 outline-none sm:block"
              title="Switch role"
            >
              <option value="founder">Founder</option>
              <option value="insurer">Insurer Admin</option>
              <option value="technician">Technician</option>
              <option value="customer">Customer</option>
            </select>
            <button onClick={signOut} className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.04] hover:text-slate-200" title="Sign out" aria-label="Sign out">
              <LogOut size={15} />
            </button>
            <div className="flex items-center gap-2 border-l border-white/[0.08] pl-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-[10px] font-semibold text-cyan-100">{currentUser.initials}</div>
              <div className="hidden sm:block">
                <div className="text-[11px] font-medium text-slate-200">{currentUser.name}</div>
                <div className="text-[9px] text-slate-500">{currentUser.title}</div>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1550px] px-4 py-6 md:px-7 md:py-8">
          {content}
          <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-white/[0.05] py-5 text-[10px] text-slate-600 sm:flex-row">
            <span>© 2026 Aurora Technologies SA · Jonathan Kahutu</span>
            <span className="flex items-center gap-3"><span>South Africa network</span><span>·</span><span>Demo environment</span></span>
          </footer>
        </div>
      </main>

      {selectedJob && <JobDrawer job={selectedJob} onClose={() => setSelectedJob(null)} />}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-emerald-300/20 bg-[#0f1c2b] px-4 py-3 text-xs text-emerald-200 shadow-xl">
          <CheckCircle2 size={15} /> {toast}
        </div>
      )}
    </div>
  );
}

function Sidebar({ active, onNavigate, collapsed, setCollapsed, tenant, setTenant, role }: {
  active: Screen; onNavigate: (s: Screen) => void; collapsed: boolean; setCollapsed: (c: boolean) => void; tenant: string; setTenant: (t: string) => void; role: Role;
}) {
  const visibleNav = NAV_ITEMS.filter((item) => ROLE_NAV[role].includes(item.label));
  return (
    <aside className={cn("fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-white/[0.06] bg-[var(--theme-sidebar)] transition-all duration-200 lg:flex", collapsed ? "w-[76px]" : "w-[252px]")}>
      <div className={cn("flex h-[72px] items-center border-b border-white/[0.06]", collapsed ? "justify-center" : "gap-3 px-5")}>
        <img src="/aurora-technologies-logo.jpeg" alt="Aurora Technologies" className="h-10 w-10 rounded-xl object-cover" />
        {!collapsed && <div><div className="text-[12px] font-bold tracking-[.18em] text-slate-100">AURORA</div><div className="text-[9px] tracking-[.17em] text-slate-500">TECHNOLOGIES</div></div>}
      </div>

      {!collapsed && (
        <div className="px-3 pt-4">
          <label className="mb-1.5 block px-2 font-mono text-[9px] tracking-[.16em] text-slate-600">ACTIVE WORKSPACE</label>
          <div className="relative">
            <select value={tenant} onChange={(e) => setTenant(e.target.value)} className="w-full appearance-none rounded-xl border border-white/[0.07] bg-[var(--theme-input)] py-2.5 pl-3 pr-8 text-xs font-medium text-slate-200 outline-none focus:border-cyan-300/30">
              {TENANTS.map((t) => <option key={t.name}>{t.name}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-3 text-slate-500" size={14} />
          </div>
          <div className="mt-2 flex items-center justify-between px-1 text-[10px]"><span className="text-slate-500">Command plan</span><span className="text-emerald-300">Active</span></div>
        </div>
      )}

      <nav className="mt-5 flex-1 overflow-y-auto px-3">
        {visibleNav.map((item, i) => (
          <div key={item.label}>
            {item.group && !collapsed && <div className={cn("mb-2 px-2 font-mono text-[9px] tracking-[.16em] text-slate-600", i > 0 && "mt-6")}>{item.group}</div>}
            <button onClick={() => onNavigate(item.label)} className={cn("mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[12px] transition-colors", active === item.label ? "border border-cyan-300/15 bg-cyan-300/[0.07] text-cyan-100" : "text-slate-400 hover:bg-white/[0.035] hover:text-slate-200", collapsed && "justify-center px-0")}>
              <item.icon size={16} className={active === item.label ? "text-cyan-300" : ""} />
              {!collapsed && <span>{NAV_LABEL_OVERRIDE[role][item.label] ?? item.label}</span>}
              {!collapsed && item.label === "Jarvis" && <span className="ml-auto rounded-md bg-violet-400/10 px-1.5 py-0.5 text-[9px] text-violet-300">AI</span>}
            </button>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/[0.06] p-3">
        {!collapsed && <div className="mb-3 rounded-xl border border-cyan-300/10 bg-cyan-300/[0.035] p-3"><div className="flex items-center gap-2 text-xs font-medium text-slate-200"><Shield size={14} className="text-cyan-300" /> Network protected</div><div className="mt-1.5 text-[10px] text-slate-500">Dispatch rules up to date.</div></div>}
        <button onClick={() => setCollapsed(!collapsed)} className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs text-slate-500 hover:bg-white/[0.04] hover:text-slate-300">{collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /> Collapse</>}</button>
      </div>
    </aside>
  );
}

function Overview({ jobs, onSelectJob, onNavigate, onSimulate, tenant, kpis, technicians }: { jobs: Job[]; onSelectJob: (j: Job) => void; onNavigate: (s: Screen) => void; onSimulate: () => void; tenant: string; kpis: TenantKpis; technicians: Technician[] }) {
  const [query, setQuery] = useState("");
  const activeCount = jobs.filter((j) => j.status !== "Resolved").length;
  const filteredJobs = query.trim()
    ? jobs.filter((j) => {
        const q = query.toLowerCase();
        return (j.title.toLowerCase().includes(q) || j.suburb.toLowerCase().includes(q) || j.address.toLowerCase().includes(q) || j.technician.toLowerCase().includes(q) || j.id.toLowerCase().includes(q));
      })
    : jobs;

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="LIVE DESK · 24/7 RESPONSE NETWORK"
        title={`Welcome back, ${tenant}`}
        description="Your after-hours network is operational. Here's what's happening across the desk."
        actions={
          <>
            <button onClick={() => onNavigate("Customer Intake")} className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.04] px-4 py-2.5 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.08]"><LifeBuoy size={15} /> Public intake</button>
            <button onClick={onSimulate} className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.04] px-4 py-2.5 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.08]"><Radio size={15} /> Simulate call</button>
            <button onClick={() => onNavigate("Customer Intake")} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:brightness-105"><Plus size={15} /> Log a job</button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Incoming jobs" value={String(activeCount).padStart(2, "0")} change="+2 captured this hour" icon={BriefcaseBusiness} />
        <StatCard label="Technicians on duty" value={kpis.onDuty} change="1 technician on job" icon={Headphones} accent="green" />
        <StatCard label="Avg. response time" value={kpis.avgResponse} change="↓ 4 min vs 22m target" icon={Clock3} accent="purple" />
        <StatCard label="SLA compliance" value={kpis.sla} change={kpis.slaChange} icon={Shield} accent="green" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(290px,.8fr)]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">Live job feed <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[.16em] text-emerald-300"><LiveDot /> LIVE</span></div>
              <div className="mt-1 text-[11px] text-slate-500">Prioritised dispatch activity across your network</div>
            </div>
          </div>

          <div className="border-b border-white/[0.06] p-4">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, address, technician or job ID…" className="w-full rounded-lg border border-white/[0.08] bg-[var(--theme-input)] py-2 pl-9 pr-3 text-xs text-slate-200 outline-none focus:border-cyan-300/40" />
            </div>
          </div>

          <div className="divide-y divide-white/[0.045]">
            {filteredJobs.map((job) => (
              <button key={job.id} onClick={() => onSelectJob(job)} className="grid w-full grid-cols-[65px_1fr_auto] items-center gap-3 px-4 py-4 text-left hover:bg-white/[0.025] md:grid-cols-[72px_minmax(160px,1.5fr)_minmax(110px,1fr)_minmax(110px,1fr)_84px_100px] md:px-5">
                <PriorityBadge score={job.priority} />
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-slate-200">{job.title}</div>
                  <div className="mt-1 truncate text-[10px] text-slate-500 md:hidden">{job.suburb} · {job.elapsed}</div>
                  <div className="mt-1 font-mono text-[9px] text-slate-600">{job.id}</div>
                </div>
                <span className="hidden truncate text-[11px] text-slate-400 md:block">{job.suburb}</span>
                <span className="hidden truncate text-[11px] text-slate-400 md:block">{job.technician}</span>
                <span className="hidden font-mono text-[10px] text-slate-500 md:block">{job.elapsed}</span>
                <span className="justify-self-end md:justify-self-start"><StatusBadge status={job.status} /></span>
              </button>
            ))}
            {filteredJobs.length === 0 && <div className="p-8 text-center text-sm text-slate-500">No jobs match &ldquo;{query}&rdquo;.</div>}
          </div>

          <button onClick={() => onNavigate("Technician View")} className="flex w-full items-center justify-center gap-2 border-t border-white/[0.06] py-3 text-xs text-cyan-300 hover:bg-white/[0.02]">
            View all dispatch activity <ArrowRight size={13} />
          </button>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-100">On duty right now</div>
              <div className="mt-1 text-xs text-slate-500">{kpis.onDuty} technicians available</div>
            </div>
            <span className="rounded-lg bg-emerald-400/10 p-2 text-emerald-300"><Activity size={16} /></span>
          </div>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-emerald-300/[0.06] px-2.5 py-1.5 text-[10px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Network health: strong</div>
          <div className="mt-5 space-y-1">
            {technicians.map((tech) => (
              <div key={tech.name} className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-white/[0.025]">
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-slate-800 text-[10px] font-semibold text-slate-300">{tech.initials}</div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-slate-200">{tech.name}</div>
                  <div className="mt-0.5 truncate text-[10px] text-slate-500">{tech.trade} · {tech.area}</div>
                </div>
                <span className={cn("h-2 w-2 rounded-full", tech.status === "On duty" ? "bg-emerald-400" : tech.status === "On job" ? "bg-amber-300" : "bg-slate-600")} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { title: "Customer intake", sub: "Preview the policyholder experience", icon: LifeBuoy, s: "Customer Intake" as Screen },
          { title: "Technician view", sub: "Mobile dispatch workspace", icon: BriefcaseBusiness, s: "Technician View" as Screen },
          { title: "Jarvis command", sub: "AI-assisted network operations", icon: Sparkles, s: "Jarvis" as Screen },
        ].map((item) => (
          <button key={item.title} onClick={() => onNavigate(item.s)} className="group flex items-center gap-4 rounded-2xl border border-cyan-300/15 bg-[var(--theme-card)] p-4 text-left hover:border-cyan-300/30">
            <span className="rounded-xl bg-cyan-300/[0.08] p-3 text-cyan-300"><item.icon size={17} /></span>
            <span className="flex-1">
              <span className="block text-xs font-semibold text-slate-200">{item.title}</span>
              <span className="mt-1 block text-[10px] text-slate-500">{item.sub}</span>
            </span>
            <ArrowRight size={14} className="text-slate-600 transition group-hover:translate-x-1 group-hover:text-cyan-300" />
          </button>
        ))}
      </div>
    </div>
  );
}

function CustomerIntake({ onCreated }: { onCreated: (j: Job) => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [issueType, setIssueType] = useState<IssueType>("geyser_burst");
  const [propertyType, setPropertyType] = useState<PropertyType>("residential");
  const [customerType, setCustomerType] = useState<CustomerType>("insurer_panel");
  const [notes, setNotes] = useState("");
  const [reference, setReference] = useState("");
  const [result, setResult] = useState<ReturnType<typeof triage> | null>(null);

  const labels: Record<IssueType, string> = { geyser_burst: "Geyser burst", db_board_fault: "DB board fault", burst_pipe: "Burst pipe", geyser_not_heating: "Geyser not heating", electrical_partial: "Electrical fault", routine: "Routine quote" };

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const r = triage({ issueType, propertyType, customerType });
    const id = `AUR-${Math.floor(2850 + Math.random() * 90)}`;
    setReference(id);
    setResult(r);
    setSubmitted(true);
    onCreated({ id, title: `${labels[issueType]}${notes ? ` — ${notes.slice(0, 28)}` : ""}`, issueType, suburb: address.split(",").slice(-2).join(",").trim() || "Cape Town", address, technician: "Unassigned", elapsed: "Just now", status: "Dispatched", priority: r.score, propertyType, customerType });
  }

  if (submitted && result) {
    const routeTitle = result.routing === "CASCADE_IMMEDIATE" ? "Cascade Immediate" : result.routing === "ALERT_STANDARD" ? "Alert Standard" : "Morning Callback";
    return (
      <div className="mx-auto max-w-3xl">
        <button onClick={() => setSubmitted(false)} className="mb-5 inline-flex items-center gap-2 text-xs text-slate-400 hover:text-cyan-200"><ArrowLeft size={14} /> Back to intake</button>
        <Card className="overflow-hidden">
          <div className="border-b border-emerald-300/10 bg-emerald-300/[0.035] px-6 py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/20 bg-emerald-300/10 text-emerald-300"><CheckCircle2 size={24} /></div>
            <div className="mt-4 text-2xl font-semibold text-slate-50">Help is on the way.</div>
            <p className="mt-2 text-sm text-slate-400">Your request is in the dispatch queue. We'll contact you shortly.</p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-black/20 px-4 py-2 font-mono text-xs text-slate-300">Reference <span className="text-cyan-200">{reference}</span></div>
          </div>
          <div className="px-5 pt-5 md:px-6 md:pt-6"><AuroraBot customerName={name} reference={reference} /></div>
          <div className="grid gap-5 p-5 md:grid-cols-2 md:p-6">
            <div className="space-y-4">
              <div className="rounded-xl border border-white/[0.07] bg-black/10 p-4">
                <div className="text-[10px] uppercase tracking-[.15em] text-slate-500">Routing decision</div>
                <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-cyan-200"><Radio size={15} /> {routeTitle}</div>
                <p className="mt-2 text-xs leading-5 text-slate-400">{result.routing === "CASCADE_IMMEDIATE" ? "Primary and backup technicians are being alerted simultaneously." : result.routing === "ALERT_STANDARD" ? "The primary technician has been alerted. Backup escalation starts in 3 minutes if unaccepted." : "This request has been queued for a morning callback."}</p>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-black/10 p-4">
                <div className="text-[10px] uppercase tracking-[.15em] text-slate-500">Request summary</div>
                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Policyholder</span><span className="text-slate-200">{name}</span></div>
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Contact</span><span className="text-slate-200">{phone}</span></div>
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Issue</span><span className="text-right text-slate-200">{labels[issueType]}</span></div>
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Address</span><span className="text-right text-slate-200">{address}</span></div>
                  <div className="mt-4"><JobMap address={address} height={180} /></div>
                </div>
              </div>
            </div>
            <Breakdown result={result} />
          </div>
          <div className="flex justify-center border-t border-white/[0.06] p-4">
            <button onClick={() => setSubmitted(false)} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950">Submit another request <ArrowRight size={14} /></button>
          </div>
        </Card>
      </div>
    );
  }

  const fieldClass = "mt-1.5 w-full rounded-xl border border-white/[0.08] bg-[var(--theme-input)] px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-cyan-300/40";

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeading eyebrow="POLICYHOLDER SUPPORT · SECURE INTAKE" title="Customer intake" description="A clear, quick route from first report to the right response." />
      <Card className="mt-6 overflow-hidden">
        <div className="border-b border-white/[0.06] bg-gradient-to-r from-cyan-300/[0.055] to-transparent px-6 py-6 md:px-8">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[.16em] text-cyan-300"><Shield size={13} /> CAPE TOWN NIGHTWORKS</div>
          <h2 className="mt-3 text-2xl font-semibold text-slate-50">Something's gone wrong. Let's fix it.</h2>
          <p className="mt-2 text-sm text-slate-400">Tell us what's happening. A technician will reach out within 60 seconds.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5 p-6 md:p-8">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-xs font-medium text-slate-300">Full name<input className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Nomsa Khumalo" required /></label>
            <label className="text-xs font-medium text-slate-300">Phone number<input className={fieldClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+27 82 555 0184" type="tel" required /></label>
          </div>
          <label className="block text-xs font-medium text-slate-300">Property address<input className={fieldClass} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street address, suburb, city" required /></label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-xs font-medium text-slate-300">Emergency type
              <select className={fieldClass} value={issueType} onChange={(e) => setIssueType(e.target.value as IssueType)}>
                <option value="geyser_burst">Geyser burst</option>
                <option value="db_board_fault">DB board fault</option>
                <option value="burst_pipe">Burst pipe</option>
                <option value="geyser_not_heating">Geyser not heating</option>
                <option value="electrical_partial">Electrical fault</option>
                <option value="routine">Routine quote</option>
              </select>
            </label>
            <label className="text-xs font-medium text-slate-300">Property type
              <select className={fieldClass} value={propertyType} onChange={(e) => setPropertyType(e.target.value as PropertyType)}>
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="body_corporate">Body Corporate</option>
              </select>
            </label>
          </div>
          <label className="block text-xs font-medium text-slate-300">Customer channel
            <select className={fieldClass} value={customerType} onChange={(e) => setCustomerType(e.target.value as CustomerType)}>
              <option value="insurer_panel">Insurer panel</option>
              <option value="returning">Returning customer</option>
              <option value="new">New customer</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-slate-300">Additional details <span className="font-normal text-slate-600">· optional</span>
            <textarea className={cn(fieldClass, "min-h-[94px] resize-y")} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Tell us what happened and whether there is active water or electrical risk." />
          </label>
          <div className="flex flex-col justify-between gap-4 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-[10px] text-slate-500"><Shield size={13} className="text-emerald-300" /> Your information is shared only with your authorised assistance network.</div>
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950">Get Help Now <ArrowRight size={15} /></button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function TechnicianView({ jobs, onUpdate, technician }: { jobs: Job[]; onUpdate: (id: string, status: JobStatus) => void; technician: Technician }) {
  const [tab, setTab] = useState("Jobs");
  const assigned = jobs.filter((j) => j.technician === technician.name || j.technician === "Unassigned");
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeading eyebrow="FIELD OPERATIONS · MOBILE WORKSPACE" title="Technician view" description="A focused dispatch queue for the technician on the move." />
      <Card className="mt-5 overflow-hidden">
        <div className="flex items-center gap-4 border-b border-white/[0.06] p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.07] font-bold text-cyan-200">{technician.initials}</div>
          <div className="flex-1">
            <div className="text-base font-semibold text-slate-100">{technician.name} <span className="text-xs font-normal text-slate-500">· {technician.trade}</span></div>
            <div className="mt-1 flex items-center gap-2 text-[11px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> On duty <span className="text-slate-600">·</span> {technician.area} response zone</div>
          </div>
          <button className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.04] px-4 py-2.5 text-sm font-semibold text-cyan-100"><Phone size={14} /> Dispatch desk</button>
        </div>
        <div className="grid grid-cols-3 border-b border-white/[0.06]">
          {["Jobs", "Availability", "Earnings"].map((item) => (
            <button key={item} onClick={() => setTab(item)} className={cn("border-b-2 py-3 text-xs transition", tab === item ? "border-cyan-300 text-cyan-200" : "border-transparent text-slate-500 hover:text-slate-300")}>{item}</button>
          ))}
        </div>
        {tab === "Jobs" && (
          <div className="space-y-3 p-4 md:p-5">
            {assigned.length === 0 && <div className="p-8 text-center text-sm text-slate-500">No jobs assigned right now. You're ready for the next dispatch.</div>}
            {assigned.map((job) => (
              <div key={job.id} className="rounded-2xl border border-white/[0.07] bg-[var(--theme-card)] p-4 md:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-2"><PriorityBadge score={job.priority} /><span className="font-mono text-[10px] text-slate-600">{job.id}</span></div>
                  <StatusBadge status={job.status} />
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
                  <div>
                    <h3 className="text-base font-semibold text-slate-100">{job.title}</h3>
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.address)}`} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-2 text-xs text-cyan-300 underline-offset-4 hover:text-cyan-200 hover:underline"><MapPin size={13} /> {job.address}</a>
                    <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1.5"><Clock3 size={13} /> SLA response window</span>
                      <span className="font-mono text-amber-200">{job.priority >= 75 ? "00:18:42" : "00:42:15"} remaining</span>
                    </div>
                  </div>
                  <div className="flex items-end gap-2 md:flex-col md:items-stretch md:justify-end">
                    {job.status !== "Resolved" && (
                      <>
                        <button onClick={() => onUpdate(job.id, job.status === "Dispatched" ? "Accepted" : "En route")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950"><Check size={14} /> {job.status === "Dispatched" ? "Accept job" : "En route"}</button>
                        <button onClick={() => onUpdate(job.id, "Resolved")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.04] px-4 py-2.5 text-sm font-semibold text-cyan-100"><CheckCircle2 size={14} /> Mark resolved</button>
                      </>
                    )}
                  </div>
                </div>
                <div className="mt-4"><PhotoAnalysis issueType={job.issueType} /></div>
              </div>
            ))}
          </div>
        )}
        {tab === "Availability" && (
          <div className="p-5 md:p-7">
            <div className="flex items-center justify-between rounded-xl border border-emerald-300/15 bg-emerald-300/[0.04] p-4">
              <div><div className="text-sm font-semibold text-slate-200">Available for dispatch</div><div className="mt-1 text-xs text-slate-500">Visible to the {technician.area} desk.</div></div>
              <span className="rounded-full border border-emerald-300/20 px-3 py-1.5 text-xs text-emerald-300">On duty</span>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/[0.07] p-4"><div className="text-[10px] text-slate-500">SERVICE AREA</div><div className="mt-2 text-sm text-slate-200">{technician.area}</div></div>
              <div className="rounded-xl border border-white/[0.07] p-4"><div className="text-[10px] text-slate-500">NEXT SHIFT</div><div className="mt-2 text-sm text-slate-200">Today · 18:00 – 06:00</div></div>
            </div>
          </div>
        )}
        {tab === "Earnings" && (
          <div className="grid gap-3 p-5 sm:grid-cols-3">
            <StatCard label="This week" value="R4,860" change="6 completed callouts" icon={CreditCard} />
            <StatCard label="Awaiting approval" value="R1,240" icon={Clock3} accent="amber" />
            <StatCard label="Completed jobs" value="17" change="98.1% SLA met" icon={Shield} accent="green" />
          </div>
        )}
      </Card>
    </div>
  );
}

function Jarvis({ notify, role, tenant, portfolio }: { notify: (msg: string) => void; role: Role; tenant: string; portfolio: TenantPortfolio }) {
  const prompts = [
    "Show me the priority breakdown for tonight's queue",
    "Which technician has the highest SLA compliance this week?",
    "Draft a WhatsApp to Nomsa about job AUR-2841",
    "Compare response times across all six workspaces",
    "Predict which jobs will miss SLA in the next hour",
    "What's the average revenue recovered per captured emergency?",
    "Explain how the priority score is calculated",
    "Who's on duty right now in the Cape Town region?",
  ];
  return (
    <div className="space-y-5">
      <PageHeading
        eyebrow="AURORA NETWORK · COMMAND CENTER"
        title="Jarvis"
        description="Live intelligence and agent orchestration across your emergency network."
        actions={<span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[.16em] text-emerald-300"><LiveDot /> LIVE NETWORK</span>}
      />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Monthly recurring revenue" value={`R${portfolio.mrr.toLocaleString("en-ZA")}`} change={`${portfolio.growth >= 0 ? "+" : ""}${portfolio.growth}% MoM`} icon={BarChart3} />
        <StatCard label="Jobs processed" value={String(portfolio.totalJobs)} change={`${tenant} · today`} icon={BriefcaseBusiness} accent="green" />
        <StatCard label="Avg. resolution" value={portfolio.avgResolution} change="Within SLA target" icon={Clock3} accent="purple" />
        <StatCard label="AI response latency" value="38ms" change="Within operational target" icon={Zap} accent="amber" />
      </div>
      <Card className="p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-200"><Sparkles size={14} className="text-cyan-300" /> Try asking Jarvis</div>
        <div className="grid gap-2 sm:grid-cols-2">
          {prompts.map((prompt) => (
            <button key={prompt} onClick={() => notify(`Suggestion queued: ${prompt}`)} className="rounded-xl border border-cyan-300/15 bg-cyan-300/[0.03] px-3 py-2.5 text-left text-xs text-slate-300 hover:border-cyan-300/30 hover:bg-cyan-300/[0.06]">
              {prompt}
            </button>
          ))}
        </div>
      </Card>
      <JarvisCore role={role} />
    </div>
  );
}

function FounderView() {
  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="AURORA TECHNOLOGIES · FOUNDER OFFICE"
        title="Founder view — God Mode"
        description="You can see every client, their clients, live metrics and new business applications."
        actions={<span className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-[11px] text-slate-300"><FileText size={14} /> Jonathan Kahutu · Founder</span>}
      />
      <PortfolioChart />
      <FounderGodView />
    </div>
  );
}

function Pricing({ notify }: { notify: (msg: string) => void }) {
  const tiers = [
    { name: "Aurora Blueprint SA", type: "SELF-MANAGED", price: "R2,500", cadence: "once-off", description: "A clear operating blueprint for teams ready to build in-house.", features: ["Templates and automation blueprint", "Video build guide", "14 days of implementation support"], button: "Start with Blueprint", popular: false },
    { name: "Aurora Sentinel SA", type: "DONE FOR YOU · CORE OFFER", price: "R12,000", cadence: "setup + R2,800/month", description: "A live after-hours capture system, built and operated with your team.", features: ["Full build live in 5 business days", "24/7 emergency capture", "SMS + WhatsApp alerts", "Monthly Revenue Recovery Ledger", "30-day pilot — walk away if we don't hit 3 emergencies"], button: "Choose Sentinel", popular: true },
    { name: "Aurora Command SA", type: "MULTI-BRANCH · ENTERPRISE", price: "R25,000", cadence: "base + R2,800/branch/month", description: "Multi-branch visibility, dispatch control and SLA assurance at scale.", features: ["Everything in Sentinel", "Every branch in one command view", "Dedicated account manager", "SLA dashboard", "White-label option"], button: "Talk to Aurora", popular: false },
  ];
  return (
    <div className="space-y-6">
      <PageHeading eyebrow="PLANS BUILT FOR RESPONSE NETWORKS" title="Pricing that scales with your network" description="Start with a single service desk. Add branches, coverage and operational visibility as you grow." />
      <div className="grid items-stretch gap-4 xl:grid-cols-3">
        {tiers.map((tier) => (
          <Card key={tier.name} className={cn("relative flex flex-col p-5 md:p-6", tier.popular && "border-cyan-300/40 shadow-[0_0_36px_rgba(0,229,255,.07)]")}>
            {tier.popular && <div className="absolute -top-0 left-1/2 -translate-x-1/2 rounded-b-lg bg-gradient-to-r from-cyan-400 to-blue-400 px-3 py-1 font-mono text-[9px] font-bold tracking-[.1em] text-slate-950">MOST POPULAR</div>}
            <div className={cn("font-mono text-[9px] tracking-[.16em]", tier.popular ? "mt-5 text-cyan-200" : "text-slate-500")}>{tier.type}</div>
            <h2 className="mt-3 text-lg font-semibold text-slate-100">{tier.name}</h2>
            <p className="mt-2 min-h-[40px] text-xs leading-5 text-slate-400">{tier.description}</p>
            <div className="mt-6 text-[30px] font-semibold tracking-tight text-slate-50">{tier.price}</div>
            <div className="mt-1 text-[10px] text-slate-500">{tier.cadence}</div>
            <div className="my-5 h-px bg-white/[0.07]" />
            <div className="mb-3 text-[10px] font-semibold uppercase tracking-[.12em] text-slate-500">Included</div>
            <ul className="flex-1 space-y-3">
              {tier.features.map((f) => (<li key={f} className="flex gap-2.5 text-xs leading-5 text-slate-300"><Check size={14} className="mt-0.5 shrink-0 text-cyan-300" />{f}</li>))}
            </ul>
            <button onClick={() => notify(`Selected: ${tier.name} — we'll be in touch · auroratechhq@gmail.com`)} className={cn("mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold", tier.popular ? "bg-gradient-to-r from-cyan-300 to-cyan-400 text-slate-950" : "border border-cyan-300/20 bg-cyan-300/[0.04] text-cyan-100")}>{tier.button} <ArrowRight size={14} /></button>
          </Card>
        ))}
      </div>
      <div className="relative overflow-hidden rounded-2xl border border-cyan-300/20 bg-gradient-to-r from-cyan-300/[0.08] via-blue-400/[0.05] to-violet-400/[0.08] p-5 text-center md:p-6">
        <div className="relative mx-auto flex max-w-3xl items-center justify-center gap-3">
          <Shield size={18} className="shrink-0 text-cyan-200" />
          <p className="text-sm leading-6 text-slate-200">
            <span className="font-semibold text-cyan-100">Free 30-day pilot.</span> No setup fee until we&apos;ve captured 3 qualified after-hours emergencies through Aurora — and you agree to route your after-hours enquiries to us during the window. If we haven&apos;t captured 3 by day 30 and you&apos;ve sent us at least 10 real enquiries, you can walk away and pay nothing. Pilot activation fee: R2,500, fully credited against setup if you continue.
          </p>
        </div>
      </div>
    </div>
  );
}

function SettingsPage() {
  const [tab, setTab] = useState("Profile");
  return (
    <div className="space-y-6">
      <PageHeading eyebrow="WORKSPACE CONFIGURATION" title="Settings" description="Manage your Aurora workspace preferences and service connections." />
      <Card className="overflow-hidden">
        <div className="flex gap-1 overflow-x-auto border-b border-white/[0.06] px-4 pt-3">
          {["Profile", "Notifications", "Billing", "Team", "Integrations"].map((item) => (
            <button key={item} onClick={() => setTab(item)} className={cn("whitespace-nowrap border-b-2 px-3 py-3 text-xs", tab === item ? "border-cyan-300 text-cyan-200" : "border-transparent text-slate-500 hover:text-slate-300")}>{item}</button>
          ))}
        </div>
        <div className="max-w-2xl p-5 md:p-7">
          <div className="text-base font-semibold text-slate-100">{tab} settings</div>
          <p className="mt-1 text-xs text-slate-500">Configure how Cape Town Nightworks uses Aurora Command.</p>
          {tab === "Profile" && (
            <div className="mt-6 space-y-4">
              <label className="block text-xs text-slate-400">Workspace name<input className="mt-2 w-full rounded-xl border border-white/[0.08] bg-[var(--theme-input)] px-3 py-3 text-sm text-slate-200 outline-none" defaultValue="Cape Town Nightworks" /></label>
              <label className="block text-xs text-slate-400">Primary service region<input className="mt-2 w-full rounded-xl border border-white/[0.08] bg-[var(--theme-input)] px-3 py-3 text-sm text-slate-200 outline-none" defaultValue="Cape Town · City Bowl · Atlantic Seaboard" /></label>
            </div>
          )}
          {tab === "Billing" && (
            <div className="mt-6 rounded-xl border border-white/[0.07] p-4">
              <div className="flex items-center justify-between"><div><div className="text-xs font-semibold text-slate-200">Aurora Command plan</div><div className="mt-1 text-[10px] text-slate-500">Next billing date · 01 January 2027</div></div><span className="rounded-full border border-emerald-300/20 px-2.5 py-1 text-[10px] text-emerald-300">Active</span></div>
              <div className="mt-4 text-2xl text-slate-100">R5,996<span className="text-xs text-slate-500"> / month</span></div>
            </div>
          )}
          {tab === "Team" && <TeamSettings />}
          {tab === "Notifications" && (
            <div className="mt-6 space-y-3">
              {[["Critical job alerts", "Immediate SMS and WhatsApp to primary and backup"], ["SLA breach warnings", "Notify the desk when an active job is at risk"], ["Daily network summary", "Receive the prior day's capture report"]].map(([t, d], i) => (
                <div key={t} className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.07] p-4"><div><div className="text-xs text-slate-200">{t}</div><div className="mt-1 text-[10px] text-slate-500">{d}</div></div><input type="checkbox" defaultChecked={i !== 2} className="h-4 w-4 accent-cyan-400" /></div>
              ))}
            </div>
          )}
          {tab === "Integrations" && (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[["WhatsApp Business", "Connected · +27 21 555 0184"], ["SMS gateway", "Connected · delivery verified"], ["Policy administration", "Insurer panel · synced"], ["Web intake", "Public link · active"]].map(([name, detail]) => (
                <div key={name} className="rounded-xl border border-white/[0.07] p-4"><div className="flex items-center justify-between"><div className="text-xs font-medium text-slate-200">{name}</div><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /></div><div className="mt-2 text-[10px] text-slate-500">{detail}</div></div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

function JobDrawer({ job, onClose }: { job: Job; onClose: () => void }) {
  const result = useMemo(() => triage({ issueType: job.issueType, propertyType: job.propertyType, customerType: job.customerType }), [job]);
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <aside className="h-full w-full max-w-[480px] overflow-y-auto border-l border-white/[0.08] bg-[var(--theme-drawer)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.06] p-5">
          <div><div className="font-mono text-[10px] text-slate-600">{job.id}</div><div className="mt-1 text-base font-semibold text-slate-100">Job details</div></div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-white/[0.05] hover:text-white" aria-label="Close"><X size={18} /></button>
        </div>
        <div className="space-y-5 p-5">
          <div>
            <div className="flex items-center gap-2"><PriorityBadge score={job.priority} /><StatusBadge status={job.status} /></div>
            <h2 className="mt-4 text-xl font-semibold text-slate-100">{job.title}</h2>
            <div className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-400"><MapPin size={14} className="mt-0.5 shrink-0 text-cyan-300" />{job.address}</div>
            <div className="mt-4"><JobMap address={job.address} height={200} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/[0.07] p-3"><div className="text-[9px] uppercase tracking-wider text-slate-600">Assigned</div><div className="mt-2 text-xs text-slate-200">{job.technician}</div></div>
            <div className="rounded-xl border border-white/[0.07] p-3"><div className="text-[9px] uppercase tracking-wider text-slate-600">Reported</div><div className="mt-2 text-xs text-slate-200">{job.elapsed}</div></div>
          </div>
          <Breakdown result={result} />
          <div className="rounded-xl border border-cyan-300/10 bg-cyan-300/[0.035] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-200"><Radio size={14} /> Routing decision</div>
            <div className="mt-2 font-mono text-[11px] text-slate-200">{result.routing}</div>
          </div>
        </div>
      </aside>
    </div>
  );
}

function InsurerOverview({ jobs, tenant, kpis, technicians, onSelectJob, onNavigate }: {
  jobs: Job[]; tenant: string; kpis: TenantKpis; technicians: Technician[];
  onSelectJob: (j: Job) => void; onNavigate: (s: Screen) => void;
}) {
  const activeJobs = jobs.filter((j) => j.status !== "Resolved");
  const slaNum = parseFloat(kpis.sla);
  const healthLevel: "strong" | "stable" | "at-risk" = slaNum >= 95 ? "strong" : slaNum >= 90 ? "stable" : "at-risk";
  const healthLabel = healthLevel === "strong" ? "Panel health: strong" : healthLevel === "stable" ? "Panel health: stable" : "Panel health: at risk";
  const healthMessage = healthLevel === "strong" ? "All contractors meeting SLA targets." : healthLevel === "stable" ? "Two contractors being monitored." : "Immediate attention required on SLA compliance.";
  const healthColor = healthLevel === "strong" ? "text-emerald-300" : healthLevel === "stable" ? "text-cyan-300" : "text-amber-200";
  const healthBorder = healthLevel === "strong" ? "border-emerald-300/20 bg-emerald-300/[0.05]" : healthLevel === "stable" ? "border-cyan-300/20 bg-cyan-300/[0.05]" : "border-amber-300/20 bg-amber-300/[0.05]";

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="LIVE OPERATIONS · INSURER DESK"
        title={`${tenant} control panel`}
        description="Real-time panel health, complaint queue, and contractor performance."
        actions={
          <>
            <button onClick={() => onNavigate("Customer Intake")} className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.04] px-4 py-2.5 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.08]"><MessageSquare size={15} /> Complaints queue</button>
            <button onClick={() => onNavigate("Super Admin")} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950"><Activity size={15} /> System health</button>
          </>
        }
      />

      <div className={`rounded-2xl border p-5 ${healthBorder}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className={`rounded-xl p-3 ${healthLevel === "strong" ? "bg-emerald-300/10 text-emerald-300" : healthLevel === "stable" ? "bg-cyan-300/10 text-cyan-300" : "bg-amber-300/10 text-amber-200"}`}>
              {healthLevel === "strong" ? <CheckCircle2 size={20} /> : healthLevel === "stable" ? <Activity size={20} /> : <ShieldAlert size={20} />}
            </span>
            <div>
              <div className="text-sm font-semibold text-slate-100">{healthLabel}</div>
              <div className="mt-1 text-xs text-slate-400">{healthMessage}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">SLA compliance</div>
            <div className={`text-3xl font-bold ${healthColor}`}>{kpis.sla}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Active complaints" value={String(activeJobs.length).padStart(2, "0")} change="+2 this hour" icon={BriefcaseBusiness} />
        <StatCard label="Technicians on duty" value={kpis.onDuty} change="1 on job" icon={Headphones} accent="green" />
        <StatCard label="Avg. response time" value={kpis.avgResponse} change="vs 22m target" icon={Clock3} accent="purple" />
        <StatCard label="Panel SLA" value={kpis.sla} change={kpis.slaChange} icon={Shield} accent="green" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(290px,.8fr)]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">Live complaints <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[.16em] text-emerald-300"><LiveDot /> LIVE</span></div>
              <div className="mt-1 text-[11px] text-slate-500">Emergency submissions from your policyholders</div>
            </div>
          </div>
          <div className="divide-y divide-white/[0.045]">
            {jobs.slice(0, 5).map((job) => (
              <button key={job.id} onClick={() => onSelectJob(job)} className="grid w-full grid-cols-[65px_1fr_auto] items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.025] md:px-5">
                <PriorityBadge score={job.priority} />
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-slate-200">{job.title}</div>
                  <div className="mt-1 truncate text-[10px] text-slate-500">{job.suburb} · {job.elapsed}</div>
                </div>
                <StatusBadge status={job.status} />
              </button>
            ))}
          </div>
          <button onClick={() => onNavigate("Customer Intake")} className="flex w-full items-center justify-center gap-2 border-t border-white/[0.06] py-3 text-xs text-cyan-300 hover:bg-white/[0.02]">
            View all complaints <ArrowRight size={13} />
          </button>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-100">Contractor performance</div>
              <div className="mt-1 text-xs text-slate-500">Top of your panel</div>
            </div>
            <span className="rounded-lg bg-emerald-400/10 p-2 text-emerald-300"><Activity size={16} /></span>
          </div>
          <div className="mt-4 space-y-2">
            {technicians.map((tech) => (
              <div key={tech.name} className="flex items-center gap-3 rounded-xl bg-white/[0.02] px-3 py-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-slate-800 text-[10px] font-semibold text-slate-300">{tech.initials}</div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-slate-200">{tech.name}</div>
                  <div className="mt-0.5 truncate text-[10px] text-slate-500">{tech.trade}</div>
                </div>
                <span className={cn("h-2 w-2 rounded-full", tech.status === "On duty" ? "bg-emerald-400" : tech.status === "On job" ? "bg-amber-300" : "bg-slate-600")} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function InsurerComplaintsView({ jobs, onSelectJob }: { jobs: Job[]; onSelectJob: (j: Job) => void }) {
  const [filter, setFilter] = useState<"all" | "open" | "resolved">("all");
  const filtered = filter === "all" ? jobs : filter === "open" ? jobs.filter((j) => j.status !== "Resolved") : jobs.filter((j) => j.status === "Resolved");

  return (
    <div className="space-y-6">
      <PageHeading eyebrow="COMPLAINT QUEUE · INSURER VIEW" title="Customer complaints" description="Every emergency submitted by your policyholders — assign, monitor, resolve." />

      <div className="flex items-center gap-2">
        {(["all", "open", "resolved"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={cn("rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition", filter === f ? "border border-cyan-300/20 bg-cyan-300/[0.08] text-cyan-100" : "border border-white/[0.08] text-slate-400 hover:text-slate-200")}>{f}</button>
        ))}
        <span className="ml-auto text-xs text-slate-500">{filtered.length} {filtered.length === 1 ? "complaint" : "complaints"}</span>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && <div className="rounded-2xl border border-white/[0.06] bg-black/10 p-8 text-center text-sm text-slate-500">No complaints in this view.</div>}
        {filtered.map((job) => (
          <button key={job.id} onClick={() => onSelectJob(job)} className="w-full rounded-2xl border border-white/[0.07] bg-[var(--theme-card)] p-4 text-left hover:border-cyan-300/30 md:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <PriorityBadge score={job.priority} />
                <span className="font-mono text-[10px] text-slate-600">{job.id}</span>
              </div>
              <StatusBadge status={job.status} />
            </div>
            <div className="mt-3">
              <div className="text-base font-semibold text-slate-100">{job.title}</div>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-400"><MapPin size={12} className="text-cyan-300" /> {job.address}</div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2"><div className="text-[9px] uppercase tracking-wider text-slate-600">Assigned</div><div className="mt-1 truncate text-xs text-slate-200">{job.technician}</div></div>
              <div className="rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2"><div className="text-[9px] uppercase tracking-wider text-slate-600">Reported</div><div className="mt-1 truncate text-xs text-slate-200">{job.elapsed}</div></div>
              <div className="rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2"><div className="text-[9px] uppercase tracking-wider text-slate-600">Channel</div><div className="mt-1 truncate text-xs text-slate-200">{job.customerType === "insurer_panel" ? "Panel" : job.customerType === "returning" ? "Returning" : "New"}</div></div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function SuperAdminConsole({ jobs, tenant, onSimulate, scenario }: { jobs: Job[]; tenant: string; onSimulate: () => void; scenario: TenantScenario }) {
  const total = jobs.length;
  const cascade = jobs.filter((j) => j.priority >= 75).length;
  const standard = jobs.filter((j) => j.priority >= 40 && j.priority < 75).length;
  const callback = jobs.filter((j) => j.priority < 40).length;
  const [refreshed, setRefreshed] = useState(Date.now());
  const [healthOpen, setHealthOpen] = useState(false);

  const scenarioBorder = scenario.status === "incident" ? "border-red-300/30 bg-red-300/[0.08]" : scenario.status === "elevated" ? "border-amber-300/30 bg-amber-300/[0.08]" : "border-emerald-300/20 bg-emerald-300/[0.05]";
  const scenarioText = scenario.status === "incident" ? "text-red-200" : scenario.status === "elevated" ? "text-amber-200" : "text-emerald-200";
  const scenarioLabel = scenario.status === "incident" ? "Active incident" : scenario.status === "elevated" ? "Elevated monitoring" : "All systems nominal";
  const ScenarioIcon = scenario.status === "incident" ? ShieldAlert : scenario.status === "elevated" ? Activity : CheckCircle2;

  return (
    <div className="space-y-6">
      <PageHeading eyebrow="SUPER ADMIN · OPERATIONS CONSOLE" title={`${tenant} control`} description="Live emergency console — monitor, simulate, and track the full dispatch pipeline." />

      <div className={`rounded-2xl border p-5 ${scenarioBorder}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className={`rounded-xl p-3 ${scenario.status === "incident" ? "bg-red-300/10 text-red-300" : scenario.status === "elevated" ? "bg-amber-300/10 text-amber-200" : "bg-emerald-300/10 text-emerald-300"}`}>
              <ScenarioIcon size={20} />
            </span>
            <div>
              <div className={`text-sm font-semibold ${scenarioText}`}>{scenarioLabel}</div>
              <div className="mt-1 text-xs text-slate-400">{scenario.lastIncident}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Queue depth</div>
            <div className={`text-3xl font-bold ${scenarioText}`}>{scenario.queueDepth}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="p-5"><div className="text-xs font-medium text-slate-400">Total Emergencies</div><div className="mt-3 text-4xl font-bold text-slate-100">{total}</div></Card>
        <Card className="p-5"><div className="text-xs font-medium text-slate-400">Cascade Immediate</div><div className="mt-3 text-4xl font-bold text-red-300">{cascade}</div></Card>
        <Card className="p-5"><div className="text-xs font-medium text-slate-400">Standard Alerts</div><div className="mt-3 text-4xl font-bold text-amber-300">{standard}</div></Card>
        <Card className="p-5"><div className="text-xs font-medium text-slate-400">Morning Callbacks</div><div className="mt-3 text-4xl font-bold text-cyan-300">{callback}</div></Card>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onSimulate} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:brightness-105"><span>🚨</span> Simulate Emergency</button>
        <button onClick={() => setRefreshed(Date.now())} className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.04] px-4 py-2.5 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.08]"><span>🔄</span> Refresh</button>
        <button onClick={() => setHealthOpen(!healthOpen)} className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.06] px-4 py-2.5 text-sm font-semibold text-emerald-200 hover:bg-emerald-300/[0.12]"><span>💚</span> System Health</button>
        <span className="ml-auto self-center text-[10px] font-mono text-slate-600">Refreshed: {new Date(refreshed).toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}</span>
      </div>

      {healthOpen && (
        <Card className="p-5">
          <div className="flex items-center justify-between"><div className="text-sm font-semibold text-slate-100">System Health</div><LiveDot /></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[["API uptime", "99.97%", "Operational"], ["WhatsApp delivery", "99.2%", "Operational"], ["Database", "Healthy", "Primary · SA"], ["Queue depth", `${scenario.queueDepth} events`, scenario.status === "normal" ? "Normal" : scenario.status === "elevated" ? "Elevated" : "Incident"]].map(([label, value, detail]) => (
              <div key={label} className="rounded-xl border border-white/[0.06] bg-black/10 p-4">
                <div className="flex items-center justify-between text-[10px] text-slate-500">{label}<span className={cn("h-1.5 w-1.5 rounded-full", scenario.status === "normal" ? "bg-emerald-400" : scenario.status === "elevated" ? "bg-amber-400" : "bg-red-400")} /></div>
                <div className="mt-2 text-lg font-semibold text-slate-100">{value}</div>
                <div className={cn("mt-1 text-[10px]", scenario.status === "normal" ? "text-emerald-300" : scenario.status === "elevated" ? "text-amber-300" : "text-red-300")}>{detail}</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="border-b border-white/[0.06] px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-slate-100">Recent Emergencies</div>
            <span className="rounded-full border border-cyan-300/20 bg-cyan-300/[0.06] px-2.5 py-1 font-mono text-[10px] text-cyan-200">{total}</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead>
              <tr className="border-b border-white/[0.05] text-[9px] uppercase tracking-[.13em] text-slate-600">
                <th className="px-5 py-3 font-medium">Time</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Issue</th>
                <th className="px-4 py-3 font-medium">Score</th>
                <th className="px-4 py-3 font-medium">Routing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.045]">
              {jobs.map((job, i) => {
                const routing = job.priority >= 75 ? "CASCADE IMMEDIATE" : job.priority >= 40 ? "ALERT STANDARD" : "MORNING CALLBACK";
                const routingColor = job.priority >= 75 ? "text-red-300" : job.priority >= 40 ? "text-amber-300" : "text-cyan-300";
                const time = new Date(Date.now() - i * 60000).toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
                return (
                  <tr key={job.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3 font-mono text-[11px] text-slate-400">{time}</td>
                    <td className="px-4 py-3 text-xs text-slate-200">{job.technician === "Unassigned" ? "Customer" : job.title.split(" ")[0]}</td>
                    <td className="px-4 py-3 text-xs text-slate-300">{job.title}</td>
                    <td className="px-4 py-3"><PriorityBadge score={job.priority} /></td>
                    <td className={`px-4 py-3 font-mono text-[10px] font-semibold ${routingColor}`}>{routing}</td>
                  </tr>
                );
              })}
              {total === 0 && <tr><td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">No emergencies yet. Click &ldquo;Simulate Emergency&rdquo; to add one.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-5">
        <div className="mb-5 text-sm font-semibold text-slate-100">Aurora Command Status</div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div><div className="text-[10px] uppercase tracking-wider text-slate-500">Alerting Engine</div><div className="mt-2 text-sm font-semibold text-cyan-300">Aurora Command v1.0</div></div>
          <div><div className="text-[10px] uppercase tracking-wider text-slate-500">Active Channels</div><div className="mt-2 text-sm font-semibold text-cyan-300">📧 Email • 📱 SMS • 💬 WhatsApp • 🔔 Push</div></div>
          <div><div className="text-[10px] uppercase tracking-wider text-slate-500">Triage Engine</div><div className="mt-2 text-sm font-semibold text-cyan-300">5-Variable Priority Score</div></div>
          <div><div className="text-[10px] uppercase tracking-wider text-slate-500">Tier System</div><div className="mt-2 text-sm font-semibold text-cyan-300">Blueprint • Sentinel • Command</div></div>
        </div>
      </Card>
    </div>
  );
}"use client";

import { JarvisCore } from "../components/JarvisCore";
import { PhotoAnalysis } from "../components/PhotoAnalysis";
import { FounderGodView } from "../components/FounderGodView";
import { Notifications } from "../components/Notifications";
import { AuroraBot } from "../components/AuroraBot";
import { JobMap } from "../components/JobMap";
import { TeamSettings } from "../components/TeamSettings";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  LayoutDashboard, LifeBuoy, BriefcaseBusiness, Sparkles, Network, BarChart3,
  CreditCard, Settings, Plus, ArrowRight, ArrowLeft, Check, CheckCircle2,
  Clock3, MapPin, Shield, ShieldAlert, Zap, Radio, MessageSquare,
  Building2, Activity, FileText, Headphones, Phone, ChevronLeft, ChevronRight,
  ChevronDown, Bell, Search, Menu, X, MoreHorizontal,
  Sun, Moon, Monitor, LogOut,
} from "lucide-react";
import {
  triage, type IssueType, type PropertyType, type CustomerType,
} from "../lib/triage";

type Screen =
  | "Overview"
  | "Customer Intake"
  | "Technician View"
  | "Jarvis"
  | "Super Admin"
  | "Founder View"
  | "Pricing"
  | "Settings";

type JobStatus = "Dispatched" | "Accepted" | "En route" | "Resolved";
type Role = "founder" | "insurer" | "technician" | "customer";

type Job = {
  id: string;
  title: string;
  issueType: IssueType;
  suburb: string;
  address: string;
  technician: string;
  elapsed: string;
  status: JobStatus;
  priority: number;
  propertyType: PropertyType;
  customerType: CustomerType;
};

type Technician = { name: string; trade: string; area: string; status: string; initials: string };
type TenantKpis = { onDuty: string; avgResponse: string; sla: string; slaChange: string };
type TenantScenario = { status: "normal" | "elevated" | "incident"; queueDepth: number; lastIncident: string };
type TenantPortfolio = { mrr: number; growth: number; churnRisk: number; totalJobs: number; avgResolution: string };

const TENANTS = [
  { name: "Cape Town Nightworks", tier: "Command", status: "Active", sla: "94.8%" },
  { name: "Durban Metro Plumbing", tier: "Sentinel", status: "Active", sla: "92.6%" },
  { name: "Ami Assist Demo Network", tier: "Command", status: "Active", sla: "96.2%" },
  { name: "Hollard Home Assist Demo", tier: "Sentinel", status: "Active", sla: "91.4%" },
  { name: "Joburg Pro Assist", tier: "Blueprint", status: "Trial", sla: "78.3%" },
  { name: "Sanlam Enterprise Network", tier: "Command", status: "Active", sla: "98.7%" },
];

const INITIAL_JOBS: Job[] = [
  { id: "AUR-2841", title: "Geyser burst — active leak", issueType: "geyser_burst", suburb: "Gardens, Cape Town", address: "14 Kloof Street, Gardens, Cape Town", technician: "Sipho Mbeki", elapsed: "22 min ago", status: "Accepted", priority: 91, propertyType: "residential", customerType: "insurer_panel" },
  { id: "AUR-2839", title: "DB board fault, no power", issueType: "db_board_fault", suburb: "Umgeni, Durban", address: "7 Umgeni Road, Durban", technician: "Thabo Nkosi", elapsed: "6 min ago", status: "En route", priority: 84, propertyType: "commercial", customerType: "returning" },
  { id: "AUR-2828", title: "Burst pipe — kitchen", issueType: "burst_pipe", suburb: "Rosebank, Johannesburg", address: "22 Oxford Road, Rosebank", technician: "Lerato Dlamini", elapsed: "1h ago", status: "Resolved", priority: 62, propertyType: "residential", customerType: "new" },
  { id: "AUR-2844", title: "Geyser not heating", issueType: "geyser_not_heating", suburb: "Sea Point, Cape Town", address: "31 Regent Road, Sea Point", technician: "Unassigned", elapsed: "3 min ago", status: "Dispatched", priority: 58, propertyType: "body_corporate", customerType: "insurer_panel" },
  { id: "AUR-2845", title: "Electrical fault — partial power", issueType: "electrical_partial", suburb: "Berea, Durban", address: "21 Currie Road, Berea", technician: "Thabo Nkosi", elapsed: "14 min ago", status: "Accepted", priority: 54, propertyType: "residential", customerType: "returning" },
];

const DURBAN_JOBS: Job[] = [
  { id: "DBN-4410", title: "Burst pipe — kitchen ceiling", issueType: "burst_pipe", suburb: "Berea, Durban", address: "21 Currie Road, Berea, Durban", technician: "Sipho Ngcobo", elapsed: "8 min ago", status: "Dispatched", priority: 76, propertyType: "residential", customerType: "insurer_panel" },
  { id: "DBN-4409", title: "DB board fault — no power", issueType: "db_board_fault", suburb: "Umhlanga, Durban", address: "48 Lagoon Drive, Umhlanga", technician: "Thabo Nkosi", elapsed: "22 min ago", status: "Accepted", priority: 88, propertyType: "commercial", customerType: "returning" },
  { id: "DBN-4407", title: "Geyser leak — slow drip", issueType: "geyser_not_heating", suburb: "Durban North", address: "7 Langeberg Rd, Durban North", technician: "Unassigned", elapsed: "45 min ago", status: "Dispatched", priority: 51, propertyType: "residential", customerType: "new" },
  { id: "DBN-4403", title: "Geyser burst — flat roof", issueType: "geyser_burst", suburb: "Pinetown, Durban", address: "12 Josiah Gumede Rd, Pinetown", technician: "Sipho Ngcobo", elapsed: "1h ago", status: "Resolved", priority: 93, propertyType: "residential", customerType: "insurer_panel" },
];

const AMI_JOBS: Job[] = [
  { id: "AMI-8821", title: "Geyser burst — active flood", issueType: "geyser_burst", suburb: "Sandton, GP", address: "12 Rivonia Road, Sandton", technician: "Lerato Dlamini", elapsed: "4 min ago", status: "En route", priority: 94, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "AMI-8819", title: "Locksmith — keys locked in car", issueType: "routine", suburb: "Rosebank, GP", address: "50 Oxford Road, Rosebank", technician: "Thabo Nkosi", elapsed: "12 min ago", status: "Accepted", priority: 68, propertyType: "residential", customerType: "insurer_panel" },
  { id: "AMI-8817", title: "Electrical fault — partial outage", issueType: "electrical_partial", suburb: "Pretoria CBD", address: "44 Church Street, Pretoria CBD", technician: "Sipho Mbeki", elapsed: "33 min ago", status: "Resolved", priority: 47, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "AMI-8812", title: "HVAC not cooling — boardroom", issueType: "electrical_partial", suburb: "Midrand, GP", address: "9 Richards Drive, Midrand", technician: "Zanele Mokoena", elapsed: "1h ago", status: "Resolved", priority: 55, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "AMI-8805", title: "Burst pipe — retail backroom", issueType: "burst_pipe", suburb: "Centurion, GP", address: "3 John Vorster Drive, Centurion", technician: "Lerato Dlamini", elapsed: "2h ago", status: "Resolved", priority: 72, propertyType: "commercial", customerType: "insurer_panel" },
];

const HOLLARD_JOBS: Job[] = [
  { id: "HOL-3301", title: "Burst geyser — ceiling damage", issueType: "geyser_burst", suburb: "Cape Town CBD", address: "1 Adderley Street, Cape Town", technician: "Sipho Mbeki", elapsed: "6 min ago", status: "Accepted", priority: 89, propertyType: "body_corporate", customerType: "insurer_panel" },
  { id: "HOL-3298", title: "Pipe burst — garden line", issueType: "burst_pipe", suburb: "Constantia, WC", address: "12 Spaanschemat River Rd, Constantia", technician: "Lerato Dlamini", elapsed: "18 min ago", status: "Dispatched", priority: 71, propertyType: "residential", customerType: "returning" },
  { id: "HOL-3295", title: "Geyser fault — no hot water", issueType: "geyser_not_heating", suburb: "Bellville, WC", address: "7 Voortrekker Rd, Bellville", technician: "Unassigned", elapsed: "40 min ago", status: "Dispatched", priority: 55, propertyType: "residential", customerType: "insurer_panel" },
];

const JOBURG_JOBS: Job[] = [
  { id: "JHB-1102", title: "Burst pipe — apartment block", issueType: "burst_pipe", suburb: "Soweto, GP", address: "12 Vilakazi Street, Soweto", technician: "Bongani Mthembu", elapsed: "2h ago", status: "Dispatched", priority: 78, propertyType: "body_corporate", customerType: "new" },
  { id: "JHB-1101", title: "Electrical fault — no power", issueType: "electrical_partial", suburb: "Kempton Park", address: "9 CR Swart Drive, Kempton Park", technician: "Pieter Botha", elapsed: "3h ago", status: "En route", priority: 71, propertyType: "residential", customerType: "new" },
  { id: "JHB-1099", title: "Geyser leak — slow drip", issueType: "geyser_not_heating", suburb: "Roodepoort", address: "7 Main Reef Road, Roodepoort", technician: "Bongani Mthembu", elapsed: "4h ago", status: "Accepted", priority: 55, propertyType: "residential", customerType: "new" },
  { id: "JHB-1098", title: "Geyser burst — active leak", issueType: "geyser_burst", suburb: "Bedfordview", address: "22 Van Buuren Road, Bedfordview", technician: "Pieter Botha", elapsed: "5h ago", status: "Dispatched", priority: 82, propertyType: "residential", customerType: "new" },
];

const SANLAM_JOBS: Job[] = [
  { id: "SLM-7712", title: "Geyser burst — active flood", issueType: "geyser_burst", suburb: "Sandton, GP", address: "15 Alice Lane, Sandton", technician: "Mandla Zulu", elapsed: "2 min ago", status: "Accepted", priority: 94, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "SLM-7711", title: "DB board fault — no power", issueType: "db_board_fault", suburb: "Rosebank, GP", address: "50 Oxford Road, Rosebank", technician: "Kgosi Moyo", elapsed: "8 min ago", status: "En route", priority: 88, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "SLM-7710", title: "Burst pipe — office kitchen", issueType: "burst_pipe", suburb: "Midrand, GP", address: "9 Richards Drive, Midrand", technician: "Thabo Sithole", elapsed: "12 min ago", status: "Resolved", priority: 68, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "SLM-7709", title: "HVAC not cooling", issueType: "electrical_partial", suburb: "Pretoria CBD", address: "44 Church Street, Pretoria", technician: "Naledi Dube", elapsed: "25 min ago", status: "Resolved", priority: 51, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "SLM-7708", title: "Geyser not heating", issueType: "geyser_not_heating", suburb: "Fourways, GP", address: "3 Witkoppen Road, Fourways", technician: "Reabetswe Mogale", elapsed: "40 min ago", status: "Resolved", priority: 62, propertyType: "residential", customerType: "insurer_panel" },
  { id: "SLM-7707", title: "Burst pipe — retail backroom", issueType: "burst_pipe", suburb: "Soweto, GP", address: "12 Vilakazi Street, Soweto", technician: "Sizwe Ndlovu", elapsed: "1h ago", status: "Resolved", priority: 74, propertyType: "commercial", customerType: "insurer_panel" },
  { id: "SLM-7706", title: "Electrical fault — partial power", issueType: "electrical_partial", suburb: "Krugersdorp, GP", address: "7 Voortrekker Road, Krugersdorp", technician: "Lebo Mahlangu", elapsed: "1h ago", status: "Resolved", priority: 66, propertyType: "residential", customerType: "insurer_panel" },
];

const TENANT_DATA: Record<string, {
  jobs: Job[]; kpis: TenantKpis; technicians: Technician[]; insurerAdmin: { name: string; title: string; initials: string };
  region: string; scenario: TenantScenario; portfolio: TenantPortfolio;
}> = {
  "Cape Town Nightworks": {
    jobs: INITIAL_JOBS,
    kpis: { onDuty: "03 / 04", avgResponse: "18m", sla: "94.8%", slaChange: "+2.3% this month" },
    technicians: [
      { name: "Sipho Mbeki", trade: "Plumbing", area: "Gardens · City Bowl", status: "On duty", initials: "SM" },
      { name: "Thabo Nkosi", trade: "Electrical", area: "Claremont · Rondebosch", status: "On job", initials: "TN" },
      { name: "Lerato Dlamini", trade: "Plumbing", area: "Sea Point · Green Point", status: "On duty", initials: "LD" },
      { name: "Zanele Mokoena", trade: "HVAC", area: "V&A Waterfront", status: "Off duty", initials: "ZM" },
    ],
    insurerAdmin: { name: "Megan Jacobs", title: "Operations · Cape Town Nightworks", initials: "MJ" },
    region: "Cape Town",
    scenario: { status: "normal", queueDepth: 12, lastIncident: "None in the last 30 days" },
    portfolio: { mrr: 5996, growth: 8.4, churnRisk: 2.1, totalJobs: 8, avgResolution: "18m" },
  },
  "Durban Metro Plumbing": {
    jobs: DURBAN_JOBS,
    kpis: { onDuty: "02 / 03", avgResponse: "24m", sla: "92.6%", slaChange: "+0.8% this month" },
    technicians: [
      { name: "Sipho Ngcobo", trade: "Plumbing", area: "Berea · Musgrave", status: "On duty", initials: "SN" },
      { name: "Thabo Nkosi", trade: "Electrical", area: "Umhlanga · La Lucia", status: "On job", initials: "TN" },
      { name: "Naledi Khumalo", trade: "Plumbing", area: "Durban North", status: "Off duty", initials: "NK" },
    ],
    insurerAdmin: { name: "Ravi Naidoo", title: "Operations · Durban Metro Plumbing", initials: "RN" },
    region: "Durban",
    scenario: { status: "elevated", queueDepth: 27, lastIncident: "WhatsApp delivery lag — 4 min delay, resolved" },
    portfolio: { mrr: 14800, growth: 4.2, churnRisk: 5.4, totalJobs: 11, avgResolution: "24m" },
  },
  "Ami Assist Demo Network": {
    jobs: AMI_JOBS,
    kpis: { onDuty: "04 / 04", avgResponse: "14m", sla: "96.2%", slaChange: "+3.1% this month" },
    technicians: [
      { name: "Lerato Dlamini", trade: "Plumbing", area: "Sandton · Bryanston", status: "On duty", initials: "LD" },
      { name: "Thabo Nkosi", trade: "Electrical", area: "Rosebank · Parktown", status: "On job", initials: "TN" },
      { name: "Sipho Mbeki", trade: "Plumbing", area: "Midrand · Centurion", status: "On duty", initials: "SM" },
      { name: "Zanele Mokoena", trade: "HVAC", area: "Pretoria CBD", status: "On duty", initials: "ZM" },
    ],
    insurerAdmin: { name: "Palesa Mokoena", title: "Operations · Ami Assist", initials: "PM" },
    region: "Gauteng",
    scenario: { status: "normal", queueDepth: 8, lastIncident: "None in the last 30 days" },
    portfolio: { mrr: 8200, growth: 12.1, churnRisk: 1.2, totalJobs: 14, avgResolution: "14m" },
  },
  "Hollard Home Assist Demo": {
    jobs: HOLLARD_JOBS,
    kpis: { onDuty: "02 / 03", avgResponse: "28m", sla: "91.4%", slaChange: "-1.2% this month" },
    technicians: [
      { name: "Sipho Mbeki", trade: "Plumbing", area: "Cape Town CBD", status: "On duty", initials: "SM" },
      { name: "Lerato Dlamini", trade: "Plumbing", area: "Constantia · Tokai", status: "On job", initials: "LD" },
      { name: "Ruan van der Merwe", trade: "Electrical", area: "Bellville · Durbanville", status: "Off duty", initials: "RM" },
    ],
    insurerAdmin: { name: "Lindiwe Dube", title: "Operations · Hollard Home Assist", initials: "LD" },
    region: "Western Cape",
    scenario: { status: "incident", queueDepth: 41, lastIncident: "SLA breach on HOL-3295 — response 42m vs 30m target" },
    portfolio: { mrr: 3400, growth: -2.8, churnRisk: 11.7, totalJobs: 5, avgResolution: "28m" },
  },
  "Joburg Pro Assist": {
    jobs: JOBURG_JOBS,
    kpis: { onDuty: "01 / 02", avgResponse: "47m", sla: "78.3%", slaChange: "-9.1% this month" },
    technicians: [
      { name: "Bongani Mthembu", trade: "Plumbing", area: "Soweto · Roodepoort", status: "Off duty", initials: "BM" },
      { name: "Pieter Botha", trade: "Electrical", area: "Kempton Park · Bedfordview", status: "On job", initials: "PB" },
    ],
    insurerAdmin: { name: "Zodwa Khumalo", title: "Operations · Joburg Pro Assist", initials: "ZK" },
    region: "Johannesburg",
    scenario: { status: "incident", queueDepth: 63, lastIncident: "Multiple SLA breaches — 3 jobs over 90min without acceptance" },
    portfolio: { mrr: 1800, growth: -15.4, churnRisk: 28.4, totalJobs: 4, avgResolution: "47m" },
  },
  "Sanlam Enterprise Network": {
    jobs: SANLAM_JOBS,
    kpis: { onDuty: "06 / 08", avgResponse: "11m", sla: "98.7%", slaChange: "+1.4% this month" },
    technicians: [
      { name: "Mandla Zulu", trade: "Plumbing", area: "Sandton · Bryanston", status: "On duty", initials: "MZ" },
      { name: "Kgosi Moyo", trade: "Electrical", area: "Rosebank · Parktown", status: "On duty", initials: "KM" },
      { name: "Thabo Sithole", trade: "Plumbing", area: "Midrand · Centurion", status: "On job", initials: "TS" },
      { name: "Naledi Dube", trade: "HVAC", area: "Pretoria CBD", status: "On duty", initials: "ND" },
      { name: "Reabetswe Mogale", trade: "Plumbing", area: "Fourways · Lanseria", status: "On duty", initials: "RM" },
      { name: "Sizwe Ndlovu", trade: "Electrical", area: "Soweto · Alexandra", status: "On job", initials: "SN" },
      { name: "Johan Pretorius", trade: "HVAC", area: "Vereeniging · Vanderbijlpark", status: "Off duty", initials: "JP" },
      { name: "Lebo Mahlangu", trade: "Plumbing", area: "Krugersdorp · Roodepoort", status: "On duty", initials: "LM" },
    ],
    insurerAdmin: { name: "Dumisani Nkosi", title: "Operations Director · Sanlam", initials: "DN" },
    region: "Gauteng",
    scenario: { status: "normal", queueDepth: 45, lastIncident: "Enterprise SLA · all nominal" },
    portfolio: { mrr: 45600, growth: 22.8, churnRisk: 0.8, totalJobs: 27, avgResolution: "11m" },
  },
};

const NAV_ITEMS: { label: Screen; icon: typeof LayoutDashboard; group?: string }[] = [
  { label: "Overview", icon: LayoutDashboard, group: "WORKSPACE" },
  { label: "Customer Intake", icon: LifeBuoy },
  { label: "Technician View", icon: BriefcaseBusiness },
  { label: "Jarvis", icon: Sparkles, group: "INTELLIGENCE" },
  { label: "Super Admin", icon: Network, group: "PLATFORM" },
  { label: "Founder View", icon: BarChart3 },
  { label: "Pricing", icon: CreditCard, group: "ACCOUNT" },
  { label: "Settings", icon: Settings },
];

const ROLE_NAV: Record<Role, Screen[]> = {
  founder: ["Overview", "Customer Intake", "Technician View", "Jarvis", "Super Admin", "Founder View", "Pricing", "Settings"],
  insurer: ["Overview", "Customer Intake", "Technician View", "Jarvis", "Super Admin", "Settings"],
  technician: ["Technician View", "Jarvis", "Settings"],
  customer: ["Customer Intake"],
};

const NAV_LABEL_OVERRIDE: Record<Role, Partial<Record<Screen, string>>> = {
  founder: {},
  insurer: { "Customer Intake": "Complaints" },
  technician: {},
  customer: { "Customer Intake": "Report Emergency" },
};

const ROLE_USER: Record<Role, { name: string; title: string; initials: string }> = {
  founder: { name: "Jonathan Kahutu", title: "Founder & CEO", initials: "JK" },
  insurer: { name: "Megan Jacobs", title: "Operations · Cape Town Nightworks", initials: "MJ" },
  technician: { name: "Sipho Mbeki", title: "Plumbing · City Bowl", initials: "SM" },
  customer: { name: "Nomsa Khumalo", title: "Policyholder", initials: "NK" },
};

const cn = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

function ThemeStyles() {
  return (
    <style>{`
      @keyframes spin-slow { to { transform: rotate(360deg); } }
      @keyframes wave { 0%,100% { transform: scaleY(.45); opacity: .55; } 50% { transform: scaleY(1); opacity: 1; } }
      .animate-spin-slow { animation: spin-slow 18s linear infinite; }
      .wave-bar { animation: wave 1s ease-in-out infinite; }
      .orb-glow { box-shadow: 0 0 36px rgba(0,229,255,.25), inset 0 0 35px rgba(0,229,255,.12); }

      :root, html[data-theme="dark"] {
        --theme-bg: #060b14;
        --theme-sidebar: #080f1c;
        --theme-header: #0b1422;
        --theme-card: #0f172a;
        --theme-input: #0a1321;
        --theme-drawer: #09111e;
      }
      html[data-theme="light"] {
        --theme-bg: #f1f5f9;
        --theme-sidebar: #ffffff;
        --theme-header: #ffffff;
        --theme-card: #ffffff;
        --theme-input: #ffffff;
        --theme-drawer: #ffffff;
      }

      html[data-theme="light"] .text-slate-50  { color: #0f172a !important; }
      html[data-theme="light"] .text-slate-100 { color: #0f172a !important; }
      html[data-theme="light"] .text-slate-200 { color: #1e293b !important; }
      html[data-theme="light"] .text-slate-300 { color: #334155 !important; }
      html[data-theme="light"] .text-slate-400 { color: #475569 !important; }
      html[data-theme="light"] .text-slate-500 { color: #64748b !important; }
      html[data-theme="light"] .text-slate-600 { color: #64748b !important; }
      html[data-theme="light"] .text-slate-700 { color: #94a3b8 !important; }

      html[data-theme="light"] .text-cyan-100    { color: #0e7490 !important; }
      html[data-theme="light"] .text-cyan-200    { color: #0e7490 !important; }
      html[data-theme="light"] .text-cyan-300    { color: #0891b2 !important; }
      html[data-theme="light"] .text-cyan-300\\/75 { color: rgba(8, 145, 178, 0.9) !important; }
      html[data-theme="light"] .text-emerald-200 { color: #059669 !important; }
      html[data-theme="light"] .text-emerald-300 { color: #059669 !important; }
      html[data-theme="light"] .text-amber-200   { color: #b45309 !important; }
      html[data-theme="light"] .text-amber-300   { color: #b45309 !important; }
      html[data-theme="light"] .text-red-200     { color: #dc2626 !important; }
      html[data-theme="light"] .text-red-300     { color: #dc2626 !important; }
      html[data-theme="light"] .text-violet-200  { color: #7c3aed !important; }
      html[data-theme="light"] .text-violet-300  { color: #7c3aed !important; }

      html[data-theme="light"] .bg-\\[\\#060b14\\]      { background-color: #f1f5f9 !important; }
      html[data-theme="light"] .bg-\\[\\#060b14\\]\\/90 { background-color: rgba(255,255,255,0.92) !important; }
      html[data-theme="light"] .bg-\\[\\#080f1c\\]      { background-color: #ffffff !important; }
      html[data-theme="light"] .bg-\\[\\#0b1422\\]      { background-color: #ffffff !important; }
      html[data-theme="light"] .bg-\\[\\#0a1321\\]      { background-color: #ffffff !important; }
      html[data-theme="light"] .bg-\\[\\#09111e\\]      { background-color: #ffffff !important; }
      html[data-theme="light"] .bg-\\[\\#0d1727\\]      { background-color: #ffffff !important; }
      html[data-theme="light"] .bg-\\[\\#0f1c2b\\]      { background-color: #ffffff !important; }

      html[data-theme="light"] .bg-white\\/\\[0\\.02\\]  { background-color: rgba(15,23,42,0.03) !important; }
      html[data-theme="light"] .bg-white\\/\\[0\\.025\\] { background-color: rgba(15,23,42,0.04) !important; }
      html[data-theme="light"] .bg-white\\/\\[0\\.035\\] { background-color: rgba(15,23,42,0.05) !important; }
      html[data-theme="light"] .bg-white\\/\\[0\\.04\\]  { background-color: rgba(15,23,42,0.06) !important; }
      html[data-theme="light"] .bg-white\\/\\[0\\.05\\]  { background-color: rgba(15,23,42,0.07) !important; }
      html[data-theme="light"] .bg-black\\/10           { background-color: rgba(15,23,42,0.04) !important; }
      html[data-theme="light"] .bg-black\\/20           { background-color: rgba(15,23,42,0.06) !important; }
      html[data-theme="light"] .bg-black\\/55           { background-color: rgba(15,23,42,0.45) !important; }

      html[data-theme="light"] .border-white\\/\\[0\\.05\\] { border-color: rgba(15,23,42,0.07) !important; }
      html[data-theme="light"] .border-white\\/\\[0\\.06\\] { border-color: rgba(15,23,42,0.09) !important; }
      html[data-theme="light"] .border-white\\/\\[0\\.07\\] { border-color: rgba(15,23,42,0.11) !important; }
      html[data-theme="light"] .border-white\\/\\[0\\.08\\] { border-color: rgba(15,23,42,0.13) !important; }
      html[data-theme="light"] .divide-white\\/\\[0\\.045\\] > * + * { border-color: rgba(15,23,42,0.07) !important; }

      html[data-theme="light"] .hover\\:bg-white\\/\\[0\\.02\\]:hover  { background-color: rgba(15,23,42,0.03) !important; }
      html[data-theme="light"] .hover\\:bg-white\\/\\[0\\.025\\]:hover { background-color: rgba(15,23,42,0.04) !important; }
      html[data-theme="light"] .hover\\:bg-white\\/\\[0\\.035\\]:hover { background-color: rgba(15,23,42,0.05) !important; }
      html[data-theme="light"] .hover\\:bg-white\\/\\[0\\.04\\]:hover  { background-color: rgba(15,23,42,0.06) !important; }
      html[data-theme="light"] .hover\\:bg-white\\/\\[0\\.05\\]:hover  { background-color: rgba(15,23,42,0.07) !important; }
    `}</style>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-cyan-300/15 bg-[var(--theme-card)] shadow-[inset_0_1px_0_rgba(255,255,255,0.025),0_14px_44px_rgba(0,0,0,0.12)] backdrop-blur-sm", className)}>
      {children}
    </section>
  );
}

function LiveDot() {
  return <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400"><span className="absolute inset-[-3px] animate-ping rounded-full bg-emerald-400/40" /></span>;
}

function PriorityBadge({ score }: { score: number }) {
  const color = score >= 75 ? "border-red-400/25 bg-red-400/10 text-red-300" : score >= 55 ? "border-amber-300/25 bg-amber-300/10 text-amber-200" : "border-cyan-300/20 bg-cyan-300/[0.06] text-cyan-200";
  return <span className={cn("inline-flex items-center gap-1 rounded-lg border px-2 py-1 font-mono text-[11px]", color)}><Zap size={11} />{score}</span>;
}

function StatusBadge({ status }: { status: JobStatus }) {
  const color = status === "Resolved" ? "border-emerald-300/20 bg-emerald-300/[0.08] text-emerald-300" : status === "En route" ? "border-cyan-300/20 bg-cyan-300/[0.07] text-cyan-200" : status === "Accepted" ? "border-violet-300/20 bg-violet-300/[0.08] text-violet-200" : "border-amber-300/20 bg-amber-300/[0.08] text-amber-200";
  return <span className={cn("rounded-full border px-2.5 py-1 text-[10px] font-medium", color)}>{status}</span>;
}

function StatCard({ label, value, change, icon: Icon, accent = "cyan" }: { label: string; value: string; change?: string; icon: typeof Activity; accent?: "cyan" | "green" | "purple" | "amber" }) {
  const colors = { cyan: "bg-cyan-300/10 text-cyan-300", green: "bg-emerald-400/10 text-emerald-300", purple: "bg-violet-400/10 text-violet-300", amber: "bg-amber-300/10 text-amber-200" };
  return (
    <Card className="p-4 md:p-5">
      <div className="flex items-start justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span className={cn("rounded-lg p-2", colors[accent])}><Icon size={16} /></span>
      </div>
      <div className="mt-4 font-bold text-[27px] tracking-tight text-slate-100">{value}</div>
      {change && <div className="mt-1 text-xs text-emerald-300">{change}</div>}
    </Card>
  );
}

function PageHeading({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[radial-gradient(ellipse_at_4%_0%,rgba(0,229,255,0.09),transparent_47%)] px-1 py-2 md:flex-row md:items-end">
      <div>
        {eyebrow && <div className="mb-2 font-mono text-[10px] tracking-[.2em] text-cyan-300/75">{eyebrow}</div>}
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50 md:text-[30px]">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

function Breakdown({ result }: { result: ReturnType<typeof triage> }) {
  const rows: [string, number, string][] = [
    ["Temporal risk", result.breakdown.temporalRisk, "25%"],
    ["Issue severity", result.breakdown.issueSeverity, "30%"],
    ["Recovery probability", result.breakdown.recoveryProb, "20%"],
    ["Property risk", result.breakdown.propertyRisk, "15%"],
    ["Customer history", result.breakdown.customerHist, "10%"],
  ];
  return (
    <div className="rounded-xl border border-white/[0.07] bg-black/10 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-xs font-semibold text-slate-200">Priority score breakdown</div>
        <div className="font-mono text-lg font-semibold text-cyan-200">{result.score}<span className="text-xs text-slate-500"> / 100</span></div>
      </div>
      <div className="space-y-2">
        {rows.map(([label, value, weight]) => (
          <div key={label} className="grid grid-cols-[1fr_34px_34px] items-center gap-2 text-[11px]">
            <span className="text-slate-400">{label}</span>
            <span className="text-right font-mono text-slate-300">{value}</span>
            <span className="text-right font-mono text-slate-600">{weight}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Clock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!now) return <>--:--:--</>;
  return <>{now.toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}</>;
}

function PortfolioChart() {
  const clients = [
    { name: "Cape Town Nightworks", region: "WC", mrr: 5996, growth: 8.4, churn: 2.1, status: "" },
    { name: "Durban Metro", region: "KZN", mrr: 14800, growth: 4.2, churn: 5.4, status: "" },
    { name: "Ami Assist", region: "GP", mrr: 8200, growth: 12.1, churn: 1.2, status: "" },
    { name: "Hollard Home", region: "WC", mrr: 3400, growth: -2.8, churn: 11.7, status: "" },
    { name: "Joburg Pro Assist", region: "GP", mrr: 1800, growth: -15.4, churn: 28.4, status: "TRIAL" },
    { name: "Sanlam Enterprise", region: "GP", mrr: 45600, growth: 22.8, churn: 0.8, status: "ENTERPRISE" },
  ];
  const maxMrr = Math.max(...clients.map((c) => c.mrr));
  const totalMrr = clients.reduce((s, c) => s + c.mrr, 0);
  const worst = [...clients].sort((a, b) => a.growth - b.growth)[0];
  const best = [...clients].sort((a, b) => b.growth - a.growth)[0];

  return (
    <Card className="p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-100"><BarChart3 size={15} className="text-cyan-300" /> Portfolio performance</div>
          <div className="mt-1 text-xs text-slate-500">Monthly recurring revenue by client · growth and churn risk</div>
        </div>
        <div className="flex items-end gap-6">
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Total MRR</div>
            <div className="mt-1 text-2xl font-bold text-slate-100">R{totalMrr.toLocaleString("en-ZA")}</div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Best performer</div>
            <div className="mt-1 text-sm font-semibold text-emerald-300">{best.name} · +{best.growth}%</div>
          </div>
        </div>
      </div>

      <div className="mt-7 space-y-4">
        {clients.map((client) => {
          const widthPct = Math.max(2, (client.mrr / maxMrr) * 100);
          const isWorst = client === worst;
          const isBest = client === best;
          return (
            <div key={client.name}>
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-200">
                  <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[9px] text-slate-500">{client.region}</span>
                  {client.name}
                  {client.status && <span className="rounded bg-violet-400/10 px-1.5 py-0.5 font-mono text-[8px] font-bold tracking-wider text-violet-300">{client.status}</span>}
                </span>
                <span className={cn("font-mono text-[11px]", client.growth >= 0 ? "text-emerald-300" : "text-red-300")}>
                  {client.growth >= 0 ? "+" : ""}{client.growth}%
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-3">
                <div className="relative h-7 flex-1 overflow-hidden rounded-md bg-white/[0.04]">
                  <div
                    className={cn(
                      "h-full rounded-md transition-all",
                      isWorst ? "bg-gradient-to-r from-red-400/70 to-red-300"
                        : isBest ? "bg-gradient-to-r from-violet-400/70 to-violet-300"
                        : "bg-gradient-to-r from-cyan-400/70 to-cyan-300"
                    )}
                    style={{ width: `${widthPct}%` }}
                  />
                  {client.growth < 0 && (
                    <div className="absolute inset-y-0 right-2 flex items-center text-[10px] font-semibold text-red-200">↓</div>
                  )}
                </div>
                <span className="w-20 text-right font-mono text-xs text-slate-300">R{client.mrr.toLocaleString("en-ZA")}</span>
              </div>
              {isWorst && (
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-red-300/20 bg-red-300/[0.06] px-2.5 py-1.5 text-[10px] text-red-200">
                  <ShieldAlert size={11} /> Falling off — churn risk {client.churn}%. Schedule a retention call this week.
                </div>
              )}
              {isBest && (
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-violet-300/20 bg-violet-300/[0.06] px-2.5 py-1.5 text-[10px] text-violet-200">
                  <Sparkles size={11} /> Top performer — consider upsell (Command → dedicated account manager).
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function LoginScreen({ onLogin }: { onLogin: (params: { role: Role; tenant: string }) => void }) {
  const [selectedRole, setSelectedRole] = useState<Role>("founder");
  const [selectedTenant, setSelectedTenant] = useState(TENANTS[0].name);
  const isFounder = selectedRole === "founder";

  const roles: { value: Role; label: string; description: string; icon: typeof Activity }[] = [
    { value: "founder", label: "Founder", description: "Full access · God Mode", icon: Network },
    { value: "insurer", label: "Insurer Admin", description: "Panel operations", icon: Building2 },
    { value: "technician", label: "Technician", description: "Field dispatch", icon: BriefcaseBusiness },
    { value: "customer", label: "Customer", description: "Report emergency", icon: LifeBuoy },
  ];

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--theme-bg)] px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <img src="/aurora-technologies-logo.jpeg" alt="Aurora" className="mx-auto h-14 w-14 rounded-2xl object-cover" />
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-50">Aurora Command</h1>
          <p className="mt-2 text-sm text-slate-400">Sign in to your after-hours response network</p>
        </div>

        <Card className="p-6 md:p-7">
          <div className="space-y-6">
            <div>
              <label className="mb-2 block font-mono text-[10px] tracking-[.16em] text-slate-500">WORKSPACE</label>
              <div className="relative">
                <select
                  value={selectedTenant}
                  onChange={(e) => setSelectedTenant(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-white/[0.08] bg-[var(--theme-input)] py-3 pl-4 pr-10 text-sm font-medium text-slate-200 outline-none focus:border-cyan-300/40"
                >
                  {TENANTS.map((t) => <option key={t.name}>{t.name}</option>)}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-4 text-slate-500" size={16} />
              </div>
            </div>

            <div>
              <label className="mb-2 block font-mono text-[10px] tracking-[.16em] text-slate-500">ROLE</label>
              <div className="grid gap-2 sm:grid-cols-2">
                {roles.map((role) => {
                  const active = selectedRole === role.value;
                  return (
                    <button
                      key={role.value}
                      onClick={() => setSelectedRole(role.value)}
                      className={cn(
                        "flex items-start gap-3 rounded-xl border p-3 text-left transition",
                        active
                          ? role.value === "founder"
                            ? "border-violet-300/40 bg-violet-300/[0.08]"
                            : "border-cyan-300/40 bg-cyan-300/[0.08]"
                          : "border-white/[0.08] hover:border-white/[0.15]",
                      )}
                    >
                      <span className={cn(
                        "rounded-lg p-1.5",
                        role.value === "founder" ? "bg-violet-300/10 text-violet-300" : "bg-cyan-300/10 text-cyan-300",
                      )}>
                        <role.icon size={14} />
                      </span>
                      <span className="flex-1">
                        <span className="block text-xs font-semibold text-slate-100">{role.label}</span>
                        <span className="mt-0.5 block text-[10px] text-slate-500">{role.description}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => onLogin({ role: selectedRole, tenant: selectedTenant })}
              className={cn(
                "w-full rounded-xl px-4 py-3 text-sm font-semibold",
                isFounder
                  ? "bg-gradient-to-r from-violet-400 to-violet-500 text-white hover:brightness-110"
                  : "bg-gradient-to-r from-cyan-300 to-cyan-400 text-slate-950 hover:brightness-105",
              )}
            >
              {isFounder ? "Enter God Mode" : `Sign in as ${roles.find((r) => r.value === selectedRole)?.label}`}
            </button>

            <div className="flex items-center gap-2 text-[10px] text-slate-500">
              <Shield size={12} className="text-emerald-300" />
              Demo environment — any credentials accepted. Production will require proper authentication.
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function Home() {
  const [authed, setAuthed] = useState(false);
  const [screen, setScreen] = useState<Screen>("Overview");
  const [role, setRole] = useState<Role>("founder");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tenant, setTenant] = useState(TENANTS[0].name);
  const tenantData = TENANT_DATA[tenant] ?? TENANT_DATA["Cape Town Nightworks"];
  const [jobs, setJobs] = useState<Job[]>(tenantData.jobs);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [toast, setToast] = useState("");
  const [theme, setTheme] = useState<"system" | "dark" | "light">("system");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem("aurora-theme");
    if (stored === "system" || stored === "dark" || stored === "light") setTheme(stored);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem("aurora-theme", theme);
    const apply = () => {
      const effective = theme === "system"
        ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
        : theme;
      document.documentElement.setAttribute("data-theme", effective);
    };
    apply();
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    setJobs(TENANT_DATA[tenant]?.jobs ?? INITIAL_JOBS);
  }, [tenant]);

  const currentUser = useMemo(() => {
    if (role === "insurer") return tenantData.insurerAdmin;
    if (role === "technician") {
      const tech = tenantData.technicians[0];
      return { name: tech.name, title: `${tech.trade} · ${tech.area}`, initials: tech.initials };
    }
    return ROLE_USER[role];
  }, [role, tenantData]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  }

  function updateJob(id: string, status: JobStatus) {
    setJobs((curr) => curr.map((j) => (j.id === id ? { ...j, status } : j)));
    notify(`Job ${id} → ${status}`);
  }

  function createJob(job: Job) {
    setJobs((curr) => [job, ...curr]);
  }

  function simulateCall() {
    const t = triage({ issueType: "burst_pipe", propertyType: "residential", customerType: "insurer_panel" });
    const simulated: Job = {
      id: `AUR-${Math.floor(2850 + Math.random() * 80)}`,
      title: "Burst pipe — active water ingress",
      issueType: "burst_pipe",
      suburb: "Morningside, Durban",
      address: "48 Florida Road, Morningside, Durban",
      technician: tenantData.technicians[0]?.name ?? "Unassigned",
      elapsed: "Just now",
      status: "Dispatched",
      priority: t.score,
      propertyType: "residential",
      customerType: "insurer_panel",
    };
    setJobs((curr) => [simulated, ...curr]);
    notify(`Simulated emergency · ${simulated.id} · Score ${t.score}`);
  }

  function cycleTheme() {
    setTheme((curr) => (curr === "system" ? "dark" : curr === "dark" ? "light" : "system"));
  }

  function signOut() {
    setAuthed(false);
    setSelectedJob(null);
    setToast("");
  }

  function handleLogin(params: { role: Role; tenant: string }) {
    setRole(params.role);
    setTenant(params.tenant);
    setAuthed(true);
    if (params.role === "founder") {
      setScreen("Founder View");
      notify("Founder access — God Mode active");
    } else {
      setScreen(ROLE_NAV[params.role][0]);
      notify(`Signed in as ${params.role}`);
    }
  }

  if (!authed) {
    return (
      <>
        <ThemeStyles />
        <LoginScreen onLogin={handleLogin} />
      </>
    );
  }

  const content = (() => {
    switch (screen) {
      case "Overview":
        if (role === "insurer") return <InsurerOverview jobs={jobs} tenant={tenant} kpis={tenantData.kpis} technicians={tenantData.technicians} onSelectJob={setSelectedJob} onNavigate={setScreen} />;
        if (role === "technician") return <TechnicianView jobs={jobs} onUpdate={updateJob} technician={tenantData.technicians[0]} />;
        if (role === "customer") return <CustomerIntake onCreated={createJob} />;
        return <Overview jobs={jobs} onSelectJob={setSelectedJob} onNavigate={setScreen} onSimulate={simulateCall} tenant={tenant} kpis={tenantData.kpis} technicians={tenantData.technicians} />;

      case "Customer Intake":
        if (role === "insurer") return <InsurerComplaintsView jobs={jobs} onSelectJob={setSelectedJob} />;
        return <CustomerIntake onCreated={createJob} />;

      case "Technician View": return <TechnicianView jobs={jobs} onUpdate={updateJob} technician={tenantData.technicians[0]} />;
      case "Jarvis": return <Jarvis notify={notify} role={role} tenant={tenant} portfolio={tenantData.portfolio} />;
      case "Super Admin": return <SuperAdminConsole jobs={jobs} tenant={tenant} onSimulate={simulateCall} scenario={tenantData.scenario} />;
      case "Founder View": return <FounderView />;
      case "Pricing": return <Pricing notify={notify} />;
      case "Settings": return <SettingsPage />;
    }
  })();

  return (
    <div className="min-h-screen bg-[var(--theme-bg)] text-slate-200">
      <ThemeStyles />

      {!mobileOpen && <Sidebar active={screen} onNavigate={setScreen} collapsed={collapsed} setCollapsed={setCollapsed} tenant={tenant} setTenant={setTenant} role={role} />}

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button aria-label="Close" className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative h-full w-[280px]">
            <Sidebar active={screen} onNavigate={(s) => { setScreen(s); setMobileOpen(false); }} collapsed={false} setCollapsed={() => {}} tenant={tenant} setTenant={setTenant} role={role} />
          </div>
        </div>
      )}

      <main className={cn("min-h-screen transition-[margin] duration-200", collapsed ? "lg:ml-[76px]" : "lg:ml-[252px]")}>
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] bg-[var(--theme-header)] px-4 py-2 text-[11px] text-slate-400 md:px-7">
          <span className="flex items-center gap-2"><LiveDot /> Aurora Command Network <span className="hidden text-slate-600 sm:inline">·</span> <span className="hidden sm:inline">24/7 dispatch coverage active</span></span>
          <span className="font-mono text-[10px] text-slate-500">Demo environment — seeded data</span>
        </div>

        <header className="sticky top-0 z-30 flex h-[62px] items-center justify-between border-b border-white/[0.06] bg-[var(--theme-header)] px-4 backdrop-blur-xl md:px-7">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.04] lg:hidden" aria-label="Open menu"><Menu size={18} /></button>
            <div className="text-xs text-slate-500 sm:hidden">{screen}</div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 text-[10px] text-slate-500 md:flex">
              <LiveDot /> All systems normal
              <span className="mx-1 text-slate-700">·</span>
              <span className="font-mono text-cyan-300"><Clock /></span>
            </span>
            <button onClick={cycleTheme} className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.04] hover:text-slate-200" title={`Theme: ${theme}`} aria-label="Cycle theme">
              {theme === "system" ? <Monitor size={15} /> : theme === "dark" ? <Moon size={15} /> : <Sun size={15} />}
            </button>
            <Notifications onNavigate={(screen) => setScreen(screen as Screen)} />
            <select
              value={role}
              onChange={(e) => {
                const newRole = e.target.value as Role;
                setRole(newRole);
                if (!ROLE_NAV[newRole].includes(screen)) setScreen(ROLE_NAV[newRole][0]);
              }}
              className="hidden rounded-lg border border-cyan-300/20 bg-[var(--theme-input)] px-2 py-1 text-[10px] font-medium text-cyan-100 outline-none sm:block"
              title="Switch role"
            >
              <option value="founder">Founder</option>
              <option value="insurer">Insurer Admin</option>
              <option value="technician">Technician</option>
              <option value="customer">Customer</option>
            </select>
            <button onClick={signOut} className="rounded-lg p-2 text-slate-400 hover:bg-white/[0.04] hover:text-slate-200" title="Sign out" aria-label="Sign out">
              <LogOut size={15} />
            </button>
            <div className="flex items-center gap-2 border-l border-white/[0.08] pl-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-[10px] font-semibold text-cyan-100">{currentUser.initials}</div>
              <div className="hidden sm:block">
                <div className="text-[11px] font-medium text-slate-200">{currentUser.name}</div>
                <div className="text-[9px] text-slate-500">{currentUser.title}</div>
              </div>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1550px] px-4 py-6 md:px-7 md:py-8">
          {content}
          <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-white/[0.05] py-5 text-[10px] text-slate-600 sm:flex-row">
            <span>© 2026 Aurora Technologies SA · Jonathan Kahutu</span>
            <span className="flex items-center gap-3"><span>South Africa network</span><span>·</span><span>Demo environment</span></span>
          </footer>
        </div>
      </main>

      {selectedJob && <JobDrawer job={selectedJob} onClose={() => setSelectedJob(null)} />}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl border border-emerald-300/20 bg-[#0f1c2b] px-4 py-3 text-xs text-emerald-200 shadow-xl">
          <CheckCircle2 size={15} /> {toast}
        </div>
      )}
    </div>
  );
}

function Sidebar({ active, onNavigate, collapsed, setCollapsed, tenant, setTenant, role }: {
  active: Screen; onNavigate: (s: Screen) => void; collapsed: boolean; setCollapsed: (c: boolean) => void; tenant: string; setTenant: (t: string) => void; role: Role;
}) {
  const visibleNav = NAV_ITEMS.filter((item) => ROLE_NAV[role].includes(item.label));
  return (
    <aside className={cn("fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-white/[0.06] bg-[var(--theme-sidebar)] transition-all duration-200 lg:flex", collapsed ? "w-[76px]" : "w-[252px]")}>
      <div className={cn("flex h-[72px] items-center border-b border-white/[0.06]", collapsed ? "justify-center" : "gap-3 px-5")}>
        <img src="/aurora-technologies-logo.jpeg" alt="Aurora Technologies" className="h-10 w-10 rounded-xl object-cover" />
        {!collapsed && <div><div className="text-[12px] font-bold tracking-[.18em] text-slate-100">AURORA</div><div className="text-[9px] tracking-[.17em] text-slate-500">TECHNOLOGIES</div></div>}
      </div>

      {!collapsed && (
        <div className="px-3 pt-4">
          <label className="mb-1.5 block px-2 font-mono text-[9px] tracking-[.16em] text-slate-600">ACTIVE WORKSPACE</label>
          <div className="relative">
            <select value={tenant} onChange={(e) => setTenant(e.target.value)} className="w-full appearance-none rounded-xl border border-white/[0.07] bg-[var(--theme-input)] py-2.5 pl-3 pr-8 text-xs font-medium text-slate-200 outline-none focus:border-cyan-300/30">
              {TENANTS.map((t) => <option key={t.name}>{t.name}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-3 text-slate-500" size={14} />
          </div>
          <div className="mt-2 flex items-center justify-between px-1 text-[10px]"><span className="text-slate-500">Command plan</span><span className="text-emerald-300">Active</span></div>
        </div>
      )}

      <nav className="mt-5 flex-1 overflow-y-auto px-3">
        {visibleNav.map((item, i) => (
          <div key={item.label}>
            {item.group && !collapsed && <div className={cn("mb-2 px-2 font-mono text-[9px] tracking-[.16em] text-slate-600", i > 0 && "mt-6")}>{item.group}</div>}
            <button onClick={() => onNavigate(item.label)} className={cn("mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[12px] transition-colors", active === item.label ? "border border-cyan-300/15 bg-cyan-300/[0.07] text-cyan-100" : "text-slate-400 hover:bg-white/[0.035] hover:text-slate-200", collapsed && "justify-center px-0")}>
              <item.icon size={16} className={active === item.label ? "text-cyan-300" : ""} />
              {!collapsed && <span>{NAV_LABEL_OVERRIDE[role][item.label] ?? item.label}</span>}
              {!collapsed && item.label === "Jarvis" && <span className="ml-auto rounded-md bg-violet-400/10 px-1.5 py-0.5 text-[9px] text-violet-300">AI</span>}
            </button>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/[0.06] p-3">
        {!collapsed && <div className="mb-3 rounded-xl border border-cyan-300/10 bg-cyan-300/[0.035] p-3"><div className="flex items-center gap-2 text-xs font-medium text-slate-200"><Shield size={14} className="text-cyan-300" /> Network protected</div><div className="mt-1.5 text-[10px] text-slate-500">Dispatch rules up to date.</div></div>}
        <button onClick={() => setCollapsed(!collapsed)} className="flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs text-slate-500 hover:bg-white/[0.04] hover:text-slate-300">{collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /> Collapse</>}</button>
      </div>
    </aside>
  );
}

function Overview({ jobs, onSelectJob, onNavigate, onSimulate, tenant, kpis, technicians }: { jobs: Job[]; onSelectJob: (j: Job) => void; onNavigate: (s: Screen) => void; onSimulate: () => void; tenant: string; kpis: TenantKpis; technicians: Technician[] }) {
  const [query, setQuery] = useState("");
  const activeCount = jobs.filter((j) => j.status !== "Resolved").length;
  const filteredJobs = query.trim()
    ? jobs.filter((j) => {
        const q = query.toLowerCase();
        return (j.title.toLowerCase().includes(q) || j.suburb.toLowerCase().includes(q) || j.address.toLowerCase().includes(q) || j.technician.toLowerCase().includes(q) || j.id.toLowerCase().includes(q));
      })
    : jobs;

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="LIVE DESK · 24/7 RESPONSE NETWORK"
        title={`Welcome back, ${tenant}`}
        description="Your after-hours network is operational. Here's what's happening across the desk."
        actions={
          <>
            <button onClick={() => onNavigate("Customer Intake")} className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.04] px-4 py-2.5 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.08]"><LifeBuoy size={15} /> Public intake</button>
            <button onClick={onSimulate} className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.04] px-4 py-2.5 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.08]"><Radio size={15} /> Simulate call</button>
            <button onClick={() => onNavigate("Customer Intake")} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:brightness-105"><Plus size={15} /> Log a job</button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Incoming jobs" value={String(activeCount).padStart(2, "0")} change="+2 captured this hour" icon={BriefcaseBusiness} />
        <StatCard label="Technicians on duty" value={kpis.onDuty} change="1 technician on job" icon={Headphones} accent="green" />
        <StatCard label="Avg. response time" value={kpis.avgResponse} change="↓ 4 min vs 22m target" icon={Clock3} accent="purple" />
        <StatCard label="SLA compliance" value={kpis.sla} change={kpis.slaChange} icon={Shield} accent="green" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(290px,.8fr)]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">Live job feed <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[.16em] text-emerald-300"><LiveDot /> LIVE</span></div>
              <div className="mt-1 text-[11px] text-slate-500">Prioritised dispatch activity across your network</div>
            </div>
          </div>

          <div className="border-b border-white/[0.06] p-4">
            <div className="relative">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, address, technician or job ID…" className="w-full rounded-lg border border-white/[0.08] bg-[var(--theme-input)] py-2 pl-9 pr-3 text-xs text-slate-200 outline-none focus:border-cyan-300/40" />
            </div>
          </div>

          <div className="divide-y divide-white/[0.045]">
            {filteredJobs.map((job) => (
              <button key={job.id} onClick={() => onSelectJob(job)} className="grid w-full grid-cols-[65px_1fr_auto] items-center gap-3 px-4 py-4 text-left hover:bg-white/[0.025] md:grid-cols-[72px_minmax(160px,1.5fr)_minmax(110px,1fr)_minmax(110px,1fr)_84px_100px] md:px-5">
                <PriorityBadge score={job.priority} />
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-slate-200">{job.title}</div>
                  <div className="mt-1 truncate text-[10px] text-slate-500 md:hidden">{job.suburb} · {job.elapsed}</div>
                  <div className="mt-1 font-mono text-[9px] text-slate-600">{job.id}</div>
                </div>
                <span className="hidden truncate text-[11px] text-slate-400 md:block">{job.suburb}</span>
                <span className="hidden truncate text-[11px] text-slate-400 md:block">{job.technician}</span>
                <span className="hidden font-mono text-[10px] text-slate-500 md:block">{job.elapsed}</span>
                <span className="justify-self-end md:justify-self-start"><StatusBadge status={job.status} /></span>
              </button>
            ))}
            {filteredJobs.length === 0 && <div className="p-8 text-center text-sm text-slate-500">No jobs match &ldquo;{query}&rdquo;.</div>}
          </div>

          <button onClick={() => onNavigate("Technician View")} className="flex w-full items-center justify-center gap-2 border-t border-white/[0.06] py-3 text-xs text-cyan-300 hover:bg-white/[0.02]">
            View all dispatch activity <ArrowRight size={13} />
          </button>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-100">On duty right now</div>
              <div className="mt-1 text-xs text-slate-500">{kpis.onDuty} technicians available</div>
            </div>
            <span className="rounded-lg bg-emerald-400/10 p-2 text-emerald-300"><Activity size={16} /></span>
          </div>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-300/15 bg-emerald-300/[0.06] px-2.5 py-1.5 text-[10px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Network health: strong</div>
          <div className="mt-5 space-y-1">
            {technicians.map((tech) => (
              <div key={tech.name} className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-white/[0.025]">
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-slate-800 text-[10px] font-semibold text-slate-300">{tech.initials}</div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-slate-200">{tech.name}</div>
                  <div className="mt-0.5 truncate text-[10px] text-slate-500">{tech.trade} · {tech.area}</div>
                </div>
                <span className={cn("h-2 w-2 rounded-full", tech.status === "On duty" ? "bg-emerald-400" : tech.status === "On job" ? "bg-amber-300" : "bg-slate-600")} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { title: "Customer intake", sub: "Preview the policyholder experience", icon: LifeBuoy, s: "Customer Intake" as Screen },
          { title: "Technician view", sub: "Mobile dispatch workspace", icon: BriefcaseBusiness, s: "Technician View" as Screen },
          { title: "Jarvis command", sub: "AI-assisted network operations", icon: Sparkles, s: "Jarvis" as Screen },
        ].map((item) => (
          <button key={item.title} onClick={() => onNavigate(item.s)} className="group flex items-center gap-4 rounded-2xl border border-cyan-300/15 bg-[var(--theme-card)] p-4 text-left hover:border-cyan-300/30">
            <span className="rounded-xl bg-cyan-300/[0.08] p-3 text-cyan-300"><item.icon size={17} /></span>
            <span className="flex-1">
              <span className="block text-xs font-semibold text-slate-200">{item.title}</span>
              <span className="mt-1 block text-[10px] text-slate-500">{item.sub}</span>
            </span>
            <ArrowRight size={14} className="text-slate-600 transition group-hover:translate-x-1 group-hover:text-cyan-300" />
          </button>
        ))}
      </div>
    </div>
  );
}

function CustomerIntake({ onCreated }: { onCreated: (j: Job) => void }) {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [issueType, setIssueType] = useState<IssueType>("geyser_burst");
  const [propertyType, setPropertyType] = useState<PropertyType>("residential");
  const [customerType, setCustomerType] = useState<CustomerType>("insurer_panel");
  const [notes, setNotes] = useState("");
  const [reference, setReference] = useState("");
  const [result, setResult] = useState<ReturnType<typeof triage> | null>(null);

  const labels: Record<IssueType, string> = { geyser_burst: "Geyser burst", db_board_fault: "DB board fault", burst_pipe: "Burst pipe", geyser_not_heating: "Geyser not heating", electrical_partial: "Electrical fault", routine: "Routine quote" };

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const r = triage({ issueType, propertyType, customerType });
    const id = `AUR-${Math.floor(2850 + Math.random() * 90)}`;
    setReference(id);
    setResult(r);
    setSubmitted(true);
    onCreated({ id, title: `${labels[issueType]}${notes ? ` — ${notes.slice(0, 28)}` : ""}`, issueType, suburb: address.split(",").slice(-2).join(",").trim() || "Cape Town", address, technician: "Unassigned", elapsed: "Just now", status: "Dispatched", priority: r.score, propertyType, customerType });
  }

  if (submitted && result) {
    const routeTitle = result.routing === "CASCADE_IMMEDIATE" ? "Cascade Immediate" : result.routing === "ALERT_STANDARD" ? "Alert Standard" : "Morning Callback";
    return (
      <div className="mx-auto max-w-3xl">
        <button onClick={() => setSubmitted(false)} className="mb-5 inline-flex items-center gap-2 text-xs text-slate-400 hover:text-cyan-200"><ArrowLeft size={14} /> Back to intake</button>
        <Card className="overflow-hidden">
          <div className="border-b border-emerald-300/10 bg-emerald-300/[0.035] px-6 py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/20 bg-emerald-300/10 text-emerald-300"><CheckCircle2 size={24} /></div>
            <div className="mt-4 text-2xl font-semibold text-slate-50">Help is on the way.</div>
            <p className="mt-2 text-sm text-slate-400">Your request is in the dispatch queue. We'll contact you shortly.</p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-black/20 px-4 py-2 font-mono text-xs text-slate-300">Reference <span className="text-cyan-200">{reference}</span></div>
          </div>
          <div className="px-5 pt-5 md:px-6 md:pt-6"><AuroraBot customerName={name} reference={reference} /></div>
          <div className="grid gap-5 p-5 md:grid-cols-2 md:p-6">
            <div className="space-y-4">
              <div className="rounded-xl border border-white/[0.07] bg-black/10 p-4">
                <div className="text-[10px] uppercase tracking-[.15em] text-slate-500">Routing decision</div>
                <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-cyan-200"><Radio size={15} /> {routeTitle}</div>
                <p className="mt-2 text-xs leading-5 text-slate-400">{result.routing === "CASCADE_IMMEDIATE" ? "Primary and backup technicians are being alerted simultaneously." : result.routing === "ALERT_STANDARD" ? "The primary technician has been alerted. Backup escalation starts in 3 minutes if unaccepted." : "This request has been queued for a morning callback."}</p>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-black/10 p-4">
                <div className="text-[10px] uppercase tracking-[.15em] text-slate-500">Request summary</div>
                <div className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Policyholder</span><span className="text-slate-200">{name}</span></div>
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Contact</span><span className="text-slate-200">{phone}</span></div>
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Issue</span><span className="text-right text-slate-200">{labels[issueType]}</span></div>
                  <div className="flex justify-between gap-3"><span className="text-slate-500">Address</span><span className="text-right text-slate-200">{address}</span></div>
                  <div className="mt-4"><JobMap address={address} height={180} /></div>
                </div>
              </div>
            </div>
            <Breakdown result={result} />
          </div>
          <div className="flex justify-center border-t border-white/[0.06] p-4">
            <button onClick={() => setSubmitted(false)} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950">Submit another request <ArrowRight size={14} /></button>
          </div>
        </Card>
      </div>
    );
  }

  const fieldClass = "mt-1.5 w-full rounded-xl border border-white/[0.08] bg-[var(--theme-input)] px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-600 focus:border-cyan-300/40";

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeading eyebrow="POLICYHOLDER SUPPORT · SECURE INTAKE" title="Customer intake" description="A clear, quick route from first report to the right response." />
      <Card className="mt-6 overflow-hidden">
        <div className="border-b border-white/[0.06] bg-gradient-to-r from-cyan-300/[0.055] to-transparent px-6 py-6 md:px-8">
          <div className="flex items-center gap-2 font-mono text-[10px] tracking-[.16em] text-cyan-300"><Shield size={13} /> CAPE TOWN NIGHTWORKS</div>
          <h2 className="mt-3 text-2xl font-semibold text-slate-50">Something's gone wrong. Let's fix it.</h2>
          <p className="mt-2 text-sm text-slate-400">Tell us what's happening. A technician will reach out within 60 seconds.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5 p-6 md:p-8">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-xs font-medium text-slate-300">Full name<input className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Nomsa Khumalo" required /></label>
            <label className="text-xs font-medium text-slate-300">Phone number<input className={fieldClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+27 82 555 0184" type="tel" required /></label>
          </div>
          <label className="block text-xs font-medium text-slate-300">Property address<input className={fieldClass} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street address, suburb, city" required /></label>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-xs font-medium text-slate-300">Emergency type
              <select className={fieldClass} value={issueType} onChange={(e) => setIssueType(e.target.value as IssueType)}>
                <option value="geyser_burst">Geyser burst</option>
                <option value="db_board_fault">DB board fault</option>
                <option value="burst_pipe">Burst pipe</option>
                <option value="geyser_not_heating">Geyser not heating</option>
                <option value="electrical_partial">Electrical fault</option>
                <option value="routine">Routine quote</option>
              </select>
            </label>
            <label className="text-xs font-medium text-slate-300">Property type
              <select className={fieldClass} value={propertyType} onChange={(e) => setPropertyType(e.target.value as PropertyType)}>
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="body_corporate">Body Corporate</option>
              </select>
            </label>
          </div>
          <label className="block text-xs font-medium text-slate-300">Customer channel
            <select className={fieldClass} value={customerType} onChange={(e) => setCustomerType(e.target.value as CustomerType)}>
              <option value="insurer_panel">Insurer panel</option>
              <option value="returning">Returning customer</option>
              <option value="new">New customer</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-slate-300">Additional details <span className="font-normal text-slate-600">· optional</span>
            <textarea className={cn(fieldClass, "min-h-[94px] resize-y")} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Tell us what happened and whether there is active water or electrical risk." />
          </label>
          <div className="flex flex-col justify-between gap-4 border-t border-white/[0.06] pt-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-[10px] text-slate-500"><Shield size={13} className="text-emerald-300" /> Your information is shared only with your authorised assistance network.</div>
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950">Get Help Now <ArrowRight size={15} /></button>
          </div>
        </form>
      </Card>
    </div>
  );
}

function TechnicianView({ jobs, onUpdate, technician }: { jobs: Job[]; onUpdate: (id: string, status: JobStatus) => void; technician: Technician }) {
  const [tab, setTab] = useState("Jobs");
  const assigned = jobs.filter((j) => j.technician === technician.name || j.technician === "Unassigned");
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeading eyebrow="FIELD OPERATIONS · MOBILE WORKSPACE" title="Technician view" description="A focused dispatch queue for the technician on the move." />
      <Card className="mt-5 overflow-hidden">
        <div className="flex items-center gap-4 border-b border-white/[0.06] p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-300/15 bg-cyan-300/[0.07] font-bold text-cyan-200">{technician.initials}</div>
          <div className="flex-1">
            <div className="text-base font-semibold text-slate-100">{technician.name} <span className="text-xs font-normal text-slate-500">· {technician.trade}</span></div>
            <div className="mt-1 flex items-center gap-2 text-[11px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> On duty <span className="text-slate-600">·</span> {technician.area} response zone</div>
          </div>
          <button className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.04] px-4 py-2.5 text-sm font-semibold text-cyan-100"><Phone size={14} /> Dispatch desk</button>
        </div>
        <div className="grid grid-cols-3 border-b border-white/[0.06]">
          {["Jobs", "Availability", "Earnings"].map((item) => (
            <button key={item} onClick={() => setTab(item)} className={cn("border-b-2 py-3 text-xs transition", tab === item ? "border-cyan-300 text-cyan-200" : "border-transparent text-slate-500 hover:text-slate-300")}>{item}</button>
          ))}
        </div>
        {tab === "Jobs" && (
          <div className="space-y-3 p-4 md:p-5">
            {assigned.length === 0 && <div className="p-8 text-center text-sm text-slate-500">No jobs assigned right now. You're ready for the next dispatch.</div>}
            {assigned.map((job) => (
              <div key={job.id} className="rounded-2xl border border-white/[0.07] bg-[var(--theme-card)] p-4 md:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-2"><PriorityBadge score={job.priority} /><span className="font-mono text-[10px] text-slate-600">{job.id}</span></div>
                  <StatusBadge status={job.status} />
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
                  <div>
                    <h3 className="text-base font-semibold text-slate-100">{job.title}</h3>
                    <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.address)}`} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-2 text-xs text-cyan-300 underline-offset-4 hover:text-cyan-200 hover:underline"><MapPin size={13} /> {job.address}</a>
                    <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px] text-slate-500">
                      <span className="flex items-center gap-1.5"><Clock3 size={13} /> SLA response window</span>
                      <span className="font-mono text-amber-200">{job.priority >= 75 ? "00:18:42" : "00:42:15"} remaining</span>
                    </div>
                  </div>
                  <div className="flex items-end gap-2 md:flex-col md:items-stretch md:justify-end">
                    {job.status !== "Resolved" && (
                      <>
                        <button onClick={() => onUpdate(job.id, job.status === "Dispatched" ? "Accepted" : "En route")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950"><Check size={14} /> {job.status === "Dispatched" ? "Accept job" : "En route"}</button>
                        <button onClick={() => onUpdate(job.id, "Resolved")} className="inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.04] px-4 py-2.5 text-sm font-semibold text-cyan-100"><CheckCircle2 size={14} /> Mark resolved</button>
                      </>
                    )}
                  </div>
                </div>
                <div className="mt-4"><PhotoAnalysis issueType={job.issueType} /></div>
              </div>
            ))}
          </div>
        )}
        {tab === "Availability" && (
          <div className="p-5 md:p-7">
            <div className="flex items-center justify-between rounded-xl border border-emerald-300/15 bg-emerald-300/[0.04] p-4">
              <div><div className="text-sm font-semibold text-slate-200">Available for dispatch</div><div className="mt-1 text-xs text-slate-500">Visible to the {technician.area} desk.</div></div>
              <span className="rounded-full border border-emerald-300/20 px-3 py-1.5 text-xs text-emerald-300">On duty</span>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-white/[0.07] p-4"><div className="text-[10px] text-slate-500">SERVICE AREA</div><div className="mt-2 text-sm text-slate-200">{technician.area}</div></div>
              <div className="rounded-xl border border-white/[0.07] p-4"><div className="text-[10px] text-slate-500">NEXT SHIFT</div><div className="mt-2 text-sm text-slate-200">Today · 18:00 – 06:00</div></div>
            </div>
          </div>
        )}
        {tab === "Earnings" && (
          <div className="grid gap-3 p-5 sm:grid-cols-3">
            <StatCard label="This week" value="R4,860" change="6 completed callouts" icon={CreditCard} />
            <StatCard label="Awaiting approval" value="R1,240" icon={Clock3} accent="amber" />
            <StatCard label="Completed jobs" value="17" change="98.1% SLA met" icon={Shield} accent="green" />
          </div>
        )}
      </Card>
    </div>
  );
}

function Jarvis({ notify, role, tenant, portfolio }: { notify: (msg: string) => void; role: Role; tenant: string; portfolio: TenantPortfolio }) {
  const prompts = [
    "Show me the priority breakdown for tonight's queue",
    "Which technician has the highest SLA compliance this week?",
    "Draft a WhatsApp to Nomsa about job AUR-2841",
    "Compare response times across all six workspaces",
    "Predict which jobs will miss SLA in the next hour",
    "What's the average revenue recovered per captured emergency?",
    "Explain how the priority score is calculated",
    "Who's on duty right now in the Cape Town region?",
  ];
  return (
    <div className="space-y-5">
      <PageHeading
        eyebrow="AURORA NETWORK · COMMAND CENTER"
        title="Jarvis"
        description="Live intelligence and agent orchestration across your emergency network."
        actions={<span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[.16em] text-emerald-300"><LiveDot /> LIVE NETWORK</span>}
      />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Monthly recurring revenue" value={`R${portfolio.mrr.toLocaleString("en-ZA")}`} change={`${portfolio.growth >= 0 ? "+" : ""}${portfolio.growth}% MoM`} icon={BarChart3} />
        <StatCard label="Jobs processed" value={String(portfolio.totalJobs)} change={`${tenant} · today`} icon={BriefcaseBusiness} accent="green" />
        <StatCard label="Avg. resolution" value={portfolio.avgResolution} change="Within SLA target" icon={Clock3} accent="purple" />
        <StatCard label="AI response latency" value="38ms" change="Within operational target" icon={Zap} accent="amber" />
      </div>
      <Card className="p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-200"><Sparkles size={14} className="text-cyan-300" /> Try asking Jarvis</div>
        <div className="grid gap-2 sm:grid-cols-2">
          {prompts.map((prompt) => (
            <button key={prompt} onClick={() => notify(`Suggestion queued: ${prompt}`)} className="rounded-xl border border-cyan-300/15 bg-cyan-300/[0.03] px-3 py-2.5 text-left text-xs text-slate-300 hover:border-cyan-300/30 hover:bg-cyan-300/[0.06]">
              {prompt}
            </button>
          ))}
        </div>
      </Card>
      <JarvisCore role={role} />
    </div>
  );
}

function FounderView() {
  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="AURORA TECHNOLOGIES · FOUNDER OFFICE"
        title="Founder view — God Mode"
        description="You can see every client, their clients, live metrics and new business applications."
        actions={<span className="inline-flex items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-[11px] text-slate-300"><FileText size={14} /> Jonathan Kahutu · Founder</span>}
      />
      <PortfolioChart />
      <FounderGodView />
    </div>
  );
}

function Pricing({ notify }: { notify: (msg: string) => void }) {
  const tiers = [
    { name: "Aurora Blueprint SA", type: "SELF-MANAGED", price: "R2,500", cadence: "once-off", description: "A clear operating blueprint for teams ready to build in-house.", features: ["Templates and automation blueprint", "Video build guide", "14 days of implementation support"], button: "Start with Blueprint", popular: false },
    { name: "Aurora Sentinel SA", type: "DONE FOR YOU · CORE OFFER", price: "R12,000", cadence: "setup + R2,800/month", description: "A live after-hours capture system, built and operated with your team.", features: ["Full build live in 5 business days", "24/7 emergency capture", "SMS + WhatsApp alerts", "Monthly Revenue Recovery Ledger", "30-day pilot — walk away if we don't hit 3 emergencies"], button: "Choose Sentinel", popular: true },
    { name: "Aurora Command SA", type: "MULTI-BRANCH · ENTERPRISE", price: "R25,000", cadence: "base + R2,800/branch/month", description: "Multi-branch visibility, dispatch control and SLA assurance at scale.", features: ["Everything in Sentinel", "Every branch in one command view", "Dedicated account manager", "SLA dashboard", "White-label option"], button: "Talk to Aurora", popular: false },
  ];
  return (
    <div className="space-y-6">
      <PageHeading eyebrow="PLANS BUILT FOR RESPONSE NETWORKS" title="Pricing that scales with your network" description="Start with a single service desk. Add branches, coverage and operational visibility as you grow." />
      <div className="grid items-stretch gap-4 xl:grid-cols-3">
        {tiers.map((tier) => (
          <Card key={tier.name} className={cn("relative flex flex-col p-5 md:p-6", tier.popular && "border-cyan-300/40 shadow-[0_0_36px_rgba(0,229,255,.07)]")}>
            {tier.popular && <div className="absolute -top-0 left-1/2 -translate-x-1/2 rounded-b-lg bg-gradient-to-r from-cyan-400 to-blue-400 px-3 py-1 font-mono text-[9px] font-bold tracking-[.1em] text-slate-950">MOST POPULAR</div>}
            <div className={cn("font-mono text-[9px] tracking-[.16em]", tier.popular ? "mt-5 text-cyan-200" : "text-slate-500")}>{tier.type}</div>
            <h2 className="mt-3 text-lg font-semibold text-slate-100">{tier.name}</h2>
            <p className="mt-2 min-h-[40px] text-xs leading-5 text-slate-400">{tier.description}</p>
            <div className="mt-6 text-[30px] font-semibold tracking-tight text-slate-50">{tier.price}</div>
            <div className="mt-1 text-[10px] text-slate-500">{tier.cadence}</div>
            <div className="my-5 h-px bg-white/[0.07]" />
            <div className="mb-3 text-[10px] font-semibold uppercase tracking-[.12em] text-slate-500">Included</div>
            <ul className="flex-1 space-y-3">
              {tier.features.map((f) => (<li key={f} className="flex gap-2.5 text-xs leading-5 text-slate-300"><Check size={14} className="mt-0.5 shrink-0 text-cyan-300" />{f}</li>))}
            </ul>
            <button onClick={() => notify(`Selected: ${tier.name} — we'll be in touch · auroratechhq@gmail.com`)} className={cn("mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold", tier.popular ? "bg-gradient-to-r from-cyan-300 to-cyan-400 text-slate-950" : "border border-cyan-300/20 bg-cyan-300/[0.04] text-cyan-100")}>{tier.button} <ArrowRight size={14} /></button>
          </Card>
        ))}
      </div>
      <div className="relative overflow-hidden rounded-2xl border border-cyan-300/20 bg-gradient-to-r from-cyan-300/[0.08] via-blue-400/[0.05] to-violet-400/[0.08] p-5 text-center md:p-6">
        <div className="relative mx-auto flex max-w-3xl items-center justify-center gap-3">
          <Shield size={18} className="shrink-0 text-cyan-200" />
          <p className="text-sm leading-6 text-slate-200">
            <span className="font-semibold text-cyan-100">Free 30-day pilot.</span> No setup fee until we&apos;ve captured 3 qualified after-hours emergencies through Aurora — and you agree to route your after-hours enquiries to us during the window. If we haven&apos;t captured 3 by day 30 and you&apos;ve sent us at least 10 real enquiries, you can walk away and pay nothing. Pilot activation fee: R2,500, fully credited against setup if you continue.
          </p>
        </div>
      </div>
    </div>
  );
}

function SettingsPage() {
  const [tab, setTab] = useState("Profile");
  return (
    <div className="space-y-6">
      <PageHeading eyebrow="WORKSPACE CONFIGURATION" title="Settings" description="Manage your Aurora workspace preferences and service connections." />
      <Card className="overflow-hidden">
        <div className="flex gap-1 overflow-x-auto border-b border-white/[0.06] px-4 pt-3">
          {["Profile", "Notifications", "Billing", "Team", "Integrations"].map((item) => (
            <button key={item} onClick={() => setTab(item)} className={cn("whitespace-nowrap border-b-2 px-3 py-3 text-xs", tab === item ? "border-cyan-300 text-cyan-200" : "border-transparent text-slate-500 hover:text-slate-300")}>{item}</button>
          ))}
        </div>
        <div className="max-w-2xl p-5 md:p-7">
          <div className="text-base font-semibold text-slate-100">{tab} settings</div>
          <p className="mt-1 text-xs text-slate-500">Configure how Cape Town Nightworks uses Aurora Command.</p>
          {tab === "Profile" && (
            <div className="mt-6 space-y-4">
              <label className="block text-xs text-slate-400">Workspace name<input className="mt-2 w-full rounded-xl border border-white/[0.08] bg-[var(--theme-input)] px-3 py-3 text-sm text-slate-200 outline-none" defaultValue="Cape Town Nightworks" /></label>
              <label className="block text-xs text-slate-400">Primary service region<input className="mt-2 w-full rounded-xl border border-white/[0.08] bg-[var(--theme-input)] px-3 py-3 text-sm text-slate-200 outline-none" defaultValue="Cape Town · City Bowl · Atlantic Seaboard" /></label>
            </div>
          )}
          {tab === "Billing" && (
            <div className="mt-6 rounded-xl border border-white/[0.07] p-4">
              <div className="flex items-center justify-between"><div><div className="text-xs font-semibold text-slate-200">Aurora Command plan</div><div className="mt-1 text-[10px] text-slate-500">Next billing date · 01 January 2027</div></div><span className="rounded-full border border-emerald-300/20 px-2.5 py-1 text-[10px] text-emerald-300">Active</span></div>
              <div className="mt-4 text-2xl text-slate-100">R5,996<span className="text-xs text-slate-500"> / month</span></div>
            </div>
          )}
          {tab === "Team" && <TeamSettings />}
          {tab === "Notifications" && (
            <div className="mt-6 space-y-3">
              {[["Critical job alerts", "Immediate SMS and WhatsApp to primary and backup"], ["SLA breach warnings", "Notify the desk when an active job is at risk"], ["Daily network summary", "Receive the prior day's capture report"]].map(([t, d], i) => (
                <div key={t} className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.07] p-4"><div><div className="text-xs text-slate-200">{t}</div><div className="mt-1 text-[10px] text-slate-500">{d}</div></div><input type="checkbox" defaultChecked={i !== 2} className="h-4 w-4 accent-cyan-400" /></div>
              ))}
            </div>
          )}
          {tab === "Integrations" && (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[["WhatsApp Business", "Connected · +27 21 555 0184"], ["SMS gateway", "Connected · delivery verified"], ["Policy administration", "Insurer panel · synced"], ["Web intake", "Public link · active"]].map(([name, detail]) => (
                <div key={name} className="rounded-xl border border-white/[0.07] p-4"><div className="flex items-center justify-between"><div className="text-xs font-medium text-slate-200">{name}</div><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /></div><div className="mt-2 text-[10px] text-slate-500">{detail}</div></div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

function JobDrawer({ job, onClose }: { job: Job; onClose: () => void }) {
  const result = useMemo(() => triage({ issueType: job.issueType, propertyType: job.propertyType, customerType: job.customerType }), [job]);
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <aside className="h-full w-full max-w-[480px] overflow-y-auto border-l border-white/[0.08] bg-[var(--theme-drawer)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.06] p-5">
          <div><div className="font-mono text-[10px] text-slate-600">{job.id}</div><div className="mt-1 text-base font-semibold text-slate-100">Job details</div></div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-white/[0.05] hover:text-white" aria-label="Close"><X size={18} /></button>
        </div>
        <div className="space-y-5 p-5">
          <div>
            <div className="flex items-center gap-2"><PriorityBadge score={job.priority} /><StatusBadge status={job.status} /></div>
            <h2 className="mt-4 text-xl font-semibold text-slate-100">{job.title}</h2>
            <div className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-400"><MapPin size={14} className="mt-0.5 shrink-0 text-cyan-300" />{job.address}</div>
            <div className="mt-4"><JobMap address={job.address} height={200} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/[0.07] p-3"><div className="text-[9px] uppercase tracking-wider text-slate-600">Assigned</div><div className="mt-2 text-xs text-slate-200">{job.technician}</div></div>
            <div className="rounded-xl border border-white/[0.07] p-3"><div className="text-[9px] uppercase tracking-wider text-slate-600">Reported</div><div className="mt-2 text-xs text-slate-200">{job.elapsed}</div></div>
          </div>
          <Breakdown result={result} />
          <div className="rounded-xl border border-cyan-300/10 bg-cyan-300/[0.035] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-200"><Radio size={14} /> Routing decision</div>
            <div className="mt-2 font-mono text-[11px] text-slate-200">{result.routing}</div>
          </div>
        </div>
      </aside>
    </div>
  );
}

function InsurerOverview({ jobs, tenant, kpis, technicians, onSelectJob, onNavigate }: {
  jobs: Job[]; tenant: string; kpis: TenantKpis; technicians: Technician[];
  onSelectJob: (j: Job) => void; onNavigate: (s: Screen) => void;
}) {
  const activeJobs = jobs.filter((j) => j.status !== "Resolved");
  const slaNum = parseFloat(kpis.sla);
  const healthLevel: "strong" | "stable" | "at-risk" = slaNum >= 95 ? "strong" : slaNum >= 90 ? "stable" : "at-risk";
  const healthLabel = healthLevel === "strong" ? "Panel health: strong" : healthLevel === "stable" ? "Panel health: stable" : "Panel health: at risk";
  const healthMessage = healthLevel === "strong" ? "All contractors meeting SLA targets." : healthLevel === "stable" ? "Two contractors being monitored." : "Immediate attention required on SLA compliance.";
  const healthColor = healthLevel === "strong" ? "text-emerald-300" : healthLevel === "stable" ? "text-cyan-300" : "text-amber-200";
  const healthBorder = healthLevel === "strong" ? "border-emerald-300/20 bg-emerald-300/[0.05]" : healthLevel === "stable" ? "border-cyan-300/20 bg-cyan-300/[0.05]" : "border-amber-300/20 bg-amber-300/[0.05]";

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="LIVE OPERATIONS · INSURER DESK"
        title={`${tenant} control panel`}
        description="Real-time panel health, complaint queue, and contractor performance."
        actions={
          <>
            <button onClick={() => onNavigate("Customer Intake")} className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.04] px-4 py-2.5 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.08]"><MessageSquare size={15} /> Complaints queue</button>
            <button onClick={() => onNavigate("Super Admin")} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950"><Activity size={15} /> System health</button>
          </>
        }
      />

      <div className={`rounded-2xl border p-5 ${healthBorder}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className={`rounded-xl p-3 ${healthLevel === "strong" ? "bg-emerald-300/10 text-emerald-300" : healthLevel === "stable" ? "bg-cyan-300/10 text-cyan-300" : "bg-amber-300/10 text-amber-200"}`}>
              {healthLevel === "strong" ? <CheckCircle2 size={20} /> : healthLevel === "stable" ? <Activity size={20} /> : <ShieldAlert size={20} />}
            </span>
            <div>
              <div className="text-sm font-semibold text-slate-100">{healthLabel}</div>
              <div className="mt-1 text-xs text-slate-400">{healthMessage}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">SLA compliance</div>
            <div className={`text-3xl font-bold ${healthColor}`}>{kpis.sla}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Active complaints" value={String(activeJobs.length).padStart(2, "0")} change="+2 this hour" icon={BriefcaseBusiness} />
        <StatCard label="Technicians on duty" value={kpis.onDuty} change="1 on job" icon={Headphones} accent="green" />
        <StatCard label="Avg. response time" value={kpis.avgResponse} change="vs 22m target" icon={Clock3} accent="purple" />
        <StatCard label="Panel SLA" value={kpis.sla} change={kpis.slaChange} icon={Shield} accent="green" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(290px,.8fr)]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">Live complaints <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[.16em] text-emerald-300"><LiveDot /> LIVE</span></div>
              <div className="mt-1 text-[11px] text-slate-500">Emergency submissions from your policyholders</div>
            </div>
          </div>
          <div className="divide-y divide-white/[0.045]">
            {jobs.slice(0, 5).map((job) => (
              <button key={job.id} onClick={() => onSelectJob(job)} className="grid w-full grid-cols-[65px_1fr_auto] items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.025] md:px-5">
                <PriorityBadge score={job.priority} />
                <div className="min-w-0">
                  <div className="truncate text-xs font-medium text-slate-200">{job.title}</div>
                  <div className="mt-1 truncate text-[10px] text-slate-500">{job.suburb} · {job.elapsed}</div>
                </div>
                <StatusBadge status={job.status} />
              </button>
            ))}
          </div>
          <button onClick={() => onNavigate("Customer Intake")} className="flex w-full items-center justify-center gap-2 border-t border-white/[0.06] py-3 text-xs text-cyan-300 hover:bg-white/[0.02]">
            View all complaints <ArrowRight size={13} />
          </button>
        </Card>

        <Card className="p-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm font-semibold text-slate-100">Contractor performance</div>
              <div className="mt-1 text-xs text-slate-500">Top of your panel</div>
            </div>
            <span className="rounded-lg bg-emerald-400/10 p-2 text-emerald-300"><Activity size={16} /></span>
          </div>
          <div className="mt-4 space-y-2">
            {technicians.map((tech) => (
              <div key={tech.name} className="flex items-center gap-3 rounded-xl bg-white/[0.02] px-3 py-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-slate-800 text-[10px] font-semibold text-slate-300">{tech.initials}</div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-slate-200">{tech.name}</div>
                  <div className="mt-0.5 truncate text-[10px] text-slate-500">{tech.trade}</div>
                </div>
                <span className={cn("h-2 w-2 rounded-full", tech.status === "On duty" ? "bg-emerald-400" : tech.status === "On job" ? "bg-amber-300" : "bg-slate-600")} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function InsurerComplaintsView({ jobs, onSelectJob }: { jobs: Job[]; onSelectJob: (j: Job) => void }) {
  const [filter, setFilter] = useState<"all" | "open" | "resolved">("all");
  const filtered = filter === "all" ? jobs : filter === "open" ? jobs.filter((j) => j.status !== "Resolved") : jobs.filter((j) => j.status === "Resolved");

  return (
    <div className="space-y-6">
      <PageHeading eyebrow="COMPLAINT QUEUE · INSURER VIEW" title="Customer complaints" description="Every emergency submitted by your policyholders — assign, monitor, resolve." />

      <div className="flex items-center gap-2">
        {(["all", "open", "resolved"] as const).map((f) => (
          <button key={f} onClick={() => setFilter(f)} className={cn("rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition", filter === f ? "border border-cyan-300/20 bg-cyan-300/[0.08] text-cyan-100" : "border border-white/[0.08] text-slate-400 hover:text-slate-200")}>{f}</button>
        ))}
        <span className="ml-auto text-xs text-slate-500">{filtered.length} {filtered.length === 1 ? "complaint" : "complaints"}</span>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && <div className="rounded-2xl border border-white/[0.06] bg-black/10 p-8 text-center text-sm text-slate-500">No complaints in this view.</div>}
        {filtered.map((job) => (
          <button key={job.id} onClick={() => onSelectJob(job)} className="w-full rounded-2xl border border-white/[0.07] bg-[var(--theme-card)] p-4 text-left hover:border-cyan-300/30 md:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <PriorityBadge score={job.priority} />
                <span className="font-mono text-[10px] text-slate-600">{job.id}</span>
              </div>
              <StatusBadge status={job.status} />
            </div>
            <div className="mt-3">
              <div className="text-base font-semibold text-slate-100">{job.title}</div>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-400"><MapPin size={12} className="text-cyan-300" /> {job.address}</div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2"><div className="text-[9px] uppercase tracking-wider text-slate-600">Assigned</div><div className="mt-1 truncate text-xs text-slate-200">{job.technician}</div></div>
              <div className="rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2"><div className="text-[9px] uppercase tracking-wider text-slate-600">Reported</div><div className="mt-1 truncate text-xs text-slate-200">{job.elapsed}</div></div>
              <div className="rounded-lg border border-white/[0.06] bg-black/20 px-3 py-2"><div className="text-[9px] uppercase tracking-wider text-slate-600">Channel</div><div className="mt-1 truncate text-xs text-slate-200">{job.customerType === "insurer_panel" ? "Panel" : job.customerType === "returning" ? "Returning" : "New"}</div></div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function SuperAdminConsole({ jobs, tenant, onSimulate, scenario }: { jobs: Job[]; tenant: string; onSimulate: () => void; scenario: TenantScenario }) {
  const total = jobs.length;
  const cascade = jobs.filter((j) => j.priority >= 75).length;
  const standard = jobs.filter((j) => j.priority >= 40 && j.priority < 75).length;
  const callback = jobs.filter((j) => j.priority < 40).length;
  const [refreshed, setRefreshed] = useState(Date.now());
  const [healthOpen, setHealthOpen] = useState(false);

  const scenarioBorder = scenario.status === "incident" ? "border-red-300/30 bg-red-300/[0.08]" : scenario.status === "elevated" ? "border-amber-300/30 bg-amber-300/[0.08]" : "border-emerald-300/20 bg-emerald-300/[0.05]";
  const scenarioText = scenario.status === "incident" ? "text-red-200" : scenario.status === "elevated" ? "text-amber-200" : "text-emerald-200";
  const scenarioLabel = scenario.status === "incident" ? "Active incident" : scenario.status === "elevated" ? "Elevated monitoring" : "All systems nominal";
  const ScenarioIcon = scenario.status === "incident" ? ShieldAlert : scenario.status === "elevated" ? Activity : CheckCircle2;

  return (
    <div className="space-y-6">
      <PageHeading eyebrow="SUPER ADMIN · OPERATIONS CONSOLE" title={`${tenant} control`} description="Live emergency console — monitor, simulate, and track the full dispatch pipeline." />

      <div className={`rounded-2xl border p-5 ${scenarioBorder}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className={`rounded-xl p-3 ${scenario.status === "incident" ? "bg-red-300/10 text-red-300" : scenario.status === "elevated" ? "bg-amber-300/10 text-amber-200" : "bg-emerald-300/10 text-emerald-300"}`}>
              <ScenarioIcon size={20} />
            </span>
            <div>
              <div className={`text-sm font-semibold ${scenarioText}`}>{scenarioLabel}</div>
              <div className="mt-1 text-xs text-slate-400">{scenario.lastIncident}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Queue depth</div>
            <div className={`text-3xl font-bold ${scenarioText}`}>{scenario.queueDepth}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Card className="p-5"><div className="text-xs font-medium text-slate-400">Total Emergencies</div><div className="mt-3 text-4xl font-bold text-slate-100">{total}</div></Card>
        <Card className="p-5"><div className="text-xs font-medium text-slate-400">Cascade Immediate</div><div className="mt-3 text-4xl font-bold text-red-300">{cascade}</div></Card>
        <Card className="p-5"><div className="text-xs font-medium text-slate-400">Standard Alerts</div><div className="mt-3 text-4xl font-bold text-amber-300">{standard}</div></Card>
        <Card className="p-5"><div className="text-xs font-medium text-slate-400">Morning Callbacks</div><div className="mt-3 text-4xl font-bold text-cyan-300">{callback}</div></Card>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button onClick={onSimulate} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:brightness-105"><span>🚨</span> Simulate Emergency</button>
        <button onClick={() => setRefreshed(Date.now())} className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.04] px-4 py-2.5 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/[0.08]"><span>🔄</span> Refresh</button>
        <button onClick={() => setHealthOpen(!healthOpen)} className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.06] px-4 py-2.5 text-sm font-semibold text-emerald-200 hover:bg-emerald-300/[0.12]"><span>💚</span> System Health</button>
        <span className="ml-auto self-center text-[10px] font-mono text-slate-600">Refreshed: {new Date(refreshed).toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })}</span>
      </div>

      {healthOpen && (
        <Card className="p-5">
          <div className="flex items-center justify-between"><div className="text-sm font-semibold text-slate-100">System Health</div><LiveDot /></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[["API uptime", "99.97%", "Operational"], ["WhatsApp delivery", "99.2%", "Operational"], ["Database", "Healthy", "Primary · SA"], ["Queue depth", `${scenario.queueDepth} events`, scenario.status === "normal" ? "Normal" : scenario.status === "elevated" ? "Elevated" : "Incident"]].map(([label, value, detail]) => (
              <div key={label} className="rounded-xl border border-white/[0.06] bg-black/10 p-4">
                <div className="flex items-center justify-between text-[10px] text-slate-500">{label}<span className={cn("h-1.5 w-1.5 rounded-full", scenario.status === "normal" ? "bg-emerald-400" : scenario.status === "elevated" ? "bg-amber-400" : "bg-red-400")} /></div>
                <div className="mt-2 text-lg font-semibold text-slate-100">{value}</div>
                <div className={cn("mt-1 text-[10px]", scenario.status === "normal" ? "text-emerald-300" : scenario.status === "elevated" ? "text-amber-300" : "text-red-300")}>{detail}</div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="border-b border-white/[0.06] px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-slate-100">Recent Emergencies</div>
            <span className="rounded-full border border-cyan-300/20 bg-cyan-300/[0.06] px-2.5 py-1 font-mono text-[10px] text-cyan-200">{total}</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead>
              <tr className="border-b border-white/[0.05] text-[9px] uppercase tracking-[.13em] text-slate-600">
                <th className="px-5 py-3 font-medium">Time</th>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Issue</th>
                <th className="px-4 py-3 font-medium">Score</th>
                <th className="px-4 py-3 font-medium">Routing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.045]">
              {jobs.map((job, i) => {
                const routing = job.priority >= 75 ? "CASCADE IMMEDIATE" : job.priority >= 40 ? "ALERT STANDARD" : "MORNING CALLBACK";
                const routingColor = job.priority >= 75 ? "text-red-300" : job.priority >= 40 ? "text-amber-300" : "text-cyan-300";
                const time = new Date(Date.now() - i * 60000).toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
                return (
                  <tr key={job.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3 font-mono text-[11px] text-slate-400">{time}</td>
                    <td className="px-4 py-3 text-xs text-slate-200">{job.technician === "Unassigned" ? "Customer" : job.title.split(" ")[0]}</td>
                    <td className="px-4 py-3 text-xs text-slate-300">{job.title}</td>
                    <td className="px-4 py-3"><PriorityBadge score={job.priority} /></td>
                    <td className={`px-4 py-3 font-mono text-[10px] font-semibold ${routingColor}`}>{routing}</td>
                  </tr>
                );
              })}
              {total === 0 && <tr><td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-500">No emergencies yet. Click &ldquo;Simulate Emergency&rdquo; to add one.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-5">
        <div className="mb-5 text-sm font-semibold text-slate-100">Aurora Command Status</div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div><div className="text-[10px] uppercase tracking-wider text-slate-500">Alerting Engine</div><div className="mt-2 text-sm font-semibold text-cyan-300">Aurora Command v1.0</div></div>
          <div><div className="text-[10px] uppercase tracking-wider text-slate-500">Active Channels</div><div className="mt-2 text-sm font-semibold text-cyan-300">📧 Email • 📱 SMS • 💬 WhatsApp • 🔔 Push</div></div>
          <div><div className="text-[10px] uppercase tracking-wider text-slate-500">Triage Engine</div><div className="mt-2 text-sm font-semibold text-cyan-300">5-Variable Priority Score</div></div>
          <div><div className="text-[10px] uppercase tracking-wider text-slate-500">Tier System</div><div className="mt-2 text-sm font-semibold text-cyan-300">Blueprint • Sentinel • Command</div></div>
        </div>
      </Card>
    </div>
  );
}