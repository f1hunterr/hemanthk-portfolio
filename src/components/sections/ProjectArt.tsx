import { useRef, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { projects, type Project } from "@/data/projects";
import "./projects.css";

export const accent = (p: Project) => ({ "--project": p.mark.color } as CSSProperties);

export function ProjectMark({ project }: { project: Project }) {
  return (
    <span className="project-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={project.mark.path} />
      </svg>
    </span>
  );
}

export function ProjectDirectory({ jump }: { jump: (project: Project) => void }) {
  const list = useRef<HTMLDivElement>(null);
  const move = (direction: number) => {
    const el = list.current!;
    el.scrollBy({ left: direction * el.clientWidth * .84, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  return (
    <nav aria-label="Project directory" className="directory">
      <div className="cell-strip mono-label">
        <span>Project directory / {projects.length}</span>
        <div className="directory-arrows">
          <button aria-label="Previous projects" onClick={() => move(-1)}><ArrowLeft size={16} /></button>
          <button aria-label="More projects" onClick={() => move(1)}><ArrowRight size={16} /></button>
        </div>
        <span className="hidden md:inline">Jump to a project</span>
      </div>
      <div className="directory-list" ref={list}>
        {projects.map(p => (
          <button key={p.mark.id} style={accent(p)} onClick={() => jump(p)} aria-label={`Jump to ${p.title}`}>
            <ProjectMark project={p} />
            <span>{p.mark.name}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

// Original schematics, separate from screenshots of the actual tools.
function Blueprint({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 480 160" className="art-drawing" fill="none" stroke="currentColor" aria-hidden="true">
      <g opacity=".42" strokeDasharray="3 5">
        <path d="M0 80h480M240 0v160M83 0v160M397 0v160" />
        <circle cx="240" cy="80" r="65" />
        <circle cx="240" cy="80" r="104" />
      </g>
      {id === "suol" ? (
        <g strokeWidth="1.6">
          {[70, 160, 320, 410].map((x,i) => (
            <g key={x}>
              <path d={`M${x} 80v${i % 2 ? -31 : 31}H240V80`} strokeDasharray="5 3" />
              <rect x={x-23} y="62" width="46" height="36" rx="4" fill="var(--plate)" />
              <path d={`M${x-15} 72h30m-30 8h30m-30 8h16`} />
            </g>
          ))}
          <rect x="206" y="46" width="68" height="68" rx="12" fill="var(--plate)" />
          <path d="M215 82h11l7-17 11 32 8-20 4 5h9" strokeWidth="3" />
        </g>
      ) : id === "blend" ? (
        <g strokeWidth="1.4">
          {[0,1,2].map(i => (
            <g key={i} transform={`translate(${117+i*123},80) scale(${i === 1 ? 1.17 : .8})`}>
              <path d="M-47-25 0-51 47-25V25L0 51-47 25Z" fill="var(--plate)" />
              <path d="M-47-25 0 1 47-25 0-51Z" fill="currentColor" fillOpacity={.08+i*.14} />
              <path d="M0 1v50l47-26v-50Z" fill="currentColor" fillOpacity={.15+i*.18} />
              {i < 2 && <path d="M-23-38 23-12v50M23-38-23-12v50M-47 0 0 26 47 0" />}
              {i === 0 && <path d="M-47 25 0-1 47 25M0-51v50" strokeDasharray="4 3" />}
            </g>
          ))}
        </g>
      ) : (
        <g transform="translate(240 80)">
          {[0, 60, 120].map(a => <ellipse key={a} rx="100" ry="34" transform={`rotate(${a}) scale(1 .68)`} />)}
          {[0,1,2,3,4,5,6,7].map(i => (
            <g key={i} transform={`rotate(${i*45})`}>
              <path d="M20 0h40" strokeDasharray="2 3" />
              <circle cx="60" r="4" fill="currentColor" />
            </g>
          ))}
          <circle r="20" fill="var(--plate)" /><circle r="10" fill="currentColor" />
        </g>
      )}
      <path d="M18 24v-9h9M453 15h9v9M18 136v9h9M453 145h9v-9" />
    </svg>
  );
}

export function ProjectArt({ project: p }: { project: Project }) {
  const screenshot = p.study?.screenshot?.src ?? (p.game ? "network-defense.png" : p.files ? "studio-copy.png" : undefined);
  const preview = screenshot || p.study;
  return (
    <>
      {preview && (
        <div className="project-plate">
          {screenshot ? (
            <a href={import.meta.env.BASE_URL + screenshot} target="_blank" rel="noopener noreferrer" aria-label={`View full screenshot of ${p.title}`}>
              <img loading="lazy" src={import.meta.env.BASE_URL + screenshot} alt={`${p.mark.name} screenshot`} />
            </a>
          ) : <Blueprint id={p.mark.id} />}
        </div>
      )}
      <div className={`project-stamp${preview ? " has-preview" : ""}`}>
        <ProjectMark project={p} />
        <span className="project-status mono-label">{p.mark.status}</span>
      </div>
    </>
  );
}

export function TechTags({ project }: { project: Project }) {
  return <ul className="project-tags" aria-label="Technologies">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>;
}
