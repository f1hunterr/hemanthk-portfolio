import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUp, ArrowUpRight, ChevronLeft, ChevronRight, Download, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { useBootDone } from "@/hooks/use-boot-done";
import { scrollToPosition } from "@/hooks/use-active-section";
import { ResumeLink } from "@/components/ResumeLink";
import { answerQuestion, recruiter, type Answer } from "./knowledge";
import "./guide.css";

const tour: Answer[] = [
  { target: "about", title: "Meet Hemanth", text: "Hemanth went from desktop support to managing IT and production automation at House of Blue Beans, a 3D studio in Bangalore." },
  { target: "skills", title: "Inside the studio", text: "He connects workstations, shared storage and remote teams using tools like Proxmox, TrueNAS and WireGuard." },
  { target: "render-farm", title: "One shot, several PCs", text: "The Unreal farm splits a shot at camera cuts, retries failed work on another PC and verifies each frame." },
  { target: "suol", title: "One view of operations", text: "Suol brings Proxmox, TrueNAS and Zabbix into a shared dashboard with four permission levels." },
  { target: "blendflow", title: "Rendering in batches", text: "BlendFlow takes a list of product variations from Google Sheets and runs Blender on the render PCs." },
  { target: "gab", title: "Checks that run unattended", text: "The Gab operations agent runs 11 scheduled jobs. It has completed over 10,000 unattended runs since August 2026." },
  { target: "experience", title: "Managing the fleet", text: "Hemanth manages 200+ systems and provides VPN access to 100+ remote employees and freelancers." },
  { target: "contact", title: "Talk to Hemanth", text: "Have a role or a project in mind? Download his resume or reach out using the contact form." },
];

const key = "hk-guide-seen";
function visit(target: string) {
  const el = document.getElementById(target);
  if (!el) return;
  const rect = el.getBoundingClientRect();
  scrollToPosition(Math.max(0, window.scrollY + rect.top - 65));
}

type Mode = "closed" | "welcome" | "menu" | "tour" | "chat";
type Message = { question?: string; answer: Answer; ai?: boolean };

export default function Guide() {
  const ready = useBootDone();
  const reduced = useReducedMotion();
  const orb = (
    <motion.span aria-hidden="true" className="gab-orb"
      layoutId={reduced ? undefined : "guide-orb"}
      transition={{ type: "spring", stiffness: 420, damping: 37 }} />
  );
  const [mode, setMode] = useState<Mode>("closed");
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voice, setVoice] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const pending = useRef<AbortController | null>(null);
  const current = tour[step];
  const open = mode !== "closed";
  const last = step === tour.length - 1;

  useEffect(() => {
    if (!ready || mode !== "closed" || location.hash || window.scrollY > 80) return;
    try { if (localStorage.getItem(key)) return; } catch { return; }
    const timer = setTimeout(() => {
      if (window.scrollY > 80 || document.hidden || document.querySelector("#mobile-menu")) return;
      try { localStorage.setItem(key, "1"); } catch { return; }
      setMode("welcome");
    }, 1400);
    return () => clearTimeout(timer);
  }, [ready, mode]);

  useEffect(() => {
    if (mode !== "welcome") return;
    const hide = () => {
      if (!panel.current?.matches(":hover, :focus-within")) setMode("closed");
    };
    const timeout = setTimeout(hide, 13000);
    window.addEventListener("scroll", hide, { once: true });
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("scroll", hide);
    };
  }, [mode]);

  function close(restore = true) {
    pending.current?.abort();
    pending.current = null;
    setBusy(false);
    setVoice(false);
    setMode("closed");
    setPlaying(false);
    if (restore) requestAnimationFrame(() => launcher.current?.focus({ preventScroll: true }));
  }

  useEffect(() => {
    if (!open) return;
    if (mode === "menu") panel.current?.focus({ preventScroll: true });
    if (mode === "chat") {
      if (matchMedia("(pointer: fine)").matches) input.current?.focus({ preventScroll: true });
      else panel.current?.focus({ preventScroll: true });
    }
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [mode, open]);

  useEffect(() => {
    if (mode !== "tour") return;
    const target = document.getElementById(current.target);
    target?.classList.add("guide-highlight");
    visit(current.target);
    if (!panel.current?.contains(document.activeElement)) panel.current?.focus({ preventScroll: true });
    return () => target?.classList.remove("guide-highlight");
  }, [mode, current]);

  useEffect(() => {
    if (mode !== "tour" || !playing || last) return;
    const pause = () => { setPlaying(false); setVoice(false); };
    const timer = setTimeout(() => setStep(i => Math.min(i + 1, tour.length - 1)), 12500);
    window.addEventListener("wheel", pause);
    window.addEventListener("touchmove", pause);
    document.addEventListener("visibilitychange", pause);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("wheel", pause);
      window.removeEventListener("touchmove", pause);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [mode, playing, current, last]);

  useEffect(() => {
    if (!voice || mode !== "tour") return;
    const speech = new SpeechSynthesisUtterance(current.text);
    speech.lang = "en-IN";
    const local = speechSynthesis.getVoices().find(v => v.localService && v.lang.startsWith("en"));
    if (local) speech.voice = local;
    speechSynthesis.speak(speech);
    return () => speechSynthesis.cancel();
  }, [voice, mode, current]);

  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [mode, messages, busy]);

  async function ask(q: string) {
    const clean = q.trim();
    if (!clean || busy) return;
    if (/^(?:start |take |show me )?(?:a |the )?(?:quick )?tour[.!?]*$/i.test(clean)) {
      setQuestion("");
      start(0);
      return;
    }
    setQuestion("");
    setBusy(true);
    setMode("chat");
    const controller = new AbortController();
    pending.current = controller;
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const result = await answerQuestion(clean, controller.signal);
      if (pending.current === controller) setMessages(m => [...m.slice(-9), { question: clean, ...result }]);
    } finally {
      clearTimeout(timeout);
      if (pending.current === controller) setBusy(false);
    }
  }

  function start(index: number) {
    setStep(index);
    setMode("tour");
    setPlaying(false);
  }

  function go(target: string) {
    close(false);
    if (target.startsWith("archive-")) {
      document.querySelector<HTMLButtonElement>('[aria-controls="project-archive"][aria-expanded="false"]')?.click();
    }
    requestAnimationFrame(() => visit(target));
  }

  if (!ready) return null;
  return (
    <aside className="guide" aria-label="Portfolio guide" data-mode={mode}>
      {!open ? (
        <motion.button
          whileHover={reduced ? undefined : { y: -2 }}
          whileTap={reduced ? undefined : { scale: .96, y: 0 }}
          transition={{ type: "spring", stiffness: 540, damping: 34 }}
          ref={launcher} className="guide-launch" aria-label="Open Gab, portfolio guide" onClick={() => {
            try { localStorage.setItem(key, "1"); } catch { /* The launcher works without storage. */ }
            setMode("menu");
          }}>
          {orb}<span>Ask Gab</span>
        </motion.button>
      ) : (
        <div ref={panel} className="guide-panel" tabIndex={-1} role="region" aria-label="Gab" data-thinking={busy}>
          <header>
            {orb}
            <strong>Gab</strong>
            <span className="mono-label">{mode === "tour" ? `Tour / 0${step + 1} of ${String(tour.length).padStart(2, "0")}` : "Portfolio guide"}</span>
            {mode !== "welcome" && mode !== "menu" && (
              <button onClick={() => { setMode("menu"); setVoice(false); setPlaying(false); }} className="guide-menu">Menu</button>
            )}
            <button className="guide-icon" aria-label="Close Gab" onClick={() => close()}><X size={17} /></button>
          </header>

          {mode === "welcome" && (
            <div className="guide-body">
              <p>First time here? I can show you what Hemanth builds.</p>
              <div className="guide-row">
                <button className="guide-primary" onClick={() => start(0)}>Take a tour <ChevronRight /></button>
                <button onClick={() => setMode("menu")}>Ask Gab <ArrowUpRight /></button>
              </div>
            </div>
          )}

          {mode === "menu" && (
            <div className="guide-body">
              <h2>Where would you like to start?</h2>
              <div className="guide-options">
                <button onClick={() => start(0)}>Take a quick tour <ChevronRight /></button>
                <button onClick={() => start(2)}>Explore projects <ChevronRight /></button>
                <button onClick={() => { setMessages(m => [...m.slice(-9), { answer: recruiter }]); setMode("chat"); }}>I’m a recruiter <ChevronRight /></button>
                <button onClick={() => setMode("chat")}>Ask about Hemanth <ArrowUpRight /></button>
              </div>
            </div>
          )}

          {mode === "tour" && (
            <div className="guide-body">
              <div className="guide-progress"><span style={{ width: (step + 1) / tour.length * 100 + "%" }} /></div>
              <div aria-live="polite"><h2>{current.title}</h2><p>{current.text}</p></div>
              {last && <ResumeLink className="guide-link"><Download /> Download resume</ResumeLink>}
              <div className="guide-row">
                <button className="guide-icon" disabled={!step} aria-label="Previous stop" onClick={() => setStep(step - 1)}><ChevronLeft /></button>
                {!last && <button className="guide-icon" aria-label={playing ? "Pause tour" : "Play tour"} onClick={() => { if (playing) setVoice(false); setPlaying(!playing); }}>{playing ? <Pause /> : <Play />}</button>}
                {"speechSynthesis" in window && <button className="guide-icon" aria-pressed={voice} aria-label={voice ? "Mute narration" : "Read stops aloud"} onClick={() => setVoice(!voice)}>{voice ? <Volume2 /> : <VolumeX />}</button>}
                <button onClick={() => close()}>Exit</button>
                <button className="guide-primary" onClick={() => last ? close() : setStep(step + 1)}>{last ? "Finish" : "Next"} <ChevronRight /></button>
              </div>
            </div>
          )}

          {mode === "chat" && (
            <>
              <div className="guide-log" ref={log} role="log" aria-label="Conversation" aria-busy={busy}>
                {!messages.length && !busy && <>
                  <p>Ask about Hemanth’s skills, projects or experience.</p>
                  {["How many systems does he manage?", "What automation tools has he built?", "Does he use Proxmox?"].map(q =>
                    <button className="guide-suggestion" key={q} onClick={() => ask(q)}>{q}</button>)}
                </>}
                {messages.map(({ question, answer, ai }, i) => (
                  <div key={i}>
                    {question && <p className="guide-question">{question}</p>}
                    <div className="guide-reply">
                      <strong>{answer.title}</strong><p>{answer.text}</p>
                      {answer.target !== "resume" && <button className="guide-link" onClick={() => go(answer.target)}>Show on page <ArrowDown /></button>}
                      {(answer.target === "resume" || !question) && <ResumeLink className="guide-link"><Download /> Resume PDF</ResumeLink>}
                      {ai && <small>Matched by on-device AI</small>}
                    </div>
                  </div>
                ))}
                {busy && <p role="status">Checking the portfolio…</p>}
              </div>
              <form onSubmit={e => { e.preventDefault(); ask(question); }}>
                <input ref={input} aria-label="Ask Gab" placeholder="Ask about Hemanth…" maxLength={300} value={question} onChange={e => setQuestion(e.target.value)} />
                <button className="guide-icon guide-primary" aria-label="Ask question" disabled={busy || !question.trim()}><ArrowUp /></button>
              </form>
              <small>Local portfolio search · On-device AI when available</small>
            </>
          )}
        </div>
      )}
    </aside>
  );
}
