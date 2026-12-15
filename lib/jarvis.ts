export type JarvisIntent =
  | "greeting" | "sla" | "geyser" | "dispatch" | "revenue"
  | "help" | "schedule" | "call" | "default";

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

const RESPONSES: Record<JarvisIntent, string[]> = {
  greeting: [
    "Good day. I'm Jarvis, Aurora's AI core. All systems are online. How may I assist?",
    "Hello. All agents operational. What would you like me to look into?",
  ],
  sla: [
    "Current SLA compliance is 94.8% across all active tenants. Cape Town Nightworks is leading at 96.2%. Durban Metro is at 92.6%. I have flagged two contractors for review.",
  ],
  geyser: [
    "A geyser burst is classified as severity 10. The priority score weighs temporal risk, water-damage potential, and recovery probability. A burst at 2 AM in a commercial property triggers cascade dispatch — primary and backup alerted in parallel.",
  ],
  dispatch: [
    "I've reviewed the last eight dispatches. Average response time is 18 minutes against a 22-minute target. Cascade dispatch was triggered three times — all accepted within 60 seconds.",
  ],
  revenue: [
    "Current monthly recurring revenue is R5,996. Growth is 8.4% month-over-month. Ask me for the tier breakdown and I will pull it.",
  ],
  help: [
    "I can help with SLA reports, dispatch review, revenue summary, contractor performance, and diagnostic analysis. Just ask.",
  ],
  schedule: [
    "Next 24 hours: four technicians on shift across Cape Town. Sipho Mbeki is on duty until 06:00. Thabo Nkosi is en route to a callout in Umgeni.",
  ],
  call: [
    "Connecting to the dispatch desk. All field calls are being logged. Say 'call Sipho' to reach the on-duty technician.",
  ],
  default: [
    "Understood. Let me pull that data for you.",
    "I've logged your request. Reviewing network intelligence now.",
    "Accessing current data. One moment.",
  ],
};

export function getJarvisResponse(intent: JarvisIntent): string {
  const pool = RESPONSES[intent];
  return pool[Math.floor(Math.random() * pool.length)];
}

export function speak(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.95;
  u.pitch = 0.9;
  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => /daniel|arthur|alex|james|guy/i.test(v.name)) ||
    voices.find((v) => v.lang.startsWith("en-GB") || v.lang.startsWith("en-US")) ||
    voices[0];
  if (preferred) u.voice = preferred;
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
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