"use client";

import { useState } from "react";
import { Plus, Trash2, UserCheck, Crown, X } from "lucide-react";

type Member = {
  id: string;
  name: string;
  email: string;
  role: "Founder" | "Operations" | "Technician" | "Support";
  status: "Active" | "Invited" | "Suspended";
};

const INITIAL: Member[] = [
  { id: "1", name: "Jonathan Kahutu", email: "auroratechhq@gmail.com", role: "Founder", status: "Active" },
  { id: "2", name: "Megan Jacobs", email: "megan@ctnightworks.co.za", role: "Operations", status: "Active" },
  { id: "3", name: "Sipho Mbeki", email: "sipho@ctnightworks.co.za", role: "Technician", status: "Active" },
  { id: "4", name: "Thabo Nkosi", email: "thabo@ctnightworks.co.za", role: "Technician", status: "Active" },
  { id: "5", name: "Lerato Dlamini", email: "lerato@ctnightworks.co.za", role: "Technician", status: "Invited" },
];

export function TeamSettings() {
  const [members, setMembers] = useState<Member[]>(INITIAL);
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Member["role"]>("Technician");
  const [search, setSearch] = useState("");

  function addMember() {
    if (!name.trim() || !email.trim()) return;
    const next: Member = {
      id: `${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      role,
      status: "Invited",
    };
    setMembers((m) => [...m, next]);
    setName("");
    setEmail("");
    setRole("Technician");
    setShowAdd(false);
  }

  function removeMember(id: string) {
    setMembers((m) => m.filter((x) => x.id !== id));
  }

  function toggleStatus(id: string) {
    setMembers((m) =>
      m.map((x) =>
        x.id === id
          ? { ...x, status: x.status === "Active" ? "Suspended" : "Active" }
          : x
      )
    );
  }

  function changeRole(id: string, newRole: Member["role"]) {
    setMembers((m) => m.map((x) => (x.id === id ? { ...x, role: newRole } : x)));
  }

  const filtered = members.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase())
  );

  const activeCount = members.filter((m) => m.status === "Active").length;

  return (
    <div className="mt-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-slate-100">Team</div>
          <div className="mt-1 text-[11px] text-slate-500">
            {members.length} member{members.length === 1 ? "" : "s"} · {activeCount} active
          </div>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-3 py-2 text-xs font-semibold text-slate-950"
        >
          <Plus size={13} /> {showAdd ? "Cancel" : "Add member"}
        </button>
      </div>

      {showAdd && (
        <div className="rounded-xl border border-cyan-300/20 bg-cyan-300/[0.03] p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-[11px] text-slate-400">
              Full name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Andile Mkhize"
                className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#0a1321] px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-300/40"
              />
            </label>
            <label className="text-[11px] text-slate-400">
              Email
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.co.za"
                type="email"
                className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#0a1321] px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-300/40"
              />
            </label>
            <label className="text-[11px] text-slate-400 sm:col-span-2">
              Role
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Member["role"])}
                className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#0a1321] px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-300/40"
              >
                <option>Technician</option>
                <option>Operations</option>
                <option>Support</option>
                <option>Founder</option>
              </select>
            </label>
          </div>
          <button
            onClick={addMember}
            disabled={!name.trim() || !email.trim()}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-300 to-cyan-400 px-3 py-2 text-xs font-semibold text-slate-950 disabled:opacity-40"
          >
            <UserCheck size={13} /> Send invite
          </button>
        </div>
      )}

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by name or email…"
        className="w-full rounded-lg border border-white/[0.08] bg-[#0a1321] px-3 py-2 text-xs text-slate-200 outline-none focus:border-cyan-300/40"
      />

      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="rounded-xl border border-white/[0.06] bg-black/10 p-6 text-center text-xs text-slate-500">
            No members match that search.
          </div>
        )}

        {filtered.map((m) => (
          <div
            key={m.id}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-white/[0.07] bg-[#0b1422] px-4 py-3"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] text-[10px] font-semibold text-cyan-100">
              {m.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <div className="truncate text-xs font-medium text-slate-100">{m.name}</div>
                {m.role === "Founder" && <Crown size={11} className="text-amber-300" />}
              </div>
              <div className="mt-0.5 truncate text-[10px] text-slate-500">{m.email}</div>
            </div>

            <select
              value={m.role}
              onChange={(e) => changeRole(m.id, e.target.value as Member["role"])}
              className="rounded-lg border border-white/[0.08] bg-[#0a1321] px-2 py-1 text-[10px] text-slate-300 outline-none"
            >
              <option>Technician</option>
              <option>Operations</option>
              <option>Support</option>
              <option>Founder</option>
            </select>

            <span
              className={`rounded-full border px-2 py-0.5 text-[9px] font-medium ${
                m.status === "Active"
                  ? "border-emerald-300/20 bg-emerald-300/[0.08] text-emerald-300"
                  : m.status === "Invited"
                    ? "border-amber-300/20 bg-amber-300/[0.08] text-amber-200"
                    : "border-red-300/20 bg-red-300/[0.08] text-red-200"
              }`}
            >
              {m.status}
            </span>

            <button
              onClick={() => toggleStatus(m.id)}
              title={m.status === "Active" ? "Suspend" : "Reactivate"}
              className="rounded-lg border border-white/[0.08] p-1.5 text-slate-400 hover:border-cyan-300/30 hover:text-cyan-200"
            >
              <X size={12} />
            </button>

            <button
              onClick={() => removeMember(m.id)}
              title="Remove from team"
              className="rounded-lg border border-red-300/20 p-1.5 text-red-300 hover:bg-red-300/[0.08]"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}