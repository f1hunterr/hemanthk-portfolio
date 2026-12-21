import { useLayoutEffect, useRef } from "react";
import { jumpFromRuler, stopRulerJump } from "./ruler-motion";

const TICKS = Array.from({ length: 101 }, (_, i) => i);
const ZOOM_MS = 260;
const clamp = (p: number) => Math.min(1, Math.max(0, p));
const percent = (p: number) => String(Math.round(p * 100)).padStart(3, "0");

// Roll only changed columns, including the carry at 009 → 010.
function setDigits(columns: HTMLElement[], value: string, previous: string, animate: boolean) {
  const direction = value > previous ? 1 : -1;
  columns.forEach((column, i) => {
    if (previous[i] === value[i]) return;
    const digit = column.lastElementChild as HTMLElement;
    const old = column.firstElementChild as HTMLElement;
    old.textContent = previous[i] ?? "";
    digit.textContent = value[i];
    if (!animate || !previous) return;
    const timing = { duration: 170, easing: "cubic-bezier(.2,.7,.25,1)" };
    old.animate([{ transform: "none" }, { transform: `translateY(${-direction * 100}%)` }], timing);
    digit.animate([{ transform: `translateY(${direction * 100}%)` }, { transform: "none" }], timing);
  });
}

export function ScrollRuler() {
  const rail = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const needle = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const area = rail.current!;
    const scale = track.current!;
    const marker = needle.current!;
    const ghost = preview.current!;
    const digits = Array.from(marker.querySelectorAll("b"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = "";
    let start = 0;
    let from = 0;
    let zoom = 0;
    let pointer: number | null = null;
    let dragging = false;

    function draw(time: number) {
      frame = 0;
      const { height, top } = area.getBoundingClientRect();
      if (!height) return;
      const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      const progress = max ? clamp(scrollY / max) : 0;
      const overview = pointer !== null || area.matches(":focus-visible") || reduced.matches;
      const t = reduced.matches ? 1 : clamp((time - start) / ZOOM_MS);
      zoom = from + (Number(overview) - from) * (1 - (1 - t) ** 3);
      if (t < 1 && zoom !== Number(overview)) requestDraw();

      // At rest the scale moves one pixel per document pixel. On hover,
      // compress it to a full-page map, keeping the current tick under the needle.
      const extra = max * (1 - zoom);
      scale.style.height = height + extra + "px";
      scale.style.transform = `translate3d(0,${-progress * extra}px,0)`;
      scale.style.setProperty("--fine-opacity", String(1 - zoom));
      scale.dataset.overview = String(zoom > .68);
      marker.style.transform = `translate3d(0,${height * progress}px,0)`;
      const value = percent(progress);
      if (last !== value) {
        setDigits(digits, value, last, !reduced.matches);
        last = value;
        area.setAttribute("aria-valuenow", String(Number(value)));
      }

      ghost.hidden = pointer === null;
      if (pointer !== null) {
        const destination = clamp((pointer - top) / height);
        ghost.style.transform = `translate3d(0,${height * destination}px,0)`;
        ghost.dataset.above = String(destination < progress);
        ghost.firstElementChild!.textContent = percent(destination) + "%";
      }
    }

    function requestDraw() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function changeMode() {
      from = zoom;
      start = performance.now();
      requestDraw();
    }
    function move(e: PointerEvent) {
      if (pointer === null) changeMode();
      pointer = e.clientY;
      if (dragging) seek(e.clientY, true);
      requestDraw();
    }
    function leave() {
      if (dragging) return;
      pointer = null;
      changeMode();
    }
    function seek(y: number, instant: boolean) {
      const r = area.getBoundingClientRect();
      const top = clamp((y - r.top) / r.height) * (document.documentElement.scrollHeight - innerHeight);
      if (instant) window.scrollTo({ top, behavior: "instant" });
      else jumpFromRuler(top);
    }
    let downY: number | null = null;
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      area.setPointerCapture(e.pointerId);
      downY = e.clientY;
      move(e);
    }
    function drag(e: PointerEvent) {
      if (downY !== null && Math.abs(e.clientY - downY) > 3) dragging = true;
      move(e);
    }
    function up(e: PointerEvent) {
      if (downY !== null) seek(e.clientY, dragging);
      downY = null;
      dragging = false;
      if (e.pointerType !== "mouse") leave();
    }
    function cancel() { dragging = false; downY = null; leave(); }
    function keydown(e: KeyboardEvent) {
      const max = document.documentElement.scrollHeight - innerHeight;
      const targets: Record<string, number> = {
        Home: 0, End: max, ArrowUp: scrollY - max / 100, ArrowDown: scrollY + max / 100,
        ArrowLeft: scrollY - max / 100, ArrowRight: scrollY + max / 100,
        PageUp: scrollY - innerHeight, PageDown: scrollY + innerHeight,
      };
      if (!Object.hasOwn(targets, e.key)) return;
      e.preventDefault();
      window.scrollTo({ top: targets[e.key], behavior: "instant" });
    }

    const observer = new ResizeObserver(requestDraw);
    observer.observe(document.body);
    observer.observe(area);
    window.addEventListener("scroll", requestDraw, { passive: true });
    reduced.addEventListener("change", changeMode);
    area.addEventListener("pointermove", drag);
    area.addEventListener("pointerleave", leave);
    area.addEventListener("pointerdown", down);
    area.addEventListener("pointerup", up);
    area.addEventListener("pointercancel", cancel);
    area.addEventListener("focus", changeMode);
    area.addEventListener("blur", changeMode);
    area.addEventListener("keydown", keydown);
    draw(performance.now());
    return () => {
      stopRulerJump();
      observer.disconnect();
      window.removeEventListener("scroll", requestDraw);
      reduced.removeEventListener("change", changeMode);
      area.removeEventListener("pointermove", drag);
      area.removeEventListener("pointerleave", leave);
      area.removeEventListener("pointerdown", down);
      area.removeEventListener("pointerup", up);
      area.removeEventListener("pointercancel", cancel);
      area.removeEventListener("focus", changeMode);
      area.removeEventListener("blur", changeMode);
      area.removeEventListener("keydown", keydown);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="scroll-ruler">
      <div ref={rail} className="scroll-ruler-rail" role="slider" tabIndex={0}
        aria-label="Page position" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
        <div className="ruler-track" ref={track} aria-hidden="true">
          {TICKS.map(v => (
            <div key={v} className={`scroll-ruler-tick${v % 5 === 0 ? " major" : ""}`} style={{ top: v + "%" }}>
              {v % 5 === 0 && <span>{v}</span>}
            </div>
          ))}
        </div>
        <div ref={needle} className="scroll-ruler-marker" aria-hidden="true">
          <span>{[0,1,2].map(i => <b key={i}><i /><i /></b>)}%</span>
        </div>
        <div ref={preview} className="ruler-preview" hidden aria-hidden="true"><span /></div>
      </div>
    </div>
  );
}
