import { Section, Reveal, ScrubIn } from "@/components/frame/Section";

const FACTS = [
  { label: "Role", value: "Manager - IT, Production Automation & Infrastructure" },
  { label: "Company", value: "House of Blue Beans (HOBB)" },
  { label: "Location", value: "Hennur, Bangalore, Karnataka" },
  { label: "Experience", value: "6+ Years" },
  { label: "Email", value: "Hemanth2608@hotmail.com" },
  { label: "Phone", value: "+91 80884 61724" },
  { label: "Systems", value: "200+ Managed" },
  { label: "Languages", value: "English, Tamil, Kannada, Hindi, Telugu" },
];

export function About() {
  return (
    <Section id="about" index="01" label="About" meta="House of Blue Beans · Bangalore">
      {/* Headline, story and portrait */}
      <div className="grid lg:grid-cols-[1fr_auto] gap-12 px-5 md:px-10 pt-14 pb-14 md:pt-20 md:pb-20">
        <Reveal>
          <ScrubIn>
            <h2 className="headline max-w-[14ch]">
              Systems-first. <em>Always</em> on.
            </h2>
          </ScrubIn>
          <p className="lede mt-6 max-w-[38rem]">
            I started in desktop support at House of Blue Beans. Today I manage the infrastructure behind the studio’s 3D work.
          </p>
          <p className="mt-5 max-w-[38rem] text-[var(--muted)] leading-relaxed">
            My work follows a shot from an artist’s workstation to the render farm and shared storage. I build tools to handle the repetitive parts, from assigning render jobs to checking that every frame made it to disk.
          </p>
        </Reveal>

        <Reveal delay={0.1} className="lg:pt-2">
          <figure className="w-[240px] md:w-[300px] lg:w-[340px]">
            <div className="border border-[var(--line-strong)] p-2 bg-[var(--bg-raised)]">
              <img
                src={`${import.meta.env.BASE_URL}profile.jpg`}
                srcSet={`${import.meta.env.BASE_URL}profile-320.jpg 360w, ${import.meta.env.BASE_URL}profile.jpg 720w`}
                sizes="(min-width: 1024px) 322px, (min-width: 768px) 282px, 222px"
                alt="Hemanth K"
                width={720}
                height={1080}
                loading="lazy"
                className="w-full aspect-[2/3] object-cover grayscale-[35%]"
              />
            </div>
            <figcaption className="mono-label text-[var(--muted)] mt-3 flex justify-between">
              <span>Fig. 01</span>
              <span>Hemanth K</span>
            </figcaption>
          </figure>
        </Reveal>
      </div>

      {/* Quick facts */}
      <div className="hairgrid sm:grid-cols-2 lg:grid-cols-4">
        {FACTS.map((f) => (
          <div key={f.label} className="px-5 md:px-8 py-6">
            <div className="mono-label text-[var(--muted)]">{f.label}</div>
            <div className="mt-2 text-[var(--ink)] break-words">{f.value}</div>
          </div>
        ))}
      </div>
    </Section>
  );
}
