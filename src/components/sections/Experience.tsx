import { Section, SectionIntro, Reveal } from "@/components/frame/Section";

const previousRoles = [
  {
    title: "IT Administrator",
    company: "Coequal Services",
    summary: "Led client upgrades, diagnosed network bottlenecks and wrote support playbooks.",
    period: "Jan 2023 – Sep 2023",
    location: "Bangalore, India",
  },
  {
    title: "Office Administrator",
    company: "Mipl Global",
    period: "2021 – 2022",
    location: "Bangalore, India",
  },
  {
    title: "Office Administrator",
    company: "Olympus Medical Systems India Pvt Ltd",
    period: "2019 – 2021",
    location: "Bangalore, India",
  },
  {
    title: "Field Representative",
    company: "HBS (Halcyon Business Solutions)",
    period: "2018 – 2019",
    location: "Bangalore, India",
  },
];

const education = [
  {
    degree: "ITI Diploma in Electronics",
    institution: "ITI",
    period: "2016 – 2017",
  },
  {
    degree: "High School Diploma",
    institution: "St Patrick's Boys High School",
    period: "2015 – 2016",
  },
];

export function Experience() {
  return (
    <Section id="experience" index="04" label="Experience" meta="Current role + previous">
      <SectionIntro
        title={<>From support to <em>IT leadership.</em></>}
      />

      {/* Current role */}
      <div className="border-t border-[var(--line)] px-5 md:px-10 py-10 md:py-12 bg-[var(--bg-raised)]">
        <Reveal>
          <p className="mono-label text-[var(--muted)] flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-2 text-[var(--ok)]">
              <span className="h-2 w-2 rounded-full bg-[var(--ok)]" /> Current
            </span>
            <span className="text-[var(--faint)]">·</span> House of Blue Beans (HOBB)
            <span className="text-[var(--faint)]">·</span> Bangalore, India
            <span className="text-[var(--faint)]">·</span> Oct 2024 – Present
          </p>
          <h3 className="mt-5 text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.08] tracking-[-0.03em] max-w-[22ch]">
            Manager - IT, Production Automation &amp; Infrastructure
          </h3>
          <p className="mt-1 text-sm text-[var(--muted)]">Desktop Support Engineer via AaptTeknoUS, Oct 2024 – Apr 2026 · then Manager</p>
          <ul className="mt-6 max-w-3xl list-disc pl-5 space-y-3 text-[var(--muted)] leading-relaxed">
            <li>I run IT for 200+ workstations and servers and provide VPN access for 100+ remote employees and freelancers.</li>
            <li>I built the Unreal Engine render farm and automated Blender batches so artists can submit work without setting up each render PC.</li>
            <li>I connected GLPI to Slack through n8n so the team receives ticket alerts and daily reports automatically.</li>
            <li>I plan upgrades with production and design leads, manage vendors, and oversee shared storage and backups.</li>
          </ul>
        </Reveal>
      </div>

      {/* Previous roles */}
      <div className="cell-strip mono-label">
        <span>Previous experience</span>
        <span className="text-[var(--faint)]">{String(previousRoles.length).padStart(2, "0")} roles</span>
      </div>
      <div className="hairgrid border-t-0">
        {previousRoles.map((role) => (
          <div key={role.company} className="grid md:grid-cols-[200px_1fr] gap-x-10 gap-y-1 px-5 md:px-10 py-4">
            <div className="mono-label text-[var(--muted)] pt-[6px]">{role.period}</div>
            <Reveal>
              <h4 className="text-xl tracking-[-0.02em]">{role.title}</h4>
              <p className="mt-1 text-[var(--muted)]">
                {role.company} <span className="text-[var(--faint)]">·</span> {role.location}
              </p>
              {role.summary && <p className="mt-2">{role.summary}</p>}
            </Reveal>
          </div>
        ))}
      </div>

      {/* Education */}
      <div className="cell-strip mono-label">
        <span>Education</span>
        <span className="text-[var(--faint)]">{String(education.length).padStart(2, "0")}</span>
      </div>
      <div className="hairgrid border-t-0">
        {education.map((edu) => (
          <div key={edu.degree} className="grid md:grid-cols-[200px_1fr] gap-x-10 gap-y-1 px-5 md:px-10 py-6">
            <div className="mono-label text-[var(--muted)] pt-[5px]">{edu.period}</div>
            <div>
              <h4 className="text-lg tracking-[-0.02em]">{edu.degree}</h4>
              <p className="text-[var(--muted)]">{edu.institution}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
