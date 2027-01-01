import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";

/*
 * Portfolio registry — design inspired by plugins.omarchy.org:
 * black + phosphor accent, mono everywhere, uppercase micro-labels with
 * counts, hairline square cards, filter chips, copy buttons, marquee ticker.
 * Adapted for a person, not a marketplace. No companion, no scanlines.
 */

/* ------------------------------------------------------------------ */
/* Data — Athul's public profile (unchanged facts, new presentation)   */
/* ------------------------------------------------------------------ */

type ThemeId = "hackerman" | "tokyo-night" | "gruvbox" | "catppuccin";

const THEMES: { id: ThemeId; label: string }[] = [
  { id: "hackerman", label: "Hackerman" },
  { id: "tokyo-night", label: "Tokyo Night" },
  { id: "gruvbox", label: "Gruvbox" },
  { id: "catppuccin", label: "Catppuccin" },
];

const LINKS = [
  { id: "github", label: "GitHub", handle: "@thesyntaxmind", url: "https://github.com/thesyntaxmind" },
  { id: "linkedin", label: "LinkedIn", handle: "in/athulpsudheer", url: "https://www.linkedin.com/in/athulpsudheer" },
  { id: "x", label: "X", handle: "@syntax_min9", url: "https://x.com/syntax_min9" },
  { id: "reddit", label: "Reddit", handle: "u/thesyntaxmind", url: "https://www.reddit.com/user/thesyntaxmind/" },
] as const;

const SKILLS = [
  { name: "Java · Spring Boot", level: 92, note: "core banking & B2B services", group: "Backend" },
  { name: "Solution Architecture", level: 90, note: "ESB, integration, payment rails", group: "Architecture" },
  { name: "Linux · eBPF · kernel tracing", level: 88, note: "syscalls, scheduling, provenance", group: "Systems" },
  { name: "Kubernetes · OpenShift · DevOps", level: 85, note: "containers in regulated fintech", group: "Platform" },
  { name: "Reverse Engineering", level: 78, note: "Ghidra, JADX, binary analysis", group: "Research" },
  { name: "Wireless Comms & Security", level: 72, note: "RF, protocols, lab tinkering", group: "Research" },
];

const TOOLCHAIN = [
  "Linux", "eBPF", "bpftrace", "Java", "Spring Boot", "Kubernetes", "OpenShift",
  "Docker", "ESB", "pain.001", "IPS", "SARIE", "Ghidra", "JADX", "Arch", "Hyprland",
  "Tailscale", "Git", "PostgreSQL", "REST", "DevOps",
];

type Project = {
  name: string;
  category: string;
  tag: string;
  status: string;
  badge: string;
  desc: string;
  stack: string[];
  featured?: boolean;
};

const PROJECTS: Project[] = [
  {
    name: "sched-provenance/",
    category: "eBPF",
    tag: "eBPF · kernel",
    status: "M0 implemented",
    badge: "Research",
    desc: "Traces CPU scheduling decisions with eBPF and records why a task ran where it did — scheduler provenance you can actually audit.",
    stack: ["eBPF", "C", "Linux kernel", "bpftrace"],
    featured: true,
  },
  {
    name: "exec-lineage/",
    category: "eBPF",
    tag: "eBPF · security",
    status: "exploring",
    badge: "Research",
    desc: "Follows execve lineage across process trees to reconstruct who spawned what — a syscall-level family tree for incident forensics.",
    stack: ["eBPF", "syscalls", "tracepoints"],
  },
  {
    name: "dividend-payout-platform/",
    category: "Fintech",
    tag: "fintech · work",
    status: "in production path",
    badge: "Work",
    desc: "Corporate dividend payouts at bank scale: bulk files split per payment, routed over IPS instant payments or SARIE by threshold, pain.001 messages through ESB/B2B channels.",
    stack: ["Java", "Spring Boot", "ESB", "pain.001", "IPS / SARIE"],
    featured: true,
  },
  {
    name: "recover-map/",
    category: "Forensics",
    tag: "forensics · tooling",
    status: "MVP built",
    badge: "Tooling",
    desc: "Maps account-recovery trails across services — which resets, sessions and devices touched an identity, in one timeline.",
    stack: ["TypeScript", "forensics", "identity"],
  },
  {
    name: "rea-lab/",
    category: "Reverse Engineering",
    tag: "reverse engineering",
    status: "ongoing",
    badge: "Research",
    desc: "A personal RE workstation: Ghidra + JADX pipelines, agent-assisted static analysis of binaries and Android apps on my own hardware.",
    stack: ["Ghidra", "JADX", "Arch Linux"],
  },
  {
    name: "homelab-thinkpad/",
    category: "Linux",
    tag: "linux · daily driver",
    status: "always tuning",
    badge: "Daily driver",
    desc: "ThinkPad T480s on Omarchy (Arch + Hyprland): LiteLLM gateway routing local AI harnesses, Tailscale mesh, dotfiles as code.",
    stack: ["Arch", "Hyprland", "Tailscale", "LiteLLM"],
    featured: true,
  },
];

const EXPERIENCE = [
  {
    when: "now",
    title: "Solution Architect — Al Rajhi Bank",
    place: "Corporate & Treasury Solutions · Riyadh, Saudi Arabia",
    desc: "Designing and delivering corporate banking integrations: dividend payouts, IPS/SARIE payment routing, ESB and B2B channels for treasury clients.",
  },
  {
    when: "before",
    title: "Software Engineer II — Interland",
    place: "Saudi fintech",
    desc: "Backend engineering on financial platforms — Java/Spring Boot services, Kubernetes/OpenShift delivery in a regulated environment.",
  },
  {
    when: "earlier",
    title: "Saudi Central Bank (SAMA)",
    place: "Central banking systems",
    desc: "Worked around the Kingdom's payment infrastructure — where 'high availability' stops being a buzzword.",
  },
  {
    when: "2020–2022",
    title: "MCA — University of Kerala",
    place: "First Class with Distinction",
    desc: "Master of Computer Applications. Before that, BCA (2017–2020), same university — a software-first path into systems.",
  },
];

const SPECS: [string, string][] = [
  ["OS", "Arch Linux (Omarchy) x86_64"],
  ["Host", "ThinkPad T480s · Riyadh, Saudi Arabia"],
  ["Role", "Solution Architect @ Al Rajhi Bank"],
  ["Kernel", "Linux — eBPF, syscalls, CPU scheduling"],
  ["WM", "Hyprland · terminal-first workflow"],
  ["Stack", "Java · Spring Boot · Kubernetes · OpenShift"],
  ["Focus", "Fintech integration × low-level systems"],
  ["Languages", "Malayalam · English · Hindi"],
];

const FACTS: [string, string][] = [
  ["location", '"Riyadh, Saudi Arabia"'],
  ["role", '"Solution Architect"'],
  ["employer", '"Al Rajhi Bank"'],
  ["os", '"Arch (Omarchy) + Hyprland"'],
  ["editor", '"terminal-first, always"'],
  ["research", '["eBPF", "scheduling", "syscalls"]'],
  ["languages", '["Malayalam", "English", "Hindi"]'],
];

/* ------------------------------------------------------------------ */
/* Pixel-block wordmark (ATHUL) + dither field                         */
/* ------------------------------------------------------------------ */

const GLYPHS: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
};

function PixelWordmark({ word }: { word: string }) {
  const rows = 7;
  const cols = word.length * 6 - 1;
  const cells: { on: boolean; row: number }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < word.length; i++) {
      const glyph = GLYPHS[word[i] ?? ""] ?? GLYPHS.A;
      const line = glyph?.[r] ?? "00000";
      for (let c = 0; c < 5; c++) cells.push({ on: line[c] === "1", row: r });
      if (i < word.length - 1) cells.push({ on: false, row: r });
    }
  }
  return (
    <div
      role="img"
      aria-label={word}
      className="mx-auto grid w-full max-w-[880px]"
      style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: "clamp(1px, 0.35vw, 4px)" }}
    >
      {cells.map((cell, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="aspect-square w-full"
          style={
            cell.on
              ? {
                  background: `color-mix(in srgb, var(--accent) ${100 - cell.row * 11}%, ${
                    cell.row < 3 ? "white" : "black"
                  } ${cell.row < 3 ? 38 - cell.row * 12 : (cell.row - 2) * 13}%)`,
                }
              : { background: "transparent" }
          }
        />
      ))}
    </div>
  );
}

function DitherField() {
  const dots = useMemo(() => {
    let seed = 42;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    return Array.from({ length: 90 }, () => ({
      left: rand() * 100,
      top: rand() * 100,
      size: rand() > 0.85 ? 5 : 3,
      opacity: 0.12 + rand() * 0.4,
    }));
  }, []);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {dots.map((d, i) => (
        <span
          key={i}
          className="absolute"
          style={{
            left: `${d.left}%`,
            top: `${d.top}%`,
            width: d.size,
            height: d.size,
            background: "var(--accent)",
            opacity: d.opacity,
          }}
        />
      ))}
    </div>
  );
}

/* Scramble/decode subtitle, plugins-style. Static text is always in the
   DOM for screen readers; animation is decorative and reduced-motion safe. */
function ScrambleLine({ text }: { text: string }) {
  const [display, setDisplay] = useState(text);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const chars = "!<>-_\\/[]{}—=+*^?#01";
    let frame = 0;
    const total = 28;
    const id = window.setInterval(() => {
      frame++;
      const resolved = Math.floor((frame / total) * text.length);
      setDisplay(
        text
          .split("")
          .map((ch, i) =>
            ch === " " || i < resolved ? ch : chars[Math.floor(Math.random() * chars.length)],
          )
          .join(""),
      );
      if (frame >= total) {
        setDisplay(text);
        window.clearInterval(id);
      }
    }, 36);
    return () => window.clearInterval(id);
  }, [text]);
  return (
    <p className="micro-label text-[var(--accent)]">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{display}</span>
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Small building blocks                                               */
/* ------------------------------------------------------------------ */

function SectionHead({ label, title, right }: { label: string; title: string; right?: string }) {
  return (
    <div className="mb-5 border-b border-[var(--border)] pb-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="micro-label text-[var(--accent)]">{label}</p>
        {right ? <p className="micro-label text-[var(--dim)]">{right}</p> : null}
      </div>
      <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">{title}</h2>
    </div>
  );
}

function Badge({ children }: { children: string }) {
  return (
    <span className="micro-label border border-[var(--accent-dim)] px-1.5 py-0.5 text-[var(--accent)]">
      {children}
    </span>
  );
}

function Chip({ children }: { children: string }) {
  return (
    <span className="border border-[var(--border)] px-1.5 py-0.5 text-[11px] text-[var(--dim)]">
      {children}
    </span>
  );
}

function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

function RiyadhClock() {
  const now = useNow(1000);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Riyadh",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);
  return <span>{time} AST · Riyadh</span>;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* Project registry card                                               */
/* ------------------------------------------------------------------ */

function ProjectCard({
  project,
  rank,
  featured = false,
}: {
  project: Project;
  rank: number;
  featured?: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const slug = project.name.replace(/\/$/, "");
  return (
    <article
      className={`flex flex-col border border-[var(--border)] bg-[var(--surface)] p-4 ${
        featured ? "w-[300px] shrink-0 snap-start sm:w-[340px]" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="micro-label text-[var(--dim)]">
          #{String(rank).padStart(3, "0")} · {project.category}
        </p>
        <Badge>{project.badge}</Badge>
      </div>
      <h3 className="mt-3 break-words text-[17px] font-bold leading-snug text-[var(--text)]">
        {project.name}
      </h3>
      <p className="mt-1 text-[13px] text-[var(--dim)]">
        by <span className="text-[var(--body)]">@thesyntaxmind</span> · {project.tag}
      </p>
      <p className="mt-2 line-clamp-3 text-[13px] leading-5 text-[var(--body)]">{project.desc}</p>
      <div className="mt-3 space-y-1">
        <p className="micro-label text-[var(--dim)]">
          Status <span className="text-[var(--accent)]">{project.status}</span>
        </p>
        <p className="micro-label text-[var(--dim)]">
          Stack {project.stack.length} tools · Listed by @thesyntaxmind
        </p>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {project.stack.map((t) => (
          <Chip key={t}>{t}</Chip>
        ))}
      </div>
      <button
        type="button"
        aria-label={`Copy project slug ${slug}`}
        onClick={async () => {
          if (await copyText(slug)) {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
          }
        }}
        className="mt-4 w-full border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-left text-[12px] text-[var(--body)] transition-colors hover:border-[var(--accent-dim)] hover:text-[var(--accent)]"
      >
        {copied ? "copied ✓" : `⧉ copy slug — ${slug}`}
      </button>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Terminal                                                            */
/* ------------------------------------------------------------------ */

type TermLine = { id: number; kind: "cmd" | "out" | "err"; text: string };
let lineId = 0;
const mkLine = (kind: TermLine["kind"], text: string): TermLine => ({ id: ++lineId, kind, text });

const HELP = [
  "whoami        who is Athul?",
  "projects      list the registry",
  "skills        skill areas",
  "experience    career log",
  "contact       links",
  "theme <name>  hackerman|tokyo-night|gruvbox|catppuccin",
  "open <site>   github|linkedin|x|reddit",
  "date          Riyadh time",
  "clear         clear the terminal",
].join("\n");

function Terminal({ onTheme }: { onTheme: (t: ThemeId) => void }) {
  const [lines, setLines] = useState<TermLine[]>([
    mkLine("out", "thesyntaxmind registry shell — type `help` to list commands."),
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const run = (raw: string) => {
    const trimmed = raw.trim();
    const [cmdRaw = "", ...rest] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = (rest[0] ?? "").toLowerCase();
    const out: TermLine[] = [mkLine("cmd", trimmed)];
    const push = (text: string, kind: TermLine["kind"] = "out") => out.push(mkLine(kind, text));

    switch (cmd) {
      case "":
        break;
      case "help":
        push(HELP);
        break;
      case "whoami":
      case "about":
        push(
          "Athul P Sudheer — Solution Architect at Al Rajhi Bank, Riyadh.\nBy day: corporate & treasury integrations, payment rails (IPS/SARIE), ESB/B2B.\nBy night: Linux kernel, eBPF tracing, CPU scheduling, reverse engineering.\nMCA, University of Kerala. Malayalam · English · Hindi.",
        );
        break;
      case "projects":
        push(PROJECTS.map((p) => `${p.name.padEnd(30)} ${p.tag} — ${p.status}`).join("\n"));
        break;
      case "skills":
        push(SKILLS.map((s) => `${s.name} — ${s.note}`).join("\n"));
        break;
      case "experience":
      case "work":
        push(EXPERIENCE.map((e) => `* ${e.when.padEnd(10)} ${e.title}`).join("\n"));
        break;
      case "contact":
      case "links":
        push(LINKS.map((l) => `${l.label.padEnd(10)} ${l.handle}  ${l.url}`).join("\n"));
        break;
      case "theme": {
        const match = THEMES.find((t) => t.id === arg || t.id.startsWith(arg));
        if (match && arg) {
          onTheme(match.id);
          push(`theme → ${match.label}. Whole page recolored.`);
        } else push("usage: theme hackerman|tokyo-night|gruvbox|catppuccin", "err");
        break;
      }
      case "open": {
        const link = LINKS.find((l) => l.id === arg);
        if (link) {
          push(`opening ${link.url} …`);
          window.open(link.url, "_blank", "noopener,noreferrer");
        } else push("usage: open github|linkedin|x|reddit", "err");
        break;
      }
      case "date": {
        const d = new Date();
        push(
          `${new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Riyadh", weekday: "short", day: "2-digit", month: "short", year: "numeric" }).format(d)} · ${new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Riyadh", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(d)} AST (Asia/Riyadh)`,
        );
        break;
      }
      case "ls":
        push("about.txt  skills/  projects/  experience.log  contact.md");
        break;
      case "echo":
        push(rest.join(" "));
        break;
      case "sudo":
        if (rest.join(" ").toLowerCase().includes("hire")) {
          push("✓ [sudo] permission granted. See the contact section below.");
          document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
        } else push("visitor is not in the sudoers file. This incident will be reported to the eBPF tracer.", "err");
        break;
      case "uname":
        push("Linux thesyntaxmind 6.12.0-portfolio x86_64 GNU/Linux");
        break;
      case "pwd":
        push("/home/athul/portfolio");
        break;
      case "clear":
        setLines([]);
        return;
      default:
        push(`bash: ${cmd}: command not found — type \`help\``, "err");
    }
    setLines((prev) => [...prev.slice(-80), ...out]);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    run(input);
    setInput("");
  };

  return (
    <div className="border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-2">
        <p className="micro-label text-[var(--dim)]">visitor@thesyntaxmind: ~/portfolio</p>
        <p className="micro-label hidden text-[var(--dim)] sm:block">Interactive</p>
      </div>
      <div
        ref={scrollRef}
        className="h-64 overflow-y-auto px-4 py-3 text-[13px] leading-6"
        aria-live="polite"
        aria-label="Terminal output"
      >
        {lines.map((l) => (
          <p key={l.id} className="whitespace-pre-wrap break-words">
            {l.kind === "cmd" ? (
              <>
                <span className="font-bold text-[var(--accent)]">visitor@thesyntaxmind</span>
                <span className="text-[var(--dim)]">:~/portfolio$ </span>
                <span className="text-[var(--text)]">{l.text}</span>
              </>
            ) : (
              <span className={l.kind === "err" ? "text-[#ff7a7a]" : "text-[var(--body)]"}>{l.text}</span>
            )}
          </p>
        ))}
      </div>
      <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-[var(--border)] px-4 py-2.5">
        <label htmlFor="terminal-input" className="shrink-0 text-[13px] font-bold text-[var(--accent)]">
          $
        </label>
        <input
          id="terminal-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="type `help` and press enter"
          aria-label="Terminal command input"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent text-[13px] text-[var(--text)] placeholder:text-[var(--dim)] focus:outline-none"
        />
        <span aria-hidden="true" className="cursor-blink shrink-0 text-[var(--accent)]">▋</span>
      </form>
      <div className="flex flex-wrap gap-1.5 border-t border-[var(--border)] px-4 py-3">
        {["help", "whoami", "projects", "skills", "contact", "theme tokyo-night", "clear"].map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Run terminal command ${c}`}
            onClick={() => run(c)}
            className="border border-[var(--border)] px-2 py-1 text-[11px] text-[var(--dim)] transition-colors hover:border-[var(--accent-dim)] hover:text-[var(--accent)]"
          >
            $ {c}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

export function App() {
  const [theme, setTheme] = useState<ThemeId>("hackerman");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ALL");
  const [sort, setSort] = useState<"registry" | "name">("registry");
  const [marqueePaused, setMarqueePaused] = useState(false);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
        window.setTimeout(() => searchRef.current?.focus(), 350);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of PROJECTS) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    return [
      { name: "ALL", count: PROJECTS.length },
      ...[...counts.entries()].map(([name, count]) => ({ name: name.toUpperCase(), count })),
    ];
  }, []);

  const visibleProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = PROJECTS.filter((p) => {
      const inCategory = category === "ALL" || p.category.toUpperCase() === category;
      const inQuery =
        !q ||
        [p.name, p.desc, p.tag, p.category, p.status, ...p.stack]
          .join(" ")
          .toLowerCase()
          .includes(q);
      return inCategory && inQuery;
    });
    return sort === "name"
      ? [...filtered].sort((a, b) => a.name.localeCompare(b.name))
      : filtered;
  }, [query, category, sort]);

  const featured = PROJECTS.filter((p) => p.featured);
  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const nav: [string, string, boolean][] = [
    ["projects", "Projects", true],
    ["skills", "Skills", false],
    ["experience", "Experience", false],
    ["terminal", "Terminal", true],
    ["contact", "Contact", true],
  ];

  return (
    <div
      data-theme={theme}
      className="theme-root min-h-screen bg-[var(--bg)] text-[var(--body)]"
    >
      {/* ---------- slim solid header ---------- */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)] pt-safe">
        <div className="mx-auto flex h-12 max-w-[1100px] items-center justify-between gap-3 px-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top — thesyntaxmind portfolio"
            className="flex min-w-0 items-center gap-2 text-left"
          >
            <span aria-hidden="true" className="grid shrink-0 grid-cols-3 gap-[2px]">
              {[1, 0, 1, 0, 1, 0, 1, 0, 1].map((on, i) => (
                <span
                  key={i}
                  className="h-[5px] w-[5px]"
                  style={{ background: on ? "var(--accent)" : "transparent" }}
                />
              ))}
            </span>
            <span className="truncate text-[13px] font-bold tracking-wider">
              <span className="text-[var(--accent)]">THESYNTAXMIND</span>{" "}
              <span className="hidden text-[var(--text)] min-[420px]:inline">PORTFOLIO</span>
            </span>
          </button>
          <nav aria-label="Sections" className="flex shrink-0 items-center gap-3 sm:gap-5">
            {nav.map(([id, label, always]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollTo(id)}
                aria-label={`Go to ${label} section`}
                className={`micro-label text-[var(--dim)] transition-colors hover:text-[var(--accent)] ${
                  always ? "" : "hidden md:inline"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-4 pb-16">
        {/* ---------- hero ---------- */}
        <section className="relative overflow-hidden py-12 text-center sm:py-16" aria-label="Introduction">
          <DitherField />
          <div className="relative">
            <p className="micro-label text-[var(--dim)]">
              Registry / One engineer · Riyadh, Saudi Arabia
            </p>
            <div className="mt-6">
              <PixelWordmark word="ATHUL" />
            </div>
            <h1 className="mx-auto mt-8 max-w-2xl text-xl font-bold leading-snug text-[var(--text)] sm:text-2xl">
              Athul P Sudheer — Solution Architect @ Al Rajhi Bank
            </h1>
            <div className="mt-3 flex justify-center">
              <ScrambleLine text="Linux / eBPF engineer · @thesyntaxmind" />
            </div>
            <p className="mx-auto mt-5 max-w-[65ch] text-sm leading-6 text-[var(--body)]">
              I architect corporate banking systems in Riyadh — payment rails, ESB/B2B
              integrations, Kubernetes in regulated fintech — and spend my nights below
              the syscall boundary: eBPF tracing, CPU scheduling, reverse engineering.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => scrollTo("projects")}
                className="bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--on-accent)] transition-opacity hover:opacity-85"
              >
                ▦ Browse {PROJECTS.length} projects →
              </button>
              <a
                href="https://github.com/thesyntaxmind"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open Athul's GitHub profile @thesyntaxmind"
                className="border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-bold text-[var(--text)] transition-colors hover:border-[var(--accent-dim)] hover:text-[var(--accent)]"
              >
                + GitHub @thesyntaxmind →
              </a>
            </div>
            <p className="mt-5 text-[12px] text-[var(--dim)]">
              <span className="underline underline-offset-4">{PROJECTS.length} projects listed</span>
              {"  |  "}
              <span className="underline underline-offset-4">{SKILLS.length} skill areas</span>
              {"  |  "}
              <RiyadhClock />
            </p>

            {/* Omarchy-style theme slash list */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[13px]">
              <span className="micro-label text-[var(--dim)]">Theme:</span>
              {THEMES.map((t, i) => (
                <span key={t.id} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden="true" className="text-[var(--dim)]">/</span>}
                  <button
                    type="button"
                    aria-pressed={theme === t.id}
                    aria-label={`Switch theme to ${t.label}`}
                    onClick={() => setTheme(t.id)}
                    className={
                      theme === t.id
                        ? "font-bold text-[var(--accent)] underline underline-offset-4"
                        : "text-[var(--dim)] transition-colors hover:text-[var(--text)]"
                    }
                  >
                    {t.label}
                  </button>
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- just landed ticker ---------- */}
        <section aria-label="Stack ticker" className="border-y border-[var(--border)]">
          <div className="flex items-center gap-3 py-2">
            <p className="micro-label shrink-0 text-[var(--accent)]">Just landed</p>
            <div className="min-w-0 flex-1 overflow-hidden">
              <div className={`marquee-track ${marqueePaused ? "paused" : ""}`}>
                {[0, 1].map((copy) => (
                  <div key={copy} aria-hidden={copy === 1} className="flex shrink-0 items-center">
                    {TOOLCHAIN.map((t) => (
                      <span key={`${copy}-${t}`} className="whitespace-nowrap px-4 text-[12px] text-[var(--dim)]">
                        {t} <span className="text-[var(--accent)]">●</span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              aria-pressed={marqueePaused}
              aria-label={marqueePaused ? "Resume stack ticker" : "Pause stack ticker"}
              onClick={() => setMarqueePaused((p) => !p)}
              className="micro-label shrink-0 border border-[var(--border)] px-2 py-1 text-[var(--dim)] transition-colors hover:text-[var(--accent)]"
            >
              {marqueePaused ? "▶ Play" : "❚❚ Pause"}
            </button>
          </div>
        </section>

        {/* ---------- featured rail ---------- */}
        <section aria-label="Featured projects" className="mt-12">
          <SectionHead
            label="Hidden gems · Featured"
            title="Featured in the registry"
            right={`${featured.length} of ${PROJECTS.length} projects`}
          />
          <div
            className="rail-scroll -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3"
            aria-label="Featured projects, scroll horizontally"
          >
            {featured.map((p) => (
              <ProjectCard
                key={p.name}
                project={p}
                rank={PROJECTS.indexOf(p) + 1}
                featured
              />
            ))}
          </div>
        </section>

        {/* ---------- project registry ---------- */}
        <section id="projects" className="mt-14 scroll-mt-20" aria-label="Projects">
          <SectionHead
            label="Registry / Browse all projects"
            title="Discover the work"
            right={`${visibleProjects.length} shown`}
          />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <label htmlFor="project-search" className="sr-only">
                Search projects
              </label>
              <input
                id="project-search"
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects, stack, status…"
                autoComplete="off"
                className="w-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 pr-16 text-sm text-[var(--text)] placeholder:text-[var(--dim)]"
              />
              <span
                aria-hidden="true"
                className="micro-label pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 border border-[var(--border)] px-1.5 py-0.5 text-[var(--dim)]"
              >
                Ctrl K
              </span>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="project-sort" className="micro-label text-[var(--dim)]">
                Sort by
              </label>
              <select
                id="project-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as "registry" | "name")}
                aria-label="Sort projects"
                className="border border-[var(--border)] bg-[var(--surface)] px-2 py-2.5 text-[12px] uppercase tracking-wider text-[var(--text)]"
              >
                <option value="registry">Registry order</option>
                <option value="name">Name A–Z</option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filter projects by category">
            {categories.map((c) => (
              <button
                key={c.name}
                type="button"
                aria-pressed={category === c.name}
                aria-label={`Filter by ${c.name}, ${c.count} projects`}
                onClick={() => setCategory(c.name)}
                className={`micro-label border px-2.5 py-1.5 transition-colors ${
                  category === c.name
                    ? "border-[var(--accent)] text-[var(--accent)]"
                    : "border-[var(--border)] text-[var(--dim)] hover:text-[var(--text)]"
                }`}
              >
                {c.name === "ALL" ? "All projects" : c.name}{" "}
                <span className="opacity-70">{c.count}</span>
              </button>
            ))}
          </div>

          {visibleProjects.length > 0 ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProjects.map((p) => (
                <ProjectCard key={p.name} project={p} rank={PROJECTS.indexOf(p) + 1} />
              ))}
            </div>
          ) : (
            <div className="mt-5 border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
              <p className="micro-label text-[var(--dim)]">Registry / 0 results</p>
              <p className="mt-2 text-sm text-[var(--body)]">
                No projects match “{query}” in {category}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategory("ALL");
                }}
                className="mt-4 border border-[var(--accent-dim)] px-4 py-2 text-sm font-bold text-[var(--accent)] transition-colors hover:bg-[var(--surface-2)]"
              >
                Clear search →
              </button>
            </div>
          )}
        </section>

        {/* ---------- whoami + machine card ---------- */}
        <section id="whoami" className="mt-14 scroll-mt-20" aria-label="About">
          <SectionHead label="Profile / whoami" title="Two altitudes, one engineer" />
          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <div className="border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="space-y-4 text-sm leading-7 text-[var(--body)]">
                <p>
                  At application altitude I design how money moves: corporate dividend
                  payouts split per payment and routed over IPS instant payments or SARIE,
                  pain.001 messages flowing through ESB and B2B channels, Spring Boot
                  services on OpenShift that have to be right every single time.
                </p>
                <p>
                  At kernel altitude I ask how the machine itself decides: which task the
                  scheduler ran and why, what execve lineage a process carries, what a
                  binary really does under Ghidra. eBPF is the bridge — observability
                  with receipts.
                </p>
                <p>
                  Based in <span className="text-[var(--text)]">Riyadh</span>, from{" "}
                  <span className="text-[var(--text)]">Kerala</span> (BCA + MCA, University
                  of Kerala). Currently deepening the systems side — funded PhD research
                  in eBPF / scheduling is the next process I want to spawn.
                </p>
              </div>
              <div className="mt-5 border-t border-[var(--border)] pt-4 text-[13px] leading-7">
                <p className="text-[var(--dim)]"># ~/.config/athul/facts.toml</p>
                {FACTS.map(([k, v]) => (
                  <p key={k}>
                    <span className="text-[var(--accent)]">{k}</span>
                    <span className="text-[var(--dim)]"> = </span>
                    <span className="text-[var(--body)]">{v}</span>
                  </p>
                ))}
              </div>
            </div>

            {/* fastfetch machine card, registry/install-card style */}
            <div className="h-fit border border-[var(--border)] bg-[var(--surface)] p-5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="micro-label text-[var(--accent)]">Machine / fastfetch</p>
                <p className="micro-label text-[var(--dim)]">T480s</p>
              </div>
              <p className="mt-3 text-sm">
                <span className="font-bold text-[var(--accent)]">athul</span>
                <span className="text-[var(--dim)]">@</span>
                <span className="font-bold text-[var(--text)]">riyadh</span>
              </p>
              <p aria-hidden="true" className="text-[var(--border)]">─────────────────────</p>
              <dl className="mt-2 space-y-2.5">
                {SPECS.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[92px_1fr] gap-2 text-[13px] leading-5">
                    <dt className="micro-label pt-0.5 font-bold text-[var(--accent)]">{k}</dt>
                    <dd className="text-[var(--body)]">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3">
                <p className="micro-label text-[var(--dim)]">Local time</p>
                <p className="text-[12px] text-[var(--accent)]">
                  <RiyadhClock />
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- skills registry ---------- */}
        <section id="skills" className="mt-14 scroll-mt-20" aria-label="Skills">
          <SectionHead
            label="Registry / Skill areas"
            title="Installed capabilities"
            right={`${SKILLS.length} areas · ${TOOLCHAIN.length} tools`}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SKILLS.map((s, i) => (
              <article key={s.name} className="border border-[var(--border)] bg-[var(--surface)] p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="micro-label text-[var(--dim)]">
                    #{String(i + 1).padStart(3, "0")} · {s.group}
                  </p>
                  <Badge>{s.level >= 90 ? "Core" : s.level >= 80 ? "Advanced" : "Working"}</Badge>
                </div>
                <h3 className="mt-3 text-[15px] font-bold leading-snug text-[var(--text)]">{s.name}</h3>
                <p className="mt-1.5 text-[13px] leading-5 text-[var(--body)]">{s.note}</p>
                <p className="micro-label mt-3 text-[var(--dim)]">
                  Depth <span className="text-[var(--accent)]">{s.level >= 90 ? "Core" : s.level >= 80 ? "Advanced" : "Working"}</span>
                  {" · "}Self-assessed
                </p>
              </article>
            ))}
          </div>
          <div className="mt-5 border border-[var(--border)] bg-[var(--surface)] p-4">
            <p className="micro-label text-[var(--dim)]">
              Toolchain <span className="text-[var(--accent)]">{TOOLCHAIN.length}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {TOOLCHAIN.map((t) => (
                <Chip key={t}>{t}</Chip>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- experience hairline rows ---------- */}
        <section id="experience" className="mt-14 scroll-mt-20" aria-label="Experience">
          <SectionHead
            label="Log / git log --oneline career"
            title="Experience"
            right={`${EXPERIENCE.length} entries`}
          />
          <ol>
            {EXPERIENCE.map((e) => (
              <li
                key={e.title}
                className="grid gap-1 border-t border-[var(--border)] py-5 first:border-t-0 sm:grid-cols-[120px_1fr] sm:gap-6"
              >
                <p className="micro-label pt-1 font-bold text-[var(--accent)]">{e.when}</p>
                <div>
                  <h3 className="text-base font-bold text-[var(--text)]">{e.title}</h3>
                  <p className="mt-0.5 text-[13px] text-[var(--dim)]">{e.place}</p>
                  <p className="mt-2 max-w-[65ch] text-sm leading-6 text-[var(--body)]">{e.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- terminal ---------- */}
        <section id="terminal" className="mt-14 scroll-mt-20" aria-label="Interactive terminal">
          <SectionHead label="Console / ./terminal --interactive" title="Try the shell" right="help ↵" />
          <Terminal onTheme={setTheme} />
        </section>

        {/* ---------- contact ---------- */}
        <section id="contact" className="mt-14 scroll-mt-20" aria-label="Contact">
          <SectionHead label="Registry / Contact" title="Open a channel" right={`${LINKS.length} links`} />
          <p className="max-w-[65ch] text-sm leading-6 text-[var(--body)]">
            Open to conversations about solution architecture, fintech platforms, eBPF /
            kernel research, and funded PhD opportunities in systems. The fastest signal:
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {LINKS.map((l, i) => (
              <article key={l.id} className="border border-[var(--border)] bg-[var(--surface)] p-4">
                <p className="micro-label text-[var(--dim)]">
                  #{String(i + 1).padStart(3, "0")} · {l.label}
                </p>
                <h3 className="mt-3 break-words text-[15px] font-bold text-[var(--text)]">{l.handle}</h3>
                <p className="micro-label mt-2 text-[var(--dim)]">
                  Channel <span className="text-[var(--accent)]">Open</span>
                </p>
                <div className="mt-4 flex gap-2">
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open Athul's ${l.label} profile`}
                    className="flex-1 bg-[var(--accent)] px-3 py-2 text-center text-[12px] font-bold text-[var(--on-accent)] transition-opacity hover:opacity-85"
                  >
                    open ↗
                  </a>
                  <button
                    type="button"
                    aria-label={`Copy Athul's ${l.label} handle`}
                    onClick={async () => {
                      if (await copyText(l.handle)) {
                        setCopiedLink(l.id);
                        window.setTimeout(() => setCopiedLink(null), 1600);
                      }
                    }}
                    className="flex-1 border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[12px] text-[var(--body)] transition-colors hover:border-[var(--accent-dim)] hover:text-[var(--accent)]"
                  >
                    {copiedLink === l.id ? "copied ✓" : "copy handle"}
                  </button>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-6 text-sm leading-6 text-[var(--body)]">
            Architect by day, kernel explorer by night — if your team needs both
            altitudes, you know where to find me.
          </p>
        </section>

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-5">
          <p className="micro-label text-[var(--dim)]">
            <span className="text-[var(--accent)]">THESYNTAXMIND</span> / Athul P Sudheer
          </p>
          <p className="micro-label text-[var(--dim)]">
            React + Bun · GitHub Pages · <RiyadhClock />
          </p>
        </footer>
      </main>
    </div>
  );
}
