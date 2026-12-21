import { magnetic } from "@/lib/magnetic";
import { flushSync } from "react-dom";
import type { MouseEvent } from "react";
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
import { projects, archive, selected, projectId, type Project } from "@/data/projects";
import { ProjectArt, ProjectDirectory, TechTags, accent } from "./ProjectArt";

// Loaded on demand: most visitors never open the game, so keep it out of the main bundle
const NetworkDefenseGame = lazy(() =>
  import("@/components/game/NetworkDefenseGame").then((m) => ({ default: m.NetworkDefenseGame }))
);

// Keep real links for direct loads, modified clicks and browsers without view transitions.
function openStudy(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const card = event.currentTarget.closest("article");
  if (!card) return;
  event.preventDefault();
  const url = event.currentTarget.href;
  card.style.viewTransitionName = "study-panel";
  document.startViewTransition(() => {
    // Wouter subscribes to history changes. Commit the new layout before the second snapshot.
    flushSync(() => history.pushState(null, "", url));
    window.scrollTo({ top: 0, behavior: "instant" });
    document.querySelector<HTMLElement>(".study-intro h1")?.focus({ preventScroll: true });
  });
}

export function Projects() {
  const [expanded, setExpanded] = useState(false);
  const [gameOpen, setGameOpen] = useState(false);
  const closeGame = useCallback(() => setGameOpen(false), []);

  function jump(project: Project) {
    if (!project.study) setExpanded(true);
    requestAnimationFrame(() => {
      const id = projectId(project);
      document.getElementById(id)?.focus({ preventScroll: true });
      scrollToSection(id);
    });
  }

  return (
    <Section id="projects" index="03" label="Projects" meta="Selected work">
      <SectionIntro
        title={<>Systems for <em>3D production.</em></>}
      />

      <ProjectDirectory jump={jump} />
      <div className="hairgrid md:grid-cols-2">
        {selected.map((p, idx) => (
          <article
            key={p.title}
            className="project-card relative flex flex-col"
            style={accent(p)}
            tabIndex={-1}
            id={p.study?.slug}
            data-testid={`card-project-${idx}`}
            {...spotlightHandlers}
          >
            <SpotlightGlow />
            {p.featured && <BorderBeam />}
            <div className="cell-strip mono-label">
              <span>{p.category}</span>
              <span className="text-[var(--faint)]">{String(idx + 1).padStart(2, "0")}</span>
            </div>
            <ProjectArt project={p} />
            <Reveal
              delay={(idx % 2) * 0.075}
              className="flex-1 px-5 md:px-8 pt-4 pb-7 flex flex-col"
            >
              <h3 className="text-2xl leading-[1.15] tracking-[-0.02em]">{p.title}</h3>
              {p.spec && <p className="mt-2 mono-label text-[var(--accent-ink)]">{p.spec}</p>}
              <p className="mt-3 text-[var(--muted)] leading-relaxed">{p.study?.summary}</p>
              <TechTags project={p} />
              <Reveal className="project-demo" delay={0.08}>
                {p.terminal && <div className="mt-6"><Terminal lines={p.terminal} label="Example render farm session" /></div>}
                {p.feed && <AnimatedList items={p.feed} label={p.feedLabel ?? "Example feed"} />}
                {p.diagram && (
                  <div className="mt-6">
                    <BlendFlowDiagram />
                  </div>
                )}
              </Reveal>
              <div className="mt-auto pt-6 flex flex-wrap items-center justify-between gap-4">
                <a {...magnetic} onClick={openStudy} className="btn btn-outline btn-sm" href={`?project=${p.study?.slug}`} aria-label={`Read case study for ${p.title}`}>
                  Read case study <ArrowUpRight size={14} />
                </a>
                {p.ring && <ProgressRing value={p.ring.value} label={p.ring.label} />}
              </div>
            </Reveal>
          </article>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-3 py-8 border-t border-[var(--line)]">
        <button {...magnetic} className="btn btn-solid" aria-expanded={expanded} aria-controls="project-archive" onClick={() => setExpanded(!expanded)}>
          {expanded ? "Show selected projects" : `View all ${projects.length} projects`}
        </button>
        <button {...magnetic} className="btn btn-outline" onClick={() => scrollToSection("contact")}>
          Get in touch <ArrowUpRight size={14} />
        </button>
      </div>
      <div id="project-archive" hidden={!expanded}>
        {expanded && (
          <div className="hairgrid md:grid-cols-2">
            {archive.map((p) => (
              <article key={p.title} id={projectId(p)} tabIndex={-1} style={accent(p)} className="project-card relative pb-6" {...spotlightHandlers}>
                <SpotlightGlow />
                <div className="cell-strip mono-label">{p.category}</div>
                <ProjectArt project={p} />
                <div className="px-5 md:px-8">
                  <h3 className="mt-3 text-xl">{p.title}</h3>
                  <p className="mt-2 text-[var(--muted)] leading-relaxed">{p.description}</p>
                  <TechTags project={p} />
                  {p.files && <div className="mt-4"><FileTree root={p.files} /></div>}
                  <details className="mt-4">
                    <summary className="cursor-pointer mono-label py-2">Project details</summary>
                    <p className="mt-2">{p.problem}</p>
                    <p className="mt-2">{p.result}</p>
                    {p.spec && <p className="mono-label mt-4">{p.spec}</p>}
                  </details>
                  {p.game && <button className="btn btn-solid btn-sm mt-4" onClick={() => setGameOpen(true)}><Play size={12} /> Play game</button>}
                  {p.href && <a className="btn btn-outline btn-sm mt-4" href={p.href} target="_blank" rel="noopener noreferrer">Visit site <ArrowUpRight size={12} /></a>}
                  {p.repo && <a className="btn btn-outline btn-sm mt-4" href={p.repo} target="_blank" rel="noopener noreferrer">View code <ArrowUpRight size={12} /></a>}
                </div>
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
