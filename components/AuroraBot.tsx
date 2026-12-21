"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { speak, stopSpeaking } from "../lib/jarvis";
type BotMessage = { id: string; text: string };

export function AuroraBot({
  customerName,
  reference,
}: {
  customerName: string;
  reference: string;
}) {
  const [messages, setMessages] = useState<BotMessage[]>([]);
  const [typing, setTyping] = useState(true);
  useEffect(() => {
    const first = customerName?.split(" ")[0] || "there";
    const script: string[] = [
      `Hi ${first}, I'm Aurora.`,
      `I've logged your request as ${reference} and dispatched it to the nearest on-call technician.`,
      `You'll receive an SMS update within 60 seconds. If anything changes, reply here and I'll update your case.`,
    ];
  
    const timers = script.map((text, i) =>
      setTimeout(() => {
        setMessages((m) => [...m, { id: `${i}-${Date.now()}`, text }]);
        if (i === script.length - 1) setTyping(false);
      }, 1200 + i * 1400)
    );
  
    // Speak all three messages once they've finished appearing
    const speakTimer = setTimeout(() => {
      speak(script.join(" "));
    }, 1200 + script.length * 1400 + 600);
  
    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(speakTimer);
      stopSpeaking();
    };
  }, [customerName, reference]);
  
  return (
    <div className="rounded-xl border border-cyan-300/20 bg-gradient-to-br from-cyan-300/[0.06] to-violet-400/[0.04] p-4">
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-cyan-300/30 bg-cyan-300/[0.1] text-cyan-200">
          <Sparkles size={14} />
        </span>
        <div>
          <div className="text-xs font-semibold text-cyan-100">Aurora Assistant</div>
          <div className="text-[10px] text-slate-500">AI dispatcher · online</div>
        </div>
      </div>

      <div className="space-y-2">
        {messages.map((m) => (
          <div key={m.id} className="flex gap-2">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-300/10 text-cyan-300">
              <Sparkles size={11} />
            </span>
            <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-white/[0.07] bg-black/20 px-3 py-2 text-xs leading-5 text-slate-200">
              {m.text}
            </div>
          </div>
        ))}
        {typing && messages.length < 3 && (
          <div className="flex gap-2">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-300/10 text-cyan-300">
              <Sparkles size={11} />
            </span>
            <div className="rounded-2xl rounded-tl-sm border border-white/[0.07] bg-black/20 px-3 py-2">
              <span className="inline-flex gap-1">
                <span
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300"
                  style={{ animationDelay: "0s" }}
                />
                <span
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300"
                  style={{ animationDelay: "0.15s" }}
                />
                <span
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300"
                  style={{ animationDelay: "0.3s" }}
                />
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}