"use client";

import { useState } from "react";
import { Bell, AlertTriangle, CheckCircle2, Clock3 } from "lucide-react";

type Notification = {
  id: string;
  type: "critical" | "warning" | "info" | "success";
  title: string;
  detail: string;
  time: string;
  read: boolean;
  actionScreen?: string;
};

const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: "1", type: "critical", title: "SLA breach · AUR-2841", detail: "Geyser burst at 14 Kloof Street — 3 min past SLA target", time: "2 min ago", read: false, actionScreen: "Technician View" },
  { id: "2", type: "warning", title: "New emergency captured", detail: "Burst pipe · 48 Florida Road, Morningside, Durban", time: "6 min ago", read: false, actionScreen: "Overview" },
  { id: "3", type: "success", title: "Technician accepted", detail: "Sipho Mbeki accepted AUR-2841 · ETA 12 min", time: "22 min ago", read: false, actionScreen: "Technician View" },
  { id: "4", type: "info", title: "Weekly SLA report ready", detail: "Cape Town Nightworks · 94.8% compliance", time: "1h ago", read: true, actionScreen: "Founder View" },
  { id: "5", type: "info", title: "New business application", detail: "Umhlanga Plumbing Co · Sipho Ndlovu", time: "2h ago", read: true, actionScreen: "Founder View" },
  { id: "6", type: "success", title: "Job resolved", detail: "AUR-2828 · Burst pipe — kitchen", time: "3h ago", read: true, actionScreen: "Overview" },
];

export function Notifications({ onNavigate }: { onNavigate?: (screen: string) => void }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const unreadCount = items.filter((i) => !i.read).length;

  function markAsRead(id: string) {
    setItems((curr) => curr.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }

  function markAllRead() {
    setItems((curr) => curr.map((n) => ({ ...n, read: true })));
  }

  function handleClick(n: Notification) {
    markAsRead(n.id);
    if (n.actionScreen && onNavigate) {
      onNavigate(n.actionScreen);
      setOpen(false);
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative rounded-lg p-2 text-slate-400 hover:bg-white/[0.04] hover:text-white"
        aria-label="Notifications"
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-cyan-300 px-1 text-[9px] font-bold text-slate-950">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <button
            aria-label="Close notifications"
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-[52px] z-50 w-[380px] overflow-hidden rounded-2xl border border-cyan-300/20 bg-[#0b1422] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
              <div>
                <div className="text-sm font-semibold text-slate-100">Notifications</div>
                <div className="mt-0.5 text-[10px] text-slate-500">
                  {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
                </div>
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="rounded-lg border border-cyan-300/20 bg-cyan-300/[0.04] px-2 py-1 text-[10px] text-cyan-200 hover:bg-cyan-300/[0.08]"
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-[400px] divide-y divide-white/[0.045] overflow-y-auto">
              {items.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-500">
                  No notifications
                </div>
              )}
              {items.map((n) => {
                const Icon =
                  n.type === "critical" ? AlertTriangle :
                  n.type === "warning" ? Clock3 :
                  n.type === "success" ? CheckCircle2 : Bell;
                const color =
                  n.type === "critical" ? "text-red-300 bg-red-400/10" :
                  n.type === "warning" ? "text-amber-200 bg-amber-300/10" :
                  n.type === "success" ? "text-emerald-300 bg-emerald-300/10" :
                  "text-cyan-200 bg-cyan-300/10";
                return (
                  <button
                    key={n.id}
                    onClick={() => handleClick(n)}
                    className={`flex w-full gap-3 px-4 py-3 text-left transition hover:bg-white/[0.03] ${!n.read ? "bg-cyan-300/[0.03]" : ""}`}
                  >
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${color}`}>
                      <Icon size={14} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <div className={`truncate text-xs font-medium ${!n.read ? "text-slate-100" : "text-slate-300"}`}>
                          {n.title}
                        </div>
                        {!n.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-300" />}
                      </div>
                      <div className="mt-1 truncate text-[11px] text-slate-400">{n.detail}</div>
                      <div className="mt-1 font-mono text-[9px] text-slate-600">{n.time}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}