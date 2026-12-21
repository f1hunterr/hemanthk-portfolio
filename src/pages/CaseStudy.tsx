import { useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Project } from "@/data/projects";

export function CaseStudy({ project }: { project: Project }) {
  const { study } = project;
  useEffect(() => {
    const previous = document.title;
    document.title = `${project.title} | Hemanth K`;
    return () => { document.title = previous; };
  }, [project.title]);
  if (!study) return null;

  return (
    <main className="frame min-h-screen">
      <nav className="cell-strip mono-label">
        <a href="./#projects" className="inline-flex items-center gap-2 py-2"><ArrowLeft size={16} /> All projects</a>
        <span>Hemanth K</span>
      </nav>
      <article className="mx-auto max-w-5xl px-5 md:px-10 py-14 md:py-20">
        <header className="study-intro">
          <p className="mono-label text-[var(--accent-ink)]">Case study / {project.category}</p>
          <h1 tabIndex={-1} className="headline mt-5 text-[clamp(2.2rem,5vw,4.5rem)]">{project.title}</h1>
          <p className="lede mt-6 max-w-3xl">{study.summary}</p>
        </header>
        <div className="mt-10 hairgrid md:grid-cols-2">
          <section className="p-6">
            <h2 className="mono-label mb-3">The problem</h2>
            <p className="leading-relaxed">{project.problem}</p>
          </section>
          <section className="p-6">
            <h2 className="mono-label mb-3">The result</h2>
            <p className="leading-relaxed">{project.result}</p>
          </section>
        </div>
        <h2 className="mt-12 mb-5 text-2xl">How it works</h2>
        <ol className="grid md:grid-cols-4 gap-7">
          {study.steps.map(([name, detail], i) => (
            <li key={name} className="relative border border-[var(--line-strong)] p-4">
              <span className="mono-label text-[var(--accent-ink)]">0{i + 1}</span>
              <h3 className="mt-2 text-lg">{name}</h3>
              <p className="text-sm text-[var(--muted)]">{detail}</p>
              {i < study.steps.length - 1 && <ArrowRight aria-hidden size={18} className="absolute left-1/2 -bottom-6 rotate-90 md:rotate-0 md:left-auto md:-right-6 md:top-1/2" />}
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-3xl text-lg leading-relaxed">{study.decision}</p>
        {study.screenshot && (
          <figure className="mt-8">
            <a href={study.screenshot.src}><img src={study.screenshot.src} width="1440" height="760" alt="Unreal Render Farm queue showing two shots at 40% progress" /></a>
            <figcaption className="mt-3 text-sm text-[var(--muted)]">{study.screenshot.caption}</figcaption>
          </figure>
        )}
        <p className="mono-label my-10 text-[var(--muted)]">{project.tags.join(" / ")}</p>
        <a href="./#contact" className="btn btn-solid">Get in touch <ArrowRight size={16} /></a>
      </article>
    </main>
  );
}
