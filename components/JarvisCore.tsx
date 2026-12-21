"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Send, Volume2, VolumeX } from "lucide-react";
import {
  detectIntent, getJarvisResponse, speak, stopSpeaking, listen,
} from "../lib/jarvis";

type Msg = { id: string; from: "user" | "jarvis"; text: string; time: Date };

export function JarvisCore({ role = "founder" }: { role?: "founder" | "insurer" | "technician" | "customer" }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [thinking, setThinking] = useState(false);
  const [now, setNow] = useState(new Date());
  const scroller = useRef<HTMLDivElement>(null);
  const stopListen = useRef<(() => void) | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, thinking]);

  function addMessage(from: Msg["from"], text: string) {
    setMessages((m) => [
      ...m,
      { id: Math.random().toString(36).slice(2), from, text, time: new Date() },
    ]);
  }

  async function handleUserMessage(text: string) {
    const clean = text.trim();
    if (!clean || thinking) return;
    addMessage("user", clean);
    setInput("");
    setThinking(true);
    await new Promise((r) => setTimeout(r, 900 + Math.random() * 600));
    const intent = detectIntent(clean);
    const reply = getJarvisResponse(intent, role);
    addMessage("jarvis", reply);
    setThinking(false);
    if (voiceEnabled) speak(reply);
  }

  function toggleListen() {
    if (listening) {
      stopListen.current?.();
      setListening(false);
      return;
    }
    stopSpeaking();
    const stop = listen(
      (text) => { handleUserMessage(text); },
      () => setListening(false)
    );
    if (!stop) {
      alert("Voice input is not supported in this browser. Try Chrome or Edge.");
      return;
    }
    stopListen.current = stop;
    setListening(true);
  }

  const timeStr = now.toLocaleTimeString("en-ZA", {
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  });
  const dateStr = now.toLocaleDateString("en-ZA", {
    weekday: "short", day: "2-digit", month: "short", year: "numeric",
  });

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(360px,.85fr)]">
      {/* ===== LEFT: 3D ORB ===== */}
      <div className="relative flex min-h-[600px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-cyan-300/15 bg-gradient-to-br from-[#0b1422]/95 via-[#080f1c]/95 to-[#040810]/95">
        {/* Starfield */}
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage: [
              "radial-gradient(1.5px 1.5px at 12% 22%, rgba(0,229,255,0.85), transparent 60%)",
              "radial-gradient(1.5px 1.5px at 82% 18%, rgba(167,139,250,0.85), transparent 60%)",
              "radial-gradient(1.5px 1.5px at 38% 74%, rgba(134,239,172,0.7), transparent 60%)",
              "radial-gradient(1px 1px at 68% 88%, rgba(0,229,255,0.6), transparent 60%)",
              "radial-gradient(1px 1px at 55% 42%, rgba(255,255,255,0.5), transparent 60%)",
              "radial-gradient(1.5px 1.5px at 8% 86%, rgba(0,229,255,0.7), transparent 60%)",
              "radial-gradient(1px 1px at 92% 72%, rgba(167,139,250,0.75), transparent 60%)",
              "radial-gradient(1px 1px at 48% 12%, rgba(0,229,255,0.55), transparent 60%)",
            ].join(", "),
            backgroundSize: "320px 320px",
          }}
        />

        {/* Ambient halo */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(0,229,255,0.13),transparent_58%)]" />

        {/* 3D Orbital System */}
        <div className="orb-wrap">
          {/* Orbit A — cyan */}
          <div className="orbit orbit-a">
            <div className="orbit-spinner spin-a">
              <span className="satellite sat-a" />
            </div>
          </div>
          {/* Orbit B — violet, tilted opposite */}
          <div className="orbit orbit-b">
            <div className="orbit-spinner spin-b">
              <span className="satellite sat-b" />
            </div>
          </div>
          {/* Orbit C — green, steeper */}
          <div className="orbit orbit-c">
            <div className="orbit-spinner spin-c">
              <span className="satellite sat-c" />
            </div>
          </div>

          {/* Core Ball with live time */}
          <div className="core-ball">
            <div className="core-highlight" />
            <div className="core-rim" />
            <div className="core-inner">
              <div className="core-label">JARVIS</div>
              <div className="core-time">{timeStr}</div>
              <div className="core-date">{dateStr}</div>
              <div className="core-status">
                {listening ? "● LISTENING" : thinking ? "◐ THINKING" : "● ONLINE"}
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="relative mt-6 text-center">
          <div className="font-mono text-[10px] tracking-[.28em] text-cyan-200/80">
            AI CORE · {listening ? "VOICE CHANNEL ACTIVE" : "STANDBY"} · LATENCY 38MS
          </div>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              onClick={toggleListen}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                listening
                  ? "bg-gradient-to-r from-red-400 to-red-500 text-white"
                  : "bg-gradient-to-r from-cyan-300 to-cyan-400 text-slate-950"
              }`}
            >
              <Mic size={15} />
              {listening ? "STOP LISTENING" : "TALK TO JARVIS"}
            </button>
            <button
              onClick={() => {
                setVoiceEnabled(!voiceEnabled);
                if (voiceEnabled) stopSpeaking();
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/[0.04] px-3 py-2.5 text-xs text-cyan-100"
              title={voiceEnabled ? "Mute voice" : "Unmute voice"}
            >
              {voiceEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
            </button>
          </div>
        </div>

        {/* Scoped CSS */}
        <style>{`
          .orb-wrap {
            position: relative;
            width: 440px;
            height: 440px;
            display: flex;
            align-items: center;
            justify-content: center;
            perspective: 1200px;
            transform-style: preserve-3d;
          }

          .orbit {
            position: absolute;
            top: 50%;
            left: 50%;
            width: 380px;
            height: 380px;
            margin-left: -190px;
            margin-top: -190px;
            border-radius: 50%;
            transform-style: preserve-3d;
            pointer-events: none;
          }

          .orbit-a {
            border: 1.5px solid rgba(0, 229, 255, 0.55);
            transform: rotateX(74deg) rotateY(18deg);
            box-shadow: 0 0 24px rgba(0, 229, 255, 0.35), inset 0 0 24px rgba(0, 229, 255, 0.15);
          }
          .orbit-b {
            width: 360px;
            height: 360px;
            margin-left: -180px;
            margin-top: -180px;
            border: 1.5px solid rgba(124, 58, 237, 0.55);
            transform: rotateX(58deg) rotateY(-42deg) rotateZ(30deg);
            box-shadow: 0 0 24px rgba(124, 58, 237, 0.35), inset 0 0 24px rgba(124, 58, 237, 0.15);
          }
          .orbit-c {
            width: 340px;
            height: 340px;
            margin-left: -170px;
            margin-top: -170px;
            border: 1.5px solid rgba(74, 222, 128, 0.5);
            transform: rotateX(82deg) rotateY(52deg) rotateZ(-20deg);
            box-shadow: 0 0 24px rgba(74, 222, 128, 0.3), inset 0 0 24px rgba(74, 222, 128, 0.12);
          }

          .orbit-spinner {
            position: absolute;
            inset: 0;
            border-radius: 50%;
          }

          .spin-a { animation: orb-spin 9s linear infinite; }
          .spin-b { animation: orb-spin 13s linear infinite reverse; }
          .spin-c { animation: orb-spin 17s linear infinite; }

          @keyframes orb-spin {
            from { transform: rotateZ(0deg); }
            to   { transform: rotateZ(360deg); }
          }

          .satellite {
            position: absolute;
            top: -5px;
            left: 50%;
            width: 10px;
            height: 10px;
            margin-left: -5px;
            border-radius: 50%;
            background: #00e5ff;
            box-shadow: 0 0 14px #00e5ff, 0 0 28px #00e5ff, 0 0 44px rgba(0, 229, 255, 0.6);
          }
          .sat-b {
            background: #a78bfa;
            box-shadow: 0 0 14px #a78bfa, 0 0 28px #7c3aed, 0 0 44px rgba(124, 58, 237, 0.6);
          }
          .sat-c {
            background: #86efac;
            box-shadow: 0 0 14px #86efac, 0 0 28px #4ade80, 0 0 44px rgba(74, 222, 128, 0.6);
          }

          .core-ball {
            position: relative;
            width: 150px;
            height: 150px;
            border-radius: 50%;
            background:
              radial-gradient(circle at 30% 28%, rgba(180, 245, 255, 0.9) 0%, rgba(0, 229, 255, 0.55) 22%, rgba(60, 120, 220, 0.55) 50%, rgba(124, 58, 237, 0.5) 72%, rgba(12, 18, 32, 0.98) 100%);
            box-shadow:
              0 0 60px rgba(0, 229, 255, 0.55),
              0 0 120px rgba(0, 229, 255, 0.28),
              0 0 200px rgba(0, 229, 255, 0.15),
              inset 0 0 40px rgba(0, 229, 255, 0.35),
              inset -22px -28px 60px rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            animation: core-pulse 4s ease-in-out infinite;
          }

          .core-rim {
            position: absolute;
            inset: 0;
            border-radius: 50%;
            background: radial-gradient(circle at 70% 75%, transparent 60%, rgba(0, 229, 255, 0.35) 88%, rgba(0, 229, 255, 0.6) 100%);
            pointer-events: none;
          }

          .core-highlight {
            position: absolute;
            top: 10%;
            left: 18%;
            width: 44px;
            height: 24px;
            border-radius: 50%;
            background: radial-gradient(ellipse, rgba(255, 255, 255, 0.7), transparent 70%);
            filter: blur(4px);
            pointer-events: none;
          }

          .core-inner {
            position: relative;
            z-index: 2;
            text-align: center;
            color: #ffffff;
            text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
          }

          .core-label {
            font-family: "IBM Plex Mono", ui-monospace, monospace;
            font-size: 9px;
            letter-spacing: 0.3em;
            color: rgba(255, 255, 255, 0.85);
            text-shadow: 0 0 10px rgba(0, 229, 255, 0.9);
          }

          .core-time {
            font-family: "IBM Plex Mono", ui-monospace, monospace;
            font-size: 24px;
            font-weight: 700;
            letter-spacing: 0.04em;
            margin-top: 4px;
            text-shadow: 0 0 14px rgba(0, 229, 255, 1), 0 0 32px rgba(0, 229, 255, 0.6);
          }

          .core-date {
            font-family: "IBM Plex Mono", ui-monospace, monospace;
            font-size: 8px;
            letter-spacing: 0.14em;
            color: rgba(255, 255, 255, 0.72);
            margin-top: 2px;
            text-transform: uppercase;
          }

          .core-status {
            font-family: "IBM Plex Mono", ui-monospace, monospace;
            font-size: 7px;
            letter-spacing: 0.18em;
            color: rgba(74, 222, 128, 0.95);
            margin-top: 5px;
            text-shadow: 0 0 8px rgba(74, 222, 128, 0.8);
          }

          @keyframes core-pulse {
            0%, 100% {
              box-shadow:
                0 0 60px rgba(0, 229, 255, 0.55),
                0 0 120px rgba(0, 229, 255, 0.28),
                0 0 200px rgba(0, 229, 255, 0.15),
                inset 0 0 40px rgba(0, 229, 255, 0.35),
                inset -22px -28px 60px rgba(0, 0, 0, 0.8);
            }
            50% {
              box-shadow:
                0 0 100px rgba(0, 229, 255, 0.75),
                0 0 180px rgba(0, 229, 255, 0.4),
                0 0 260px rgba(0, 229, 255, 0.22),
                inset 0 0 60px rgba(0, 229, 255, 0.5),
                inset -22px -28px 60px rgba(0, 0, 0, 0.8);
            }
          }
        `}</style>
      </div>

      {/* ===== RIGHT: Chat ===== */}
      <div className="flex flex-col overflow-hidden rounded-2xl border border-cyan-300/15 bg-gradient-to-br from-[#0f172a]/95 to-[#0b1422]/90">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <div>
            <div className="text-sm font-semibold text-slate-100">Jarvis Chat</div>
            <div className="mt-1 text-[10px] text-slate-500">Ask about SLA, dispatch, revenue — or anything</div>
          </div>
          <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[.16em] text-emerald-300">
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            LIVE
          </span>
        </div>

        <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto p-4" style={{ maxHeight: 480 }}>
          {messages.length === 0 && (
            <div className="rounded-xl border border-white/[0.06] bg-black/10 p-4 text-xs text-slate-400">
              <div className="font-semibold text-cyan-200">Try:</div>
              <div className="mt-2 space-y-1">
                <div>• &ldquo;What&apos;s our SLA compliance?&rdquo;</div>
                <div>• &ldquo;How does dispatch work?&rdquo;</div>
                <div>• &ldquo;Show me revenue&rdquo;</div>
                <div>• &ldquo;Explain the geyser alert&rdquo;</div>
              </div>
            </div>
          )}
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-5 ${
                  m.from === "user"
                    ? "bg-cyan-300/[0.12] text-cyan-50"
                    : "border border-white/[0.07] bg-black/20 text-slate-200"
                }`}
              >
                {m.text}
                <div
                  className={`mt-1 font-mono text-[9px] ${
                    m.from === "user" ? "text-cyan-300/60" : "text-slate-600"
                  }`}
                >
                  {m.time.toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit", hour12: false })}
                </div>
              </div>
            </div>
          ))}
          {thinking && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-white/[0.07] bg-black/20 px-3.5 py-2.5 text-xs text-slate-400">
                <span className="inline-flex gap-1">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300" style={{ animationDelay: "0s" }} />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300" style={{ animationDelay: "0.15s" }} />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300" style={{ animationDelay: "0.3s" }} />
                </span>
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); handleUserMessage(input); }}
          className="flex items-center gap-2 border-t border-white/[0.06] p-3"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Jarvis anything…"
            className="flex-1 rounded-xl border border-white/[0.08] bg-[#0a1321] px-3 py-2.5 text-xs text-slate-200 outline-none focus:border-cyan-300/40"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-400 px-3 py-2.5 text-xs font-semibold text-slate-950"
          >
            <Send size={13} /> Send
          </button>
        </form>
      </div>
    </div>
  );
}