import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { HyperText } from "@/components/magic/HyperText";

/** A framed page section: "+" marks on the frame, then a "01 / LABEL ····· meta" tag row. */
export function Section({
  id,
  index,
  label,
  meta,
  children,
}: {
  id: string;
  index: string;
  label: string;
  meta?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="relative cross-top border-t border-[var(--line)] scroll-mt-12" data-section={label}>
      <div className="h-[42px] flex items-center justify-between gap-4 px-5 md:px-10 border-b border-[var(--line)] mono-label text-[var(--muted)]">
        <HyperText text={`${index} / ${label}`} />
        {meta && <span className="hidden sm:inline truncate">{meta}</span>}
      </div>
      {children}
    </section>
  );
}

/** Headline + lede block at the top of a section. Pass the italic word as <em>. */
export function SectionIntro({ title, lede }: { title: ReactNode; lede?: ReactNode }) {
  return (
    <div className="relative px-5 md:px-10 pt-14 pb-14 md:pt-20 md:pb-20">
      {/* Drafting-paper dots, after Magic UI's Dot Pattern (MIT, magicui.design); decoration only */}
      <div className="dot-pattern" data-dot-pattern aria-hidden="true" />
      <ScrubIn>
        <h2 className="headline max-w-[16ch]">{title}</h2>
      </ScrubIn>
      {lede && (
        <Reveal delay={0.1}>
          <p className="lede mt-6 max-w-[38rem]">{lede}</p>
        </Reveal>
      )}
    </div>
  );
}

/** Subtle fade-up on first scroll into view (framer-motion honours reduced motion via MotionConfig). */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      data-reveal=""
      onViewportEnter={entry => entry?.target.classList.add("is-sharp")}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: reduced ? 0 : 0.62, delay: reduced ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-linked entrance: slides in from the left as it rises into view, tied to the scroll
 * position rather than played once, so it reverses when scrolling back up.
 */
export function ScrubIn({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 55%"] });
  // Smaller travel on phones so the headline never starts past the screen edge
  const travel = typeof window !== "undefined" && window.innerWidth < 640 ? -12 : -32;
  const x = useTransform(scrollYProgress, v => travel * (1 - v) ** 3);
  // Starts at 0.5, not lower: even mid-slide the headline keeps 3.9:1 contrast (large text needs 3)
  const opacity = useTransform(scrollYProgress, [0, 1], [0.5, 1]);

  return (
    <motion.div ref={ref} className={className} style={reduceMotion ? undefined : { x, opacity }}>
      {children}
    </motion.div>
  );
}
