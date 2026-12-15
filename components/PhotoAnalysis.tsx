"use client";

import { useState } from "react";
import { Camera, LoaderCircle, Wrench, ShieldAlert, Clock3, CheckCircle2 } from "lucide-react";
import type { IssueType } from "../lib/triage";

type Analysis = {
  cause: string;
  tools: string[];
  timeEstimate: string;
  safety: string;
  confidence: number;
};

const ANALYSIS: Record<IssueType, Analysis> = {
  geyser_burst: {
    cause:
      "Visible water damage around the pressure relief valve. Probable valve failure due to mineral buildup or aged thermostat. Crack pattern suggests thermal shock. Recommend replacing relief valve and inspecting element.",
    tools: ["Adjustable spanner set", "PTFE tape", "15-bar pressure relief valve kit", "Bucket + towels", "Multimeter (element check)", "Isolation valve key"],
    timeEstimate: "45–75 minutes",
    safety: "Isolate main power to geyser BEFORE touching. Water + electricity = critical hazard.",
    confidence: 0.87,
  },
  db_board_fault: {
    cause:
      "Tripped earth-leakage breaker visible. Possible moisture ingress on lower terminals or a faulty circuit. Burn marks around the third pole — likely overload or loose lug.",
    tools: ["Insulated screwdriver set", "Multimeter", "Clamp meter", "Replacement breaker (20A)", "Wire stripper", "Torch"],
    timeEstimate: "30–60 minutes",
    safety: "Test dead before touching. Wear insulated gloves. Do not close the breaker without diagnosing the leak.",
    confidence: 0.82,
  },
  burst_pipe: {
    cause:
      "Localised pipe fracture at a joint. Corrosion visible — copper pipe near end-of-life. Recommend coupling replacement and check adjacent joints for similar wear.",
    tools: ["Pipe cutter", "Coupling kit (15mm)", "Plumber's solder + torch", "PTFE tape", "Dry rags", "Water key"],
    timeEstimate: "25–45 minutes",
    safety: "Close the main stopcock first. Confirm no water running before starting.",
    confidence: 0.91,
  },
  geyser_not_heating: {
    cause:
      "Element or thermostat fault likely. No visible leaks. Pilot element continuity test recommended. Could also be a tripped thermal cut-out.",
    tools: ["Multimeter", "Element spanner", "Replacement element (4kW)", "Thermostat kit", "Screwdriver set"],
    timeEstimate: "40–60 minutes",
    safety: "Isolate power first. Wait 10 minutes for element to cool before touching.",
    confidence: 0.78,
  },
  electrical_partial: {
    cause:
      "Partial power loss across one phase. Likely a blown cartridge fuse or a loose main lug. Check distribution board supply terminals.",
    tools: ["Insulated screwdriver set", "Multimeter", "Cartridge fuse set", "Torch"],
    timeEstimate: "20–40 minutes",
    safety: "Confirm dead on all terminals before opening the board. Do not work live.",
    confidence: 0.75,
  },
  routine: {
    cause:
      "No critical fault detected. Visual inspection suggests routine maintenance only. Recommend service check at next scheduled visit.",
    tools: ["Standard service toolkit", "Cleaning cloths", "Inspection torch"],
    timeEstimate: "15–30 minutes",
    safety: "Standard household safety precautions apply.",
    confidence: 0.95,
  },
};

export function PhotoAnalysis({ issueType }: { issueType: IssueType }) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<Analysis | null>(null);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(String(reader.result));
      setResult(null);
      setAnalyzing(true);
      setTimeout(() => {
        setResult(ANALYSIS[issueType]);
        setAnalyzing(false);
      }, 2000);
    };
    reader.readAsDataURL(f);
  }

  return (
    <div className="rounded-xl border border-white/[0.07] bg-black/10 p-4">
      <div className="flex items-center gap-2 text-xs font-semibold text-cyan-200">
        <Camera size={14} /> AI Photo Diagnosis
      </div>
      <p className="mt-1 text-[10px] text-slate-500">
        Snap or upload a photo of the fault. Jarvis analyses it and tells you what to bring.
      </p>

      {!photo && (
        <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-cyan-300/30 bg-cyan-300/[0.03] py-4 text-xs text-cyan-100 hover:border-cyan-300/60">
          <Camera size={14} /> Take or upload photo
          <input type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
        </label>
      )}

      {photo && (
        <div className="mt-3 grid gap-3 sm:grid-cols-[100px_1fr]">
          <img src={photo} alt="Fault" className="aspect-square w-full rounded-lg object-cover" />
          {analyzing && (
            <div className="flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-300/[0.04] px-3 text-xs text-cyan-200">
              <LoaderCircle size={14} className="animate-spin" /> Jarvis analysing…
            </div>
          )}
          {result && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[10px] text-emerald-300">
                <CheckCircle2 size={12} /> Diagnosis complete · {Math.round(result.confidence * 100)}% confidence
              </div>
              <div className="text-xs leading-5 text-slate-200">{result.cause}</div>
            </div>
          )}
        </div>
      )}

      {result && (
        <div className="mt-4 grid gap-3">
          <div className="rounded-lg border border-cyan-300/15 bg-cyan-300/[0.03] p-3">
            <div className="flex items-center gap-2 text-[10px] font-semibold text-cyan-200">
              <Wrench size={12} /> Tools to bring
            </div>
            <ul className="mt-2 space-y-1 text-xs text-slate-300">
              {result.tools.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg border border-white/[0.06] p-3 text-xs text-slate-300">
              <div className="flex items-center gap-2 text-[10px] text-slate-500">
                <Clock3 size={12} /> Estimated duration
              </div>
              <div className="mt-1">{result.timeEstimate}</div>
            </div>
            <div className="rounded-lg border border-amber-300/15 bg-amber-300/[0.04] p-3 text-xs text-amber-100">
              <div className="flex items-center gap-2 text-[10px]">
                <ShieldAlert size={12} /> Safety
              </div>
              <div className="mt-1">{result.safety}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}