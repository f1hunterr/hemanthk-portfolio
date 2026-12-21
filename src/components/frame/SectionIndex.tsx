import { useLayoutEffect, useRef } from "react";
import { jumpFromRuler } from "./ruler-motion";
import { NAV_HEIGHT, SECTIONS, useActiveSection } from "@/hooks/use-active-section";

const ROW = 34;
const TURN = .3;
const STAGGER = .11;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
function ease(t: number) {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
}

// Lay out the word along a changing baseline. Advancing one glyph at a time
// keeps letters spaced by their actual widths even halfway through a turn.
function placeWord(letters: HTMLElement[], widths: number[], progress: number, scale: number, row: number) {
  let x = 0;
  let y = 0;
  const points = widths.map((width, i) => {
    const lag = STAGGER * i / (widths.length - 1);
    const enter = ease((1 - progress - lag) / (TURN - STAGGER));
    const leave = ease((progress - STAGGER + lag) / (TURN - STAGGER));
    const turn = enter * leave * Math.PI / 2;
    const dx = Math.cos(turn) * width * scale;
    const dy = -Math.sin(turn) * width * scale;
    const point = { x: x + dx / 2, y: y + dy / 2, turn };
    x += dx;
    y += dy;
    return point;
  });

  const w = Math.max(48, x + 28);
  const h = Math.max(row, -y + 18);
  points.forEach((pt, i) => {
    const left = w - 14 - x + pt.x;
    const top = (h - y) / 2 + pt.y;
    letters[i].style.transform = `translate(${left}px,${top}px) translate(-50%,-50%) rotate(${-pt.turn}rad) scale(${scale})`;
  });
  return { w, h };
}

export function SectionIndex() {
  const active = useActiveSection();
  const rail = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const nav = rail.current!;
    const items = Array.from(nav.querySelectorAll("button")).map((button, i) => ({
      button,
      section: document.getElementById(SECTIONS[i].id)!,
      letters: Array.from(button.querySelectorAll("i")),
      widths: [] as number[],
      last: "",
    }));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let measure = true;
    function update() {
      frame = 0;
      const rect = nav.getBoundingClientRect();
      if (!rect.height) return;
      if (measure) {
        for (const item of items) {
          item.widths = item.letters.map(letter => parseFloat(getComputedStyle(letter).width));
          item.last = "";
        }
        measure = false;
      }
      const row = Math.min(ROW, Math.max(26, (rect.height - 144) / items.length));
      const travel = rect.height - row * items.length;
      const tops = items.map(({ section }) => section.getBoundingClientRect().top);
      const progress = tops.map((top, i) => travel > 0
        ? clamp((top - rect.top - (i + .5) * row) / travel) : 0);
      items.forEach((item, i) => {
        const { button, letters, widths } = item;
        const p = reduced.matches ? 0 : progress[i];
        const next = tops[i + 1] ?? Infinity;
        const emphasis = reduced.matches ? Number(tops[i] <= 120 && next > 120)
          : ease((next - 120) / 140) * ease((1 - p) / TURN);
        const available = Math.min(rect.width - 28, travel + row - 18);
        const maxScale = Math.min(1.82, available / widths.reduce((a, b) => a + b, 0));
        const scale = 1 + (maxScale - 1) * emphasis;
        const key = [p, scale, row, travel].join(",");
        if (item.last === key) return;
        item.last = key;
        const { w, h } = placeWord(letters, widths, p, scale, row);
        const center = (i + .5) * row + travel * p;
        const y = Math.max(i * row, Math.min(center - h / 2, rect.height - (items.length - i - 1) * row - h));
        button.style.width = w + "px";
        button.style.height = h + "px";
        button.style.transform = `translate3d(0,${y}px,0)`;
        button.dataset.phase = p === 1 ? "queued" : p === 0 ? "stacked" : "traveling";
      });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function refresh() { measure = true; schedule(); }
    const observer = new ResizeObserver(refresh);
    observer.observe(nav);
    items.forEach(({ section }) => observer.observe(section));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", refresh);
    reduced.addEventListener("change", refresh);
    document.fonts.addEventListener("loadingdone", refresh);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", refresh);
      reduced.removeEventListener("change", refresh);
      document.fonts.removeEventListener("loadingdone", refresh);
    };
  }, []);

  function jump(id: string) {
    const section = document.getElementById(id);
    if (section) jumpFromRuler(section.getBoundingClientRect().top + scrollY - NAV_HEIGHT);
  }

  return (
    <nav ref={rail} className="section-index" aria-label="Section index">
      {SECTIONS.map(({ id, label }) => (
        <button key={id} className="section-index-item display-wide" aria-label={label}
          onClick={() => jump(id)} aria-current={active === id ? "location" : undefined}>
          <span aria-hidden="true">{Array.from(label, (letter, i) => <i key={i}>{letter}</i>)}</span>
        </button>
      ))}
    </nav>
  );
}
