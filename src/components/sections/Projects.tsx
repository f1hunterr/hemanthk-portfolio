import { lazy, Suspense, useCallback, useState } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import { Section, SectionIntro, Reveal } from "@/components/frame/Section";
import { BorderBeam } from "@/components/magic/BorderBeam";
import { AnimatedList } from "@/components/magic/AnimatedList";
import { Terminal } from "@/components/magic/Terminal";
import { ProgressRing } from "@/components/magic/ProgressRing";
import { BlendFlowDiagram } from "@/components/magic/BlendFlowDiagram";
import { SpotlightGlow, spotlightHandlers } from "@/components/magic/Spotlight";
import { FileTree } from "@/components/magic/FileTree";
import { scrollToSection } from "@/hooks/use-active-section";
import { projects } from "@/data/projects";

// Loaded on demand: most visitors never open the game, so keep it out of the main bundle
const NetworkDefenseGame = lazy(() =>
  import("@/components/game/NetworkDefenseGame").then((m) => ({ default: m.NetworkDefenseGame }))
);

export function Projects() {
  const [expanded, setExpanded] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const closeGame = useCallback(() => setGameOpen(false), []);

  return (
    <Section id="projects" index="03" label="Projects" meta="Selected work">
      <SectionIntro
        title={<>Systems for <em>3D production.</em></>}
      />

      <div className="hairgrid md:grid-cols-2">
        {projects.filter(p => p.study).map((p, idx) => (
          <article
            key={p.title}
            className="relative flex flex-col hover:bg-[var(--bg-raised)]"
            data-testid={`card-project-${idx}`}
            {...spotlightHandlers}
          >
            <SpotlightGlow />
            {p.featured && <BorderBeam />}
            <div className="cell-strip mono-label">
              <span>{p.category}</span>
              <span className="text-[var(--faint)]">{String(idx + 1).padStart(2, "0")}</span>
            </div>
            <Reveal
              delay={(idx % 3) * 0.06}
              className="flex-1 px-5 md:px-8 py-8 flex flex-col"
            >
              <h3 className="text-2xl leading-[1.15] tracking-[-0.02em]">{p.title}</h3>
              {p.spec && <p className="mt-2 mono-label text-[var(--accent-ink)]">{p.spec}</p>}
              <p className="mt-3 text-[var(--muted)] leading-relaxed">{p.study?.summary}</p>
              {p.terminal && <div className="mt-6"><Terminal lines={p.terminal} label="Example render farm session" /></div>}
              {p.feed && <AnimatedList items={p.feed} label={p.feedLabel ?? "Example feed"} />}
              {p.diagram && (
                <div className="mt-6">
                  <BlendFlowDiagram />
                </div>
              )}
              <div className="mt-auto pt-6 flex flex-wrap items-center justify-between gap-4">
                <a className="btn btn-outline btn-sm" href={`?project=${p.study?.slug}`} aria-label={`Read case study for ${p.title}`}>
                  Read case study <ArrowUpRight size={14} />
                </a>
                {p.ring && <ProgressRing value={p.ring.value} label={p.ring.label} />}
              </div>
            </Reveal>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-3 py-8 border-t border-[var(--line)]">
        <button className="btn btn-solid" aria-expanded={expanded} aria-controls="project-archive" onClick={() => setExpanded(!expanded)}>
          {expanded ? "Show selected projects" : `View all ${projects.length} projects`}
        </button>
        <button className="btn btn-outline" onClick={() => scrollToSection("contact")}>
          Get in touch <ArrowUpRight size={14} />
        </button>
      </div>
      <div id="project-archive" hidden={!expanded}>
        {expanded && (
          <div className="hairgrid md:grid-cols-2">
            {projects.filter(p => !p.study).map(p => (
              <article key={p.title} className="relative px-5 md:px-8 py-7" {...spotlightHandlers}>
                <SpotlightGlow />
                <p className="mono-label text-[var(--muted)]">{p.category}</p>
                <h3 className="mt-3 text-xl">{p.title}</h3>
                <p className="mt-2 text-[var(--muted)] leading-relaxed">{p.description}</p>
                {p.files && <div className="mt-4"><FileTree root={p.files} /></div>}
                <details className="mt-4">
                  <summary className="cursor-pointer mono-label py-2">Project details</summary>
                  <p className="mt-2">{p.problem}</p>
                  <p className="mt-2">{p.result}</p>
                  <p className="mono-label mt-4">{p.spec ?? p.tags.join(" / ")}</p>
                </details>
                {p.game && <button className="btn btn-solid btn-sm mt-4" onClick={() => setGameOpen(true)}><Play size={12} /> Play game</button>}
                {p.href && <a className="btn btn-outline btn-sm mt-4" href={p.href} target="_blank" rel="noopener noreferrer">Visit site <ArrowUpRight size={12} /></a>}
                {p.repo && <a className="btn btn-outline btn-sm mt-4" href={p.repo} target="_blank" rel="noopener noreferrer">View code <ArrowUpRight size={12} /></a>}
              </article>
            ))}
          </div>
        )}
      </div>

      {gameOpen && (
        <Suspense fallback={null}>
          <NetworkDefenseGame onClose={closeGame} />
        </Suspense>
      )}
    </Section>
  );
}
