import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Activity, Bot, MessageSquare, Send, ShieldCheck, X } from "lucide-react";
import { useFaults } from "@/lib/faults";
import { sentinelService } from "@/lib/sentinel/services";
import { localAnswer } from "@/lib/sentinel/local-answers";
import { formatTime } from "@/lib/format";
import { MonitorPanel } from "./monitor-panel";
import { AgentActivity } from "./agent-activity";
import { cn } from "@/lib/utils";

interface Msg {
  id: number;
  role: "user" | "sentinel";
  text: string;
  at: string;
  source?: "live" | "demo";
}

const GREETING = "Hello! I'm Sentinel, your autonomous application operations assistant. I continuously monitor your application's health, investigate incidents and help restore services.";
const SUGGESTIONS = [
  "Analyse application health.",
  "Are there any active incidents?",
  "Why are products not loading?",
  "Why is payment failing?",
  "Why is checkout slow?",
  "Show the root cause.",
  "Which AI agents are currently active?",
  "Show recovery history.",
];

export function SentinelChat() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"chat" | "monitor" | "agents">("chat");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const { faults } = useFaults();
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMsgs([{ id: 0, role: "sentinel", text: GREETING, at: new Date().toISOString() }]);
  }, []);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [msgs, typing]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || typing) return;
    setMsgs((m) => [...m, { id: Date.now(), role: "user", text: t, at: new Date().toISOString() }]);
    setInput("");
    setTyping(true);
    let reply: Msg;
    try {
      const r = await sentinelService.chat(t, faults.map((f) => f.id));
      reply = { id: Date.now() + 1, role: "sentinel", text: r.message, at: new Date().toISOString(), source: "live" };
    } catch {
      await new Promise((r) => setTimeout(r, 600));
      reply = { id: Date.now() + 1, role: "sentinel", text: localAnswer(t, faults.map((f) => f.id)), at: new Date().toISOString(), source: "demo" };
    }
    setTyping(false);
    setMsgs((m) => [...m, reply]);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close Sentinel" : "Open Sentinel"}
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-sentinel px-4 py-3 text-sm font-medium text-sentinel-foreground shadow-lg ring-1 ring-sentinel-border transition hover:scale-[1.03]"
      >
        {open ? <X className="size-4" /> : <ShieldCheck className="size-4 text-sentinel-accent" />}
        Sentinel
        {faults.length > 0 && !open && <span className="grid size-5 place-items-center rounded-full bg-destructive text-[10px]">{faults.length}</span>}
      </button>

      <div
        className={cn(
          "fixed bottom-20 right-3 z-50 flex h-[min(640px,calc(100vh-7rem))] w-[calc(100vw-1.5rem)] max-w-md origin-bottom-right flex-col overflow-hidden rounded-xl bg-sentinel text-sentinel-foreground shadow-2xl ring-1 ring-sentinel-border transition-all duration-300 sm:right-5",
          open ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0",
        )}
        role="dialog"
        aria-label="Sentinel assistant"
        aria-hidden={!open}
      >
        <div className="flex items-center gap-3 border-b border-sentinel-border px-4 py-3">
          <span className="grid size-9 place-items-center rounded-lg bg-sentinel-panel"><Bot className="size-5 text-sentinel-accent" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Sentinel</p>
            <p className="flex items-center gap-1.5 text-xs text-sentinel-muted">
              <span className={cn("size-1.5 rounded-full", faults.length ? "bg-warning" : "bg-success")} />
              {faults.length ? `${faults.length} open incident${faults.length > 1 ? "s" : ""}` : "No open incidents"} · Agents idle
            </p>
          </div>
          <Link to="/sentinel" className="text-xs text-sentinel-accent hover:underline" onClick={() => setOpen(false)}>Console</Link>
        </div>
        <div className="flex gap-1 border-b border-sentinel-border px-2 py-1.5 text-xs">
          {([["chat", "Chat", MessageSquare], ["monitor", "Monitoring", Activity], ["agents", "Agents", Bot]] as const).map(([id, label, Icon]) => (
            <button key={id} type="button" onClick={() => setTab(id)} className={cn("flex items-center gap-1.5 rounded-md px-2.5 py-1.5", tab === id ? "bg-sentinel-panel text-sentinel-foreground" : "text-sentinel-muted hover:text-sentinel-foreground")}>
              <Icon className="size-3.5" />{label}
            </button>
          ))}
        </div>

        {tab === "chat" ? (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {msgs.map((m) => (
                <div key={m.id} className={cn("animate-fade-up flex flex-col", m.role === "user" ? "items-end" : "items-start")}>
                  <div className={cn("max-w-[85%] whitespace-pre-line rounded-lg px-3 py-2 text-sm", m.role === "user" ? "bg-sentinel-accent text-sentinel" : "bg-sentinel-panel")}>{m.text}</div>
                  <span className="mt-1 text-[10px] text-sentinel-muted">
                    {formatTime(m.at)}{m.source === "demo" && " · local demo answer"}{m.source === "live" && " · live"}
                  </span>
                </div>
              ))}
              {typing && (
                <div className="flex w-fit gap-1 rounded-lg bg-sentinel-panel px-3 py-3" aria-label="Sentinel is typing">
                  {[0, 1, 2].map((i) => <span key={i} className="animate-typing size-1.5 rounded-full bg-sentinel-muted" style={{ animationDelay: `${i * 150}ms` }} />)}
                </div>
              )}
              {msgs.length <= 1 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} type="button" onClick={() => void send(s)} className="rounded-full border border-sentinel-border px-2.5 py-1 text-xs text-sentinel-muted hover:border-sentinel-accent hover:text-sentinel-foreground">{s}</button>
                  ))}
                </div>
              )}
              <div ref={end} />
            </div>
            <form onSubmit={(e) => { e.preventDefault(); void send(input); }} className="flex gap-2 border-t border-sentinel-border p-3">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Sentinel…" aria-label="Message Sentinel" className="h-10 flex-1 rounded-md border border-sentinel-border bg-sentinel-panel px-3 text-sm outline-hidden placeholder:text-sentinel-muted focus:border-sentinel-accent" />
              <button type="submit" aria-label="Send" disabled={!input.trim() || typing} className="grid size-10 place-items-center rounded-md bg-sentinel-accent text-sentinel disabled:opacity-40"><Send className="size-4" /></button>
            </form>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto p-4">{tab === "monitor" ? <MonitorPanel compact /> : <AgentActivity compact />}</div>
        )}
      </div>
    </>
  );
}
