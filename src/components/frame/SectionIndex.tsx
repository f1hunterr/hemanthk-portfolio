import { useLayoutEffect, useRef } from "react";
import { SECTIONS, useActiveSection, scrollToSection } from "@/hooks/use-active-section";

// Each label has a reserved slot in both stacks. The space between stacks
// maps to the viewport, so a section top carries its label up or down the rail.
export function SectionIndex() {
  const active = useActiveSection();
  const rail = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const nav = rail.current!;
    const buttons = Array.from(nav.querySelectorAll("button"));
    const sections = SECTIONS.map(({ id }) => document.getElementById(id)!);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function update() {
      frame = 0;
      if (!nav.clientHeight) return;
      const row = Math.min(38, nav.clientHeight / sections.length);
      const travel = nav.clientHeight - row * sections.length;
      const tops = sections.map(section => section.getBoundingClientRect().top);
      const range = Math.max(1, innerHeight - 120);
      buttons.forEach((button, i) => {
        const progress = Math.min(1, Math.max(0, (tops[i] - 120) / range));
        const y = i * row + (reduced.matches ? 0 : travel * progress);
        button.style.transform = `translateY(${Math.round(y)}px)`;
        button.style.height = row + "px";
      });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(nav);
    sections.forEach(el => observer.observe(el));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <nav ref={rail} className="section-index" aria-label="Section index">
      {SECTIONS.map(({ id, label }) => (
        <button key={id} className="section-index-item display-wide"
          onClick={() => scrollToSection(id)} aria-current={active === id ? "location" : undefined}>
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
