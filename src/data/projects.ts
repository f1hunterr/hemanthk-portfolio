import type { FeedItem } from "@/components/magic/AnimatedList";
import type { TerminalLine } from "@/components/magic/Terminal";
import type { TreeNode } from "@/components/magic/FileTree";

export type Project = {
  mark: { name: string; id: string; color: string; status: string; path: string };
  category: string;
  title: string;
  description: string;
  problem: string;
  result: string;
  tags: string[];
  href?: string;
  repo?: string;
  spec?: string;
  game?: boolean;
  /** Headline projects get the border beam; keep this to one or two so it stays meaningful */
  featured?: boolean;
  /** Illustrative ops lines shown as an animated "example feed" (no real system names) */
  feed?: FeedItem[];
  /** Heading over the feed; defaults to "Example feed" */
  feedLabel?: string;
  study?: {
    slug: string;
    summary: string;
    steps: [string, string][];
    decision: string;
    screenshot?: { src: string; caption: string };
  };
  /** Illustrative terminal session (no real machine names) */
  terminal?: TerminalLine[];
  /** A real, verifiable figure shown as a filling ring */
  ring?: { value: string; label: string };
  /** Show the animated pipeline diagram (BlendFlow) */
  diagram?: boolean;
  /** The project's real file layout (public repos only) */
  files?: TreeNode;
};

export const projects: Project[] = [
  {
    mark: { name: "Render Farm", id: "farm", color: "#2976ed", status: "Built",
      path: "M5 5h22v14H5zM10 19v5h12v-5M16 19v5M12 9l8 3-8 3zM5 22v5h4M27 22v5h-4" },
    category: "Rendering",
    title: "Unreal Engine Distributed Render Farm",
    featured: true,
    study: {
      slug: "render-farm",
      summary: "Artists submit a shot once. Free PCs share the work, and if a machine fails, another picks up its part.",
      steps: [
        ["Job queue", "Prioritize shots"],
        ["Scheduler", "Split at camera cuts"],
        ["Render PCs", "Run Unreal Engine 5"],
        ["Verification", "Check every frame"],
      ],
      decision: "A shot can be partly finished when a PC drops out. Tracking each piece separately lets the scheduler retry the failed work on another PC. I check the frames on disk before treating the shot as complete.",
      screenshot: { src: "render-queue.png", caption: "The queue groups pieces under each shot. Here, each shot has one piece rendering and one waiting." },
    },
    ring: { value: "230+", label: "Automated tests passing" },
    terminal: [
      { kind: "cmd", text: "SETUP.bat" },
      { kind: "info", text: "installing render agent… done" },
      { kind: "ok", text: "node render-pc-03 joined the farm" },
      { kind: "cmd", text: "farm submit shot_040 --split auto" },
      { kind: "info", text: "planning pieces on camera cuts…" },
      { kind: "ok", text: "shot_040 split across 4 PCs" },
      { kind: "ok", text: "240 / 240 frames verified" },
    ],
    description: "A distributed render farm for Unreal Engine 5 Movie Render Queue, run from a web dashboard. A priority job queue splits each shot across free render PCs (on camera cuts), retries failures on another machine, checks every written frame, and shows live progress with CPU, GPU, RAM and VRAM per node.",
    tags: [
      "Python",
      "Unreal Engine 5",
      "Docker",
      "Job Scheduling",
      "Distributed Computing"
    ],
    problem: "Manual rendering was slow and could not utilize multiple machines.",
    result: "Automated multi-node rendering with centralized job management — new render PCs join with a one-click setup.",
    spec: "UE 5.6 · Docker"
  },
  {
    mark: { name: "Suol", id: "suol", color: "#8555e9", status: "In development",
      path: "M4 4h10v10H4zM18 4h10v6H18zM4 18h10v10H4zM18 14h10v14H18zM21 21h1l1-3 2 6 1-3h2" },
    category: "Platform",
    title: "Suol — Unified IT Operations Dashboard",
    featured: true,
    study: {
      slug: "suol",
      summary: "One dashboard brings together virtual machines, storage and alerts from Proxmox, TrueNAS and Zabbix.",
      steps: [
        ["Sources", "Proxmox, TrueNAS, Zabbix"],
        ["Integrations", "FastAPI connectors"],
        ["Access", "Four roles and an audit log"],
        ["Dashboard", "React views and alerts"],
      ],
      decision: "Each platform already has a console that works well for specialist tasks. I kept those consoles in place and built a shared view for routine checks, with a single set of permissions and a record of actions.",
    },
    feed: [
      { level: "ok", text: "backup · nightly snapshot verified" },
      { level: "warn", text: "monitoring · disk at 82% on a storage node" },
      { level: "ok", text: "render farm · shot finished across 4 nodes" },
      { level: "ok", text: "tickets · 3 new, routed to Slack" },
    ],
    description: "A self-hosted dashboard that pulls Windows PCs, Linux servers, Proxmox, TrueNAS and Zabbix into one view, one alert stream, one audit log and one permission model — sitting on top of the tools already in place instead of replacing them.",
    problem: "Infrastructure status was spread across a separate console for every system.",
    result: "Working Proxmox, TrueNAS and Zabbix integrations with role-based access (4 roles), an audit log and encrypted integration settings; Wazuh, GLPI, n8n and Sophos in preview.",
    tags: [
      "FastAPI",
      "React",
      "PostgreSQL",
      "Docker",
      "Proxmox",
      "Zabbix"
    ],
    spec: "In development · 3 working integrations"
  },
  {
    mark: { name: "BlendFlow", id: "blend", color: "#f47d29", status: "Built",
      path: "M16 3 28 10v13l-12 7-12-7V10zM4 10l12 7 12-7M16 17v13M10 7l12 7v6M4 16l6 3.5" },
    category: "Render automation",
    title: "BlendFlow — Blender Batch Rendering",
    diagram: true,
    study: {
      slug: "blendflow",
      summary: "Artists list product variations in Google Sheets. Render PCs swap models and materials in Blender and save images to shared storage.",
      steps: [
        ["Google Sheets", "Models, materials, frames"],
        ["Master", "Import and assign jobs"],
        ["Render PCs", "Run Blender in the background"],
        ["NAS", "Store finished images"],
      ],
      decision: "A material change should not require an artist to prepare the whole batch again. Each variation has its own job settings, so the team can edit and rerun a job from the web app.",
    },
    description: "Automates batch-rendering 3D product images in Blender: a job list says which model, materials and frames, and render PCs open Blender in the background, swap models and materials, render, and save the images to the NAS.",
    problem: "Rendering product image variations meant setting up each model and material by hand in Blender.",
    result: "Batches imported from Google Sheets run unattended across render PCs, with a web app to track, edit and re-trigger them.",
    tags: [
      "Python",
      "Blender",
      "Flask",
      "Google Sheets",
      "NAS"
    ],
    spec: "Master + render clients · Google Sheets import"
  },
  {
    mark: { name: "IT Workflows", id: "flows", color: "#df5070", status: "Automated",
      path: "M3 5h8v7H3zM21 20h8v7h-8zM11 8h10a4 4 0 0 1 0 8H10a4 4 0 0 0 0 8h10m-4-4 4 4-4 4" },
    category: "Automation",
    title: "IT Automation System (n8n + GLPI + Slack)",
    description: "Automated IT ticket alerts to Slack, daily IT reports, and system notifications using n8n workflows and GLPI integration. Eliminated nearly all manual IT work and improved team response times.",
    tags: [
      "n8n",
      "GLPI",
      "Slack",
      "Automation",
      "Webhooks"
    ],
    problem: "Manual ticket tracking and reporting consumed significant IT time.",
    result: "Fully automated notifications and daily reports with zero manual effort."
  },
  {
    mark: { name: "TrueNAS", id: "nas", color: "#098da8", status: "Built",
      path: "M4 4h24v7H4zM4 13h24v7H4zM4 22h24v6H4zM8 7.5h1M8 16.5h1M8 25h1M20 7.5h4M20 16.5h4M20 25h4" },
    category: "Storage",
    title: "TrueNAS Central Storage System",
    description: "Centralized NAS file server with granular user permissions, automated backup system, and shared team storage. Ensures data integrity, team collaboration, and reliable backup/recovery.",
    tags: [
      "TrueNAS",
      "NAS",
      "Backup",
      "Storage",
      "Permissions"
    ],
    problem: "Data was scattered across machines with no centralized control or backups.",
    result: "Centralized storage with automated backup and access control in place."
  },
  {
    mark: { name: "Gab", id: "agent", color: "#0ca778", status: "11 scheduled jobs",
      path: "M16 3l11 6v13l-11 7-11-7V9zM5 9l11 7 11-7M16 16v13M16 3v6l-5 3v6l5 3 5-3v-6l-5-3M5 22l6-4M27 22l-6-4" },
    category: "AI operations",
    title: "Gab — Self-Hosted AI Operations Agent",
    study: {
      slug: "gab",
      summary: "Across 10,000+ unattended runs, Gab has flagged inventory mismatches and caught failures that job status alone missed.",
      steps: [
        ["Scheduler", "11 recurring jobs"],
        ["Checks", "Fleet, backups and inboxes"],
        ["Validation", "Compare actual output"],
        ["Alerts", "Report changes"],
      ],
      decision: "A job could report success even when its service never started. Checking the output exposed that failure and a retired AI model. For inventory, I compare Active Directory with the asset sheet to find stale entries.",
    },
    // Real results from the agent's runs on 23 Nov 2026, with hostnames and addresses left out
    feedLabel: "From real runs",
    feed: [
      { level: "ok", text: "fleet scan · no PC changes, 1 new device flagged" },
      { level: "warn", text: "inventory · IP from a virtual adapter, not a real move" },
      { level: "warn", text: "AD vs sheet · a PC gone from AD is still listed" },
      { level: "ok", text: "server updates · 65 pending, none security-critical" },
    ],
    description: "A personal AI agent (Hermes Agent) running as a background service. On a schedule it scans the office network, watches hardware inventory for changes, checks Active Directory against the asset sheet, keeps a chained backup fresh and sorts two inboxes — and it can act on the workstations through Ansible.",
    problem: "Routine checks on the fleet, inventory, backups and email took manual time every day, and problems were noticed late.",
    result: "11 scheduled jobs and 10,000+ unattended runs since August 2026, alerting only when something changes. Silent failures (a service that never started, a retired AI model) were caught by checking real output, not \"success\" flags.",
    tags: [
      "Hermes Agent",
      "Python",
      "MCP",
      "Ansible",
      "Automation"
    ],
    spec: "11 scheduled jobs · 10,000+ runs · self-hosted"
  },
  {
    mark: { name: "Studio Copy", id: "copy", color: "#e5a318", status: "v1.2",
      path: "M3 21V5h9l3 4h11v5M3 11h10l3 4h13l-4 12H5L3 11M12 21h8m-3-3 3 3-3 3" },
    category: "Tooling",
    title: "Studio Copy",
    files: {
      name: "studio-copy/",
      children: [
        { name: "StudioCopy.ps1" },
        { name: "Studio Copy.cmd" },
        { name: "Install Shortcuts.cmd" },
        { name: "Install-Shortcuts.ps1" },
        { name: "Tests/", children: [{ name: "Run-Tests.ps1" }] },
        { name: "docs/", children: [{ name: "screenshot.png" }] },
      ],
    },
    description: "A simple Windows app for copying large folders with a progress bar people can actually read. Robocopy runs underneath, multithreaded and restartable, with percent done, time left, speed and files copied shown in plain English.",
    problem: "Artists moving large asset folders to and from the NAS could not see how far along a copy was or when it would finish.",
    result: "A no-install tool for stock Windows 10/11 that rolls out from a network share and never deletes anything at the destination.",
    tags: [
      "PowerShell",
      "WPF",
      "Robocopy",
      "NAS"
    ],
    spec: "v1.2 · 8 copy threads · 28 regression checks",
    repo: "https://github.com/f1hunterr/studio-copy"
  },
  {
    mark: { name: "VSE Media", id: "vse", color: "#d94b92", status: "v1.7",
      path: "M4 5h24v22H4zM9 5v22M23 5v22M4 11h5M4 16h5M4 21h5M23 11h5M23 16h5M23 21h5M13 12l6 4-6 4z" },
    category: "Pipeline tool",
    title: "VSE Media Collector (Blender Add-on)",
    description: "A Blender add-on that makes Video Sequencer projects portable: it copies every image sequence, movie and sound an edit uses into one folder, verifies each copy with SHA-256, and can restore the original links.",
    problem: "Edit projects broke when moved between machines because their footage was spread across the network.",
    result: "Portable edit projects with a scan preview before anything is copied, tested automatically on Windows and Linux. Co-developed with a colleague.",
    tags: [
      "Python",
      "Blender",
      "SHA-256",
      "GitHub Actions"
    ],
    spec: "v1.7 · Blender 4.5 · CI on Windows + Linux"
  },
  {
    mark: { name: "Remote VPN", id: "vpn", color: "#0b9b90", status: "100+ users",
      path: "M6 14h20v14H6zM10 14V9a6 6 0 1 1 12 0v5M16 19a1 1 0 1 0 .01 0M16 20v4" },
    category: "Remote access",
    title: "Remote Access VPN System",
    description: "Secure remote access infrastructure for 100+ freelancers using Tailscale and WireGuard. Enables secure file access, application access, and remote work support from any location.",
    tags: [
      "VPN",
      "Tailscale",
      "WireGuard",
      "Remote Access",
      "Security"
    ],
    problem: "Freelancers had no secure, reliable way to access internal resources remotely.",
    result: "100+ remote users securely connected with zero downtime access."
  },
  {
    mark: { name: "Licensing", id: "license", color: "#486ad7", status: "Built",
      path: "M4 6h24v20H4zM4 11h24M9 17h5M9 21h4M18 19l3 3 5-6" },
    category: "Asset management",
    title: "IT Asset & License Management System",
    description: "Centralized tracking system for software licenses (Autodesk, Adobe, V-Ray), hardware assets, and user assignments. Built on GLPI with custom automation for expiry alerts and renewals.",
    tags: [
      "GLPI",
      "Asset Management",
      "License Tracking",
      "Autodesk",
      "Adobe"
    ],
    problem: "No visibility into software license usage, expiry, or hardware inventory.",
    result: "Complete asset visibility with automated renewal alerts and audit trails."
  },
  {
    mark: { name: "Artist Audit", id: "audit", color: "#cf6b3b", status: "Demo available",
      path: "M11 6H5v23h22V6h-6M11 3h10v6H11zM9 16l2 2 4-5M18 16h5M9 23h14" },
    category: "IT planning",
    title: "Artist Workstation Audit",
    description: "A web form that collects each artist's workstation usage, software, project types and hardware needs for IT infrastructure planning, with an admin dashboard to search, filter and export the results.",
    problem: "Hardware planning needed a consistent picture of what every artist actually uses and needs.",
    result: "Submissions land in Google Sheets; the admin dashboard exports CSV and Excel and also runs offline in demo mode.",
    tags: [
      "JavaScript",
      "Google Apps Script",
      "Google Sheets",
      "SheetJS"
    ],
    spec: "Audit form + admin dashboard · CSV / XLSX export",
    repo: "https://github.com/f1hunterr/artist-workstation-audit"
  },
  {
    mark: { name: "LAN Chat", id: "lan", color: "#3194dc", status: "Built",
      path: "M3 4h19v15H11l-6 5v-5H3zM10 22v2h11l6 5v-5h2V10h-4M8 10h9M8 14h6" },
    category: "Internal tool",
    title: "Office LAN Messaging Tool",
    description: "Python-based internal LAN messaging system enabling broadcast messages to multiple computers across the office network. Supports targeted and group messaging without external services.",
    tags: [
      "Python",
      "LAN",
      "Networking",
      "Internal Tools",
      "Sockets"
    ],
    problem: "No quick way to broadcast internal messages to office computers.",
    result: "Instant LAN messaging across all office systems with no external dependency."
  },
  {
    mark: { name: "Prompt Ledger", id: "ledger", color: "#a657d2", status: "Public code",
      path: "M7 4h19v24H7zM11 4v24M4 9h5M4 16h5M4 23h5M15 11l4 4-4 4M19 21h4" },
    category: "Internal tool",
    title: "Prompt Ledger",
    description: "A self-hosted prompt manager that keeps day-to-day prompts sorted by client, ready to copy, download or share — as a shared web app for the team and as Chrome side-panel extensions.",
    problem: "Prompts used across client work were scattered and hard to share across the team.",
    result: "One shared library on the LAN plus an offline extension, all using the same export/import format.",
    tags: [
      "Node.js",
      "SQLite",
      "Docker",
      "Chrome Extension"
    ],
    spec: "Web app + 2 Chrome extensions · Docker",
    repo: "https://github.com/f1hunterr/prompt-ledger"
  },
  {
    mark: { name: "Help Center", id: "help", color: "#468266", status: "Public code",
      path: "M16 8q-5-5-13-3v20q8-2 13 3 5-5 13-3V5q-8-2-13 3v20M7 11l5 1M7 16l5 1M20 12l5-1M20 17l5-1" },
    category: "Knowledge base",
    title: "IT Help Center",
    description: "Built an internal IT Help Center web portal with step-by-step guides for the most common staff IT tasks. Covers software setup, VPN access, printer configuration, account management, and general troubleshooting.",
    tags: [
      "Internal Tools",
      "Knowledge Base",
      "Web Portal",
      "IT Support",
      "Documentation"
    ],
    problem: "Staff repeatedly raised tickets for the same common IT tasks and issues.",
    result: "Self-service portal empowering users to resolve issues independently, reducing support load.",
    repo: "https://github.com/f1hunterr/it-help-centre",
    spec: "4 step-by-step guides · search · dark mode · Docker"
  },
  {
    mark: { name: "Monitoring", id: "monitor", color: "#268eac", status: "Built",
      path: "M3 5h26v18H3zM16 23v5M10 28h12M6 15h5l3-6 4 10 3-6 2 2h3" },
    category: "Monitoring",
    title: "Server Monitoring System",
    description: "Full server and infrastructure monitoring built on Zabbix. Covers CPU, memory, disk, network, and service uptime with automated alerting for critical thresholds.",
    tags: [
      "Zabbix",
      "Monitoring",
      "Alerting",
      "SNMP",
      "Infrastructure"
    ],
    problem: "Server issues were only discovered after users reported them.",
    result: "Proactive alerts and dashboards enabling issues to be resolved before impact."
  },
  {
    mark: { name: "Temperature", id: "temp", color: "#d84e32", status: "Built",
      path: "M10 18V7a4 4 0 0 1 8 0v11a6 6 0 1 1-8 0M14 12v12M22 7h5M22 12h3M22 17h5" },
    category: "Environment",
    title: "Temperature Monitoring System",
    description: "Real-time server room temperature and environmental monitoring system with threshold-based alerts. Integrates with the notification pipeline to alert IT staff when temperatures exceed safe limits.",
    tags: [
      "Monitoring",
      "IoT",
      "Alerting",
      "Server Room",
      "Automation"
    ],
    problem: "Server room temperatures were not monitored, risking hardware damage.",
    result: "Automated temperature tracking with instant alerts preventing equipment failure."
  },
  {
    mark: { name: "Publishing", id: "web", color: "#5272b3", status: "Published",
      path: "M3 5h26v22H3zM3 11h26M7 8h1M11 8h1M7 15h8v8H7zM19 16h6M19 21h5" },
    category: "Web",
    title: "Company Website & Case Study Management",
    description: "Maintained and updated the HOBB company website, publishing client case studies and keeping project portfolios current. Coordinated with the team to ensure timely, accurate content goes live.",
    tags: [
      "Web Management",
      "Content Publishing",
      "Case Studies",
      "CMS"
    ],
    problem: "Case studies and project showcases needed regular updates as new client work was completed.",
    result: "Website consistently updated with published case studies, strengthening the company's online presence."
  },
  {
    mark: { name: "Net Defense", id: "game", color: "#e53750", status: "Playable",
      path: "M16 3l11 4v8q0 9-11 14Q5 24 5 15V7zM16 9l7 7-7 7-7-7zM16 14v4M14 16h4" },
    category: "Game",
    title: "Network Defense Game",
    description: "An IT-themed browser game built with React and HTML5 Canvas. Defend your core server from incoming cyber threats — viruses, DDoS attacks, ransomware, and zero-days — across waves of increasing difficulty.",
    tags: [
      "React",
      "HTML5 Canvas",
      "TypeScript",
      "Game Dev"
    ],
    problem: "Wanted an interactive element that showcases front-end development skills in a memorable way.",
    result: "Fully playable browser game with wave-based progression, particle effects, score tracking, and 4 threat types.",
    game: true
  }
];

export const selected = projects.filter(p => p.study);
export const archive = projects.filter(p => !p.study);
export const projectId = (p: Project) => p.study?.slug ?? "archive-" + p.mark.id;
