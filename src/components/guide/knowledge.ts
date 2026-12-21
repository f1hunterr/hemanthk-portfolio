import { projects } from "@/data/projects";
import { skillCategories } from "@/data/skills";

export type Answer = { title: string; text: string; target: string };
type Fact = Answer & { terms: string };

export const recruiter = {
  title: "Recruiter overview",
  text: "Hemanth manages IT and production automation at House of Blue Beans in Bangalore. He supports 200+ systems and 100+ remote users, and builds tools that let artists run Unreal and Blender renders unattended.",
  target: "experience",
};

const archive = projects.filter(p => !p.study);
const facts: Fact[] = [
  { ...recruiter, terms: "why hire background introduction who is hemanth strengths fit profile overview qualifications career recruiter" },
  { title: "Systems managed", terms: "systems machines endpoints desktops workstations fleet scale computers",
    text: "Hemanth manages 200+ desktops, laptops and servers at House of Blue Beans, with VPN access for 100+ remote employees and freelancers.", target: "experience" },
  { title: "Experience", terms: "years experience work history current job role employer manager company hobb career previous roles employers",
    text: "Hemanth lists 6+ years of experience. He joined House of Blue Beans in October 2024 in desktop support via AaptTeknoUS, then became Manager of IT, Production Automation & Infrastructure. He previously worked as an IT Administrator at Coequal Services.", target: "experience" },
  { title: "Automation tools", terms: "automation automate automated tools scripts workflows scripting productivity",
    text: "He connected GLPI to Slack with n8n for ticket alerts and daily reporting, built Blender and Unreal rendering pipelines, and runs 11 scheduled jobs with Gab.", target: "projects" },
  { title: "Selected projects", terms: "projects portfolio examples showcase work built case studies",
    text: "Start with the Unreal Engine render farm, Suol, BlendFlow and Gab. The archive includes " + projects.length + " projects in total.", target: "projects" },
  { title: "Contact", terms: "contact reach email phone call whatsapp interview availability available open opportunities location based bangalore address linkedin",
    text: "Hemanth is based in Bangalore, India and is open to work. Email Hemanth2608@hotmail.com or use the contact form to discuss a role.", target: "contact" },
  { title: "Resume", terms: "resume résumé cv download pdf",
    text: "You can download Hemanth’s resume as a PDF here.", target: "resume" },
  { title: "Skills", terms: "skills technologies stack technical expertise",
    text: "His skills cover networking, virtualization, storage, monitoring, scripting and internal tools. Examples include Proxmox, TrueNAS, Zabbix, Python and PowerShell.", target: "skills" },
  { title: "Education", terms: "education college school diploma degree studied",
    text: "Hemanth holds an ITI Diploma in Electronics (2016–2017).", target: "experience" },
  { title: "Languages", terms: "languages spoken speaks speak",
    text: "Hemanth lists English, Tamil, Kannada, Hindi and Telugu.", target: "about" },
  ...projects.map(p => ({
    title: p.title, terms: p.title + " " + p.tags.join(" "),
    text: p.study?.summary ?? p.result, target: p.study?.slug ?? `archive-${archive.indexOf(p)}`,
  })),
  ...skillCategories.map(c => ({
    title: c.title, terms: c.title + " " + c.skills.join(" "),
    text: "Hemanth lists " + c.skills.join(", ") + ".", target: "skills",
  })),
];

const unknown: Answer = {
  title: "Ask Hemanth",
  text: "I couldn’t find that in the portfolio. Try asking about the render farm, virtualization or experience, or contact Hemanth directly.",
  target: "contact",
};

const words = (s: string): string[] => s.toLowerCase().match(/[\p{L}\d]+/gu) ?? [];
const ignore = new Set(words("s a an the by he it hemanth his is was are did do does can what which who where how has have with in on of for about show give me tell please your you and to at any experience using use work built"));

function search(question: string) {
  const terms = words(question);
  if (/\b(where is (he|hemanth) based|based|location|contact|email|phone|linkedin|whatsapp)\b/i.test(question)) return facts.find(f => f.title === "Contact")!;
  if (/\b(resume|cv|pdf)\b/i.test(question)) return facts.find(f => f.target === "resume")!;
  if (/^(hi|hello|hey|who is hemanth( k)?|tell me about hemanth( k)?|what does he do|what does hemanth do|who is he)[!?. ]*$/i.test(question)) return recruiter;
  if (/^where (is|does) (he|hemanth)\??$/i.test(question)) return facts.find(f => f.title === "Contact")!;
  if (/\b(experience|worked)\b/i.test(question) && terms.every(w => ignore.has(w) || w === "worked")) return facts.find(f => f.title === "Experience")!;
  const keys = [...new Set(terms.filter(w => !ignore.has(w)))];
  const ranked = facts.map(fact => {
    const title = words(fact.title);
    const tags = words(fact.terms);
    const score = keys.reduce((n, k) => n + (title.includes(k) ? 3 : tags.includes(k) ? 1 : 0), 0);
    return { fact, score };
  }).sort((a, b) => b.score - a.score);
  return ranked[0].score > 0 ? ranked[0].fact : unknown;
}

// The optional model selects a published answer. Its own text never becomes a claim or an action.
type LocalModel = {
  availability(): Promise<string>;
  create(options: { signal: AbortSignal }): Promise<{
    prompt(input: string, options: { signal: AbortSignal }): Promise<string>;
    destroy(): void;
  }>;
};

export async function answerQuestion(question: string, signal: AbortSignal) {
  const model = (window as Window & { LanguageModel?: LocalModel }).LanguageModel;
  const fallback = search(question);
  if (/\b(salary|pay|compensation|age|birthday|married|religion)\b/i.test(question)) return { answer: unknown, ai: false };
  if (model && !signal.aborted) {
    try {
      if (await model.availability() === "available" && !signal.aborted) {
        const session = await model.create({ signal });
        try {
          const catalog = facts.map((f, i) => i + ". " + f.title + " — " + f.terms).join("\n");
          const reply = await session.prompt(
            "Match this visitor question to one portfolio topic. Return only the integer ID or -1 if unrelated or unsupported.\n" +
            catalog + "\nQuestion: " + JSON.stringify(question), { signal });
          const id = /^\d+$/.test(reply.trim()) ? Number(reply) : -1;
          if (facts[id]) return { answer: facts[id], ai: true };
        } finally {
          session.destroy();
        }
      }
    } catch {
      // Unsupported model, resource pressure or timeout. The local index still works.
    }
  }
  return { answer: fallback, ai: false };
}
