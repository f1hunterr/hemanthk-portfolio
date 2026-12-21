import { lazy, Suspense } from "react";
import { useSearch } from "wouter";
import { useLayoutEffect } from "react";
import { CaseStudy } from "./CaseStudy";
import { projects } from "@/data/projects";
import { Navbar } from "@/components/layout/Navbar";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Skills } from "@/components/sections/Skills";
import { Projects } from "@/components/sections/Projects";
import { Experience } from "@/components/sections/Experience";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/layout/Footer";
import { ScrollRuler } from "@/components/frame/ScrollRuler";
import { SectionIndex } from "@/components/frame/SectionIndex";

const Guide = lazy(() => import("@/components/guide/Guide"));

export default function Home() {
  const slug = new URLSearchParams(useSearch()).get("project");
  const project = projects.find(p => p.study?.slug === slug);
  useLayoutEffect(() => {
    if (!project && location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    }
  }, [project]);
  if (project) return <CaseStudy project={project} />;

  return (
    <div className="min-h-[100dvh] bg-[var(--bg)] text-[var(--ink)]">
      <div className="ambient-dust" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} style={{
            left: ((i * 37 + 7) % 101) + "%",
            animationDelay: -(i * 7.9) + "s",
            animationDuration: 26 + i % 6 * 4 + "s",
          }} />
        ))}
      </div>
      <Navbar />
      <ScrollRuler />
      <SectionIndex />
      <Suspense fallback={null}><Guide /></Suspense>
      <main>
        {/* The hero runs edge to edge; everything after sits inside the hairline frame */}
        <Hero />
        <div className="frame">
          <About />
          <Skills />
          <Projects />
          <Experience />
          <Contact />
        </div>
      </main>
      <div className="frame">
        <Footer />
      </div>
    </div>
  );
}
