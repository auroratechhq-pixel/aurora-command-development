export type JarvisIntent =
  | "greeting" | "sla" | "geyser" | "dispatch" | "revenue"
  | "help" | "schedule" | "call" | "default";

export type JarvisRole = "founder" | "insurer" | "technician" | "customer";

export function detectIntent(input: string): JarvisIntent {
  const q = input.toLowerCase().trim();
  if (!q) return "default";
  if (/^(hi|hello|hey|good (morning|afternoon|evening))/.test(q)) return "greeting";
  if (q.includes("sla") || q.includes("compliance")) return "sla";
  if (q.includes("geyser") || q.includes("burst") || q.includes("pipe")) return "geyser";
  if (q.includes("dispatch") || q.includes("route") || q.includes("alert")) return "dispatch";
  if (q.includes("revenue") || q.includes("mrr") || q.includes("money")) return "revenue";
  if (q.includes("help") || q.includes("what can you")) return "help";
  if (q.includes("schedule") || q.includes("roster") || q.includes("shift")) return "schedule";
  if (q.includes("call") || q.includes("phone")) return "call";
  return "default";
}

const FOUNDER_RESPONSES: Record<JarvisIntent, string[]> = {
  greeting: ["Good day, Jonathan. I'm Jarvis, Aurora's AI core. All systems are online. How may I assist?", "Hello Jonathan. All agents operational. What would you like me to look into?"],
  sla: ["Across all 4 tenants, SLA compliance is 93.8%. Cape Town Nightworks is leading at 96.2%. Durban Metro is 92.6%. Hollard is lagging at 91.4% — I'd look there first."],
  geyser: ["Geyser burst = severity 10. Priority Score weighs temporal risk (25%), severity (30%), recovery probability (20%), property risk (15%), customer history (10%). A 2 AM burst at a commercial property scores 90+, triggering cascade dispatch."],
  dispatch: ["126 dispatches today across all tenants. Average response time 18 minutes against a 22-minute target. Cascade dispatch triggered 11 times — all accepted within 60 seconds."],
  revenue: ["Platform MRR is R42,780. Blueprint R7,500, Sentinel R16,800, Command R18,480. Growth 12.4% month-over-month. 10 new business applications pending in Founder View."],
  help: ["I can help with platform-level SLA, dispatch analytics, revenue by tenant, and contractor performance. Try: 'what's our platform MRR' or 'which tenant is at risk'."],
  schedule: ["4 tenants, 11 technicians on duty across the network. Cape Town Nightworks has 3 on shift. Durban Metro has 2. Ami has 4. Hollard has 2."],
  call: ["All field calls are being logged at platform level. Say 'call dispatch' to route through to a tenant's desk."],
  default: ["Understood. Pulling platform data now.", "Logged. Reviewing network intelligence across all tenants.", "Accessing current data. One moment."],
};

const INSURER_RESPONSES: Record<JarvisIntent, string[]> = {
  greeting: ["Good day Megan. Cape Town Nightworks desk is live — 8 jobs today, 94.8% SLA. How can I help?", "Hi Megan. All panel operations normal. What do you need?"],
  sla: ["Your panel SLA is 94.8% this month. Two contractors flagged for review: Thabo Nkosi (85%) and Lerato Dlamini (91%). Sipho Mbeki is at 98.1%."],
  geyser: ["Geyser claims are 52% of today's volume. Average time-to-dispatch: 18 minutes, below your 22-minute target. Sipho is handling the highest-priority one at 14 Kloof Street."],
  dispatch: ["3 dispatches active. Primary accepted all 3 within 60 seconds. No escalations needed. Next SLA deadline: AUR-2841 at 00:18:42."],
  revenue: ["Your Aurora subscription is R5,996/month. This month: 126 claims processed, R47,400 in estimated claim escalation avoided. ROI is roughly 8x the subscription."],
  help: ["I can help with your panel SLA, contractor performance, dispatch history, and claim escalation savings. Try: 'which contractor is lagging'."],
  schedule: ["3 technicians on duty this shift: Sipho Mbeki (until 06:00), Thabo Nkosi (on job), Lerato Dlamini (on duty). Zanele Mokoena is off duty."],
  call: ["Connecting to your dispatch desk. All field calls logged against your panel."],
  default: ["Pulling from the Cape Town Nightworks panel now.", "Understood. Reviewing your desk data.", "Accessing your panel records."],
};

const TECHNICIAN_RESPONSES: Record<JarvisIntent, string[]> = {
  greeting: ["Hi Sipho. What's the job?", "Hey Sipho. Ready for the next dispatch?"],
  sla: ["Your next job (AUR-2841) has 18 minutes left on the SLA. AUR-2839 has 42 minutes. Both on your queue."],
  geyser: ["Geyser burst — severity 10. Bring: adjustable spanner set, PTFE tape, 15-bar pressure relief valve kit, bucket + towels, multimeter, isolation valve key. Isolate power BEFORE touching."],
  dispatch: ["2 active jobs. Nearest: 14 Kloof Street (7 min away). Next: 31 Regent Road, Sea Point."],
  revenue: ["This week you've earned R4,860 from 6 completed callouts. R1,240 awaiting approval. 17 completed jobs, 98.1% SLA met."],
  help: ["I can help with your SLA countdown, tools for the next job, and earnings. Try: 'what tools for a geyser burst'."],
  schedule: ["Your shift ends at 06:00. Next job due in 18 minutes. Service area: Gardens · City Bowl · V&A Waterfront."],
  call: ["Connecting to the dispatch desk. Someone will be with you in under 60 seconds."],
  default: ["Got it. Logging this against your current job.", "Noted. Updating your queue."],
};

const CUSTOMER_RESPONSES: Record<JarvisIntent, string[]> = {
  greeting: ["Hi, I'm Aurora. I can only help with your current emergency request. A technician will be with you shortly."],
  sla: ["Your request is in the dispatch queue. A technician has been alerted and will be with you soon."],
  geyser: ["A geyser burst is urgent. Please turn off the water at the mains if you can safely. Your technician is on the way."],
  dispatch: ["A technician has been alerted and is on the way. You'll receive an SMS update within 60 seconds."],
  revenue: ["I can't help with billing. Please contact the insurer or contractor who dispatched your request."],
  help: ["I can only help with your current emergency. For anything else, please contact your insurer."],
  schedule: ["A technician will be with you shortly. You'll receive an SMS update when they're 15 minutes away."],
  call: ["If you need urgent help, stay calm. The technician will arrive shortly."],
  default: ["I can only help with your current emergency request. A technician will be with you shortly.", "Noted. Your technician will be able to help with that when they arrive."],
};

const ROLE_MAP: Record<JarvisRole, Record<JarvisIntent, string[]>> = {
  founder: FOUNDER_RESPONSES,
  insurer: INSURER_RESPONSES,
  technician: TECHNICIAN_RESPONSES,
  customer: CUSTOMER_RESPONSES,
};

export function getJarvisResponse(intent: JarvisIntent, role: JarvisRole = "founder"): string {
  const pool = ROLE_MAP[role][intent] ?? FOUNDER_RESPONSES[intent];
  return pool[Math.floor(Math.random() * pool.length)];
}

// ============================================================
// 🎙️ Voice — ElevenLabs via /api/tts with Web Speech fallback
// ============================================================

let currentAudio: HTMLAudioElement | null = null;

export async function speak(text: string) {
  if (typeof window === "undefined") return;
  stopSpeaking();
  try {
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) {
      fallbackSpeak(text);
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    currentAudio = audio;
    audio.onended = () => {
      URL.revokeObjectURL(url);
      currentAudio = null;
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      currentAudio = null;
      fallbackSpeak(text);
    };
    await audio.play();
  } catch {
    fallbackSpeak(text);
  }
}

function fallbackSpeak(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.92;
  u.pitch = 0.85;
  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => /microsoft\s+(guy|davis|david|mark|ryan)/i.test(v.name)) ||
    voices.find((v) => /google\s+(uk|us)\s+english/i.test(v.name)) ||
    voices.find((v) => /^(alex|daniel)\b/i.test(v.name)) ||
    voices.find((v) => v.lang.startsWith("en")) ||
    voices[0];
  if (preferred) u.voice = preferred;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export function listen(onResult: (text: string) => void, onEnd?: () => void): (() => void) | null {
  if (typeof window === "undefined") return null;
  const SpeechRec =
    (window as unknown as { SpeechRecognition?: typeof SpeechRecognition }).SpeechRecognition ||
    (window as unknown as { webkitSpeechRecognition?: typeof SpeechRecognition }).webkitSpeechRecognition;
  if (!SpeechRec) return null;
  const rec = new SpeechRec();
  rec.continuous = false;
  rec.interimResults = false;
  rec.lang = "en-GB";
  rec.onresult = (e: SpeechRecognitionEvent) => {
    const text = e.results[0][0].transcript;
    onResult(text);
  };
  rec.onend = () => { if (onEnd) onEnd(); };
  rec.onerror = () => { if (onEnd) onEnd(); };
  rec.start();
  return () => { try { rec.stop(); } catch { /* noop */ } };
}