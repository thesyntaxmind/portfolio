import { useEffect, useRef, useState, type ReactNode } from "react";

/* ------------------------------------------------------------------ */
/* Morphing name ASCII — ATHUL in many forms, scramble transitions     */
/* ------------------------------------------------------------------ */

const NAME_FORMS: { name: string; art: string }[] = [
  {
    name: "block",
    art: String.raw` █████╗ ████████╗██╗  ██╗██╗   ██╗██╗
██╔══██╗╚══██╔══╝██║  ██║██║   ██║██║
███████║   ██║   ███████║██║   ██║██║
██╔══██║   ██║   ██╔══██║██║   ██║██║
██║  ██║   ██║   ██║  ██║╚██████╔╝███████╗
╚═╝  ╚═╝   ╚═╝   ╚═╝  ╚═╝ ╚═════╝ ╚══════╝`,
  },
  {
    name: "slant",
    art: String.raw`    ___  ________  __  ____  ____
   /   |/_  __/ / / / / / / / /
  / /| | / / / /_/ / / / / / /
 / ___ |/ / / __  / /_/ / / /___
/_/  |_/_/ /_/ /_/\____/ /_____/`,
  },
  {
    name: "outline",
    art: String.raw`█▀▀█ ▀█▀ █  █ █  █ █
█▄▄█  █  █▀▀█ █  █ █
█  █  █  █  █ █▄▄█ █▄▄`,
  },
  {
    name: "wire",
    art: String.raw`   /\  |''|''|  |  |  |  |  |
  /  \    |    |--|  |  |  |
 /----\   |    |  |  |  |  |
/      \  |    |  |   \/   |__|`,
  },
  {
    name: "pixel",
    art: String.raw`▄▀█ ▀█▀ █▄█ █ █ █
█▀█  █  █ █ █▄█ █▄▄`,
  },
  {
    name: "dotmatrix",
    art: [
      " ■■■  ■■■■■ ■   ■ ■   ■ ░■■■■",
      "■   ■   ■   ■   ■ ■   ■ ░■■■■",
      "■■■■■   ■   ■■■■■ ■   ■ ░■■■■",
      "■   ■   ■   ■   ■ ■   ■ ░■■■■",
      "■   ■   ■   ■   ■  ■■■  ░░░░░",
    ].join("\n"),
  },
  {
    name: "braille",
    art: String.raw`⠁⠉⠁ ⠞⠞⠞ ⠓⠓⠓ ⠥⠥⠥ ⠇
⠁⠉⠁  ⠞  ⠓⠓⠓ ⠥⠥⠥ ⠇
⠁⠁⠁  ⠞  ⠓⠓⠓ ⠥⠥⠥ ⠇⠇⠇`,
  },
];

const SCRAMBLE = "#@$%&*+=<>|/\\01";

export function MorphName() {
  const [formIdx, setFormIdx] = useState(0);
  const [display, setDisplay] = useState(NAME_FORMS[0]?.art ?? "");
  const prevRef = useRef(NAME_FORMS[0]?.art ?? "");
  const reducedRef = useRef(false);

  useEffect(() => {
    reducedRef.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedRef.current) return undefined;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setFormIdx((i) => (i + 1) % NAME_FORMS.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const target = NAME_FORMS[formIdx]?.art ?? "";
    if (reducedRef.current || prevRef.current === target) {
      setDisplay(target);
      prevRef.current = target;
      return undefined;
    }
    const from = prevRef.current;
    const start = performance.now();
    const duration = 780;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const tLines = target.split("\n");
      const fLines = from.split("\n");
      const rows = Math.max(tLines.length, fLines.length);
      const out: string[] = [];
      for (let r = 0; r < rows; r++) {
        const tLine = tLines[r] ?? "";
        const fLine = fLines[r] ?? "";
        const cols = Math.max(tLine.length, fLine.length);
        let line = "";
        for (let c = 0; c < cols; c++) {
          const tc = tLine[c] ?? " ";
          const fc = fLine[c] ?? " ";
          const threshold = (c / Math.max(1, cols)) * 0.72 + (r / Math.max(1, rows)) * 0.2;
          if (p >= 1 || threshold < p) line += tc;
          else if (tc === " " && fc === " ") line += " ";
          else line += SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)] ?? "#";
        }
        out.push(line.replace(/\s+$/, ""));
      }
      setDisplay(out.join("\n"));
      if (p < 1) raf = requestAnimationFrame(tick);
      else prevRef.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [formIdx]);

  const form = NAME_FORMS[formIdx];
  const big = (form?.art.split("\n").length ?? 6) <= 3;
  const dot = form?.name === "dotmatrix";
  return (
    <div className="relative">
      <div aria-hidden="true" className="pixel-dither pointer-events-none absolute -inset-x-4 -inset-y-3" />
      <button
        type="button"
        onClick={() => setFormIdx((i) => (i + 1) % NAME_FORMS.length)}
        aria-label={`Athul P Sudheer, ASCII name in ${form?.name ?? "block"} form. Tap to morph to the next form.`}
        className="relative block cursor-pointer text-left transition-transform duration-300 hover:scale-[1.015] active:scale-[0.99]"
      >
        <span
          aria-hidden="true"
          className={`ascii-gradient block whitespace-pre font-bold leading-[1.15] ${
            big
              ? "text-[22px] min-[420px]:text-[30px] sm:text-5xl lg:text-6xl"
              : dot
                ? "text-[13px] leading-[1.25] min-[420px]:text-base sm:text-2xl lg:text-3xl"
                : "text-[10px] min-[420px]:text-[13px] sm:text-xl lg:text-2xl"
          }`}
          style={{ minHeight: big ? undefined : "6.9em" }}
        >
          {display}
        </span>
      </button>
      <div className="relative mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[var(--dim)]">
        <span>
          form: <span className="font-bold text-[var(--accent)]">{form?.name}</span> · tap name to morph · <span className="font-bold text-[var(--accent)]">@thesyntaxmind</span>
        </span>
        <span className="flex gap-1" aria-hidden="true">
          {NAME_FORMS.map((f, i) => (
            <span
              key={f.name}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i === formIdx ? "w-5 bg-[var(--accent)]" : "w-1.5 bg-[var(--border)]"
              }`}
            />
          ))}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Dot-matrix hero backdrop — clean pixel wave, pointer ripple         */
/* (replaced the heavy wireframe WebGL knot: calmer, sharper, faster)  */
/* ------------------------------------------------------------------ */

export function DotGridHero({ color }: { color: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorRef = useRef(color);
  colorRef.current = color;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    const spacing = 26;
    const resize = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      w = wrap.clientWidth;
      h = wrap.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let pointerX = -9999;
    let pointerY = -9999;
    let smoothX = -9999;
    let smoothY = -9999;
    const onPointer = (e: PointerEvent) => {
      const r = wrap.getBoundingClientRect();
      pointerX = e.clientX - r.left;
      pointerY = e.clientY - r.top;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    io.observe(wrap);

    let raf = 0;
    let lastRender = 0;
    const start = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - lastRender < 33) return; // calm 30fps backdrop
      lastRender = now;
      if (!visible || document.hidden || w === 0) return;
      const t = reduced ? 0 : (now - start) / 1000;
      if (smoothX < -1000) {
        smoothX = pointerX;
        smoothY = pointerY;
      } else {
        smoothX += (pointerX - smoothX) * 0.08;
        smoothY += (pointerY - smoothY) * 0.08;
      }
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = colorRef.current;
      const scrollFade = Math.max(0.25, 1 - window.scrollY / Math.max(1, h) * 0.7);
      for (let y = spacing / 2; y < h; y += spacing) {
        for (let x = spacing / 2; x < w; x += spacing) {
          const wave = Math.sin(x * 0.012 + y * 0.012 - t * 1.35);
          const dx = x - smoothX;
          const dy = y - smoothY;
          const dist = Math.hypot(dx, dy);
          const ripple = Math.exp(-dist / 190) * Math.sin(dist * 0.045 - t * 4.2);
          const energy = Math.max(0, wave * 0.5 + 0.5 + ripple * 0.9);
          const size = 1.3 + energy * 2.6;
          ctx.globalAlpha = (0.05 + energy * 0.34) * scrollFade;
          ctx.fillRect(x - size / 2, y - size / 2, size, size);
        }
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="block" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Living companion — Hulk / Spider ASCII mascot                       */
/* ------------------------------------------------------------------ */

export type Character = "hulk" | "spider";

const HULK_IDLE = String.raw`     .-""""-.
    /  _  _  \
   |  (o)(o)  |
   |   ____   |
    \  \__/  /
  ___|      |___
 /   |  /\  |   \
| [] | /  \ | [] |
 \___|/____\|___/
     | |  | |
     | |  | |
    _| |  | |_
   (___|  |___)`;
const HULK_FLEX = String.raw` []   .-""""-.   []
  \  /  _  _  \  /
   \|  (o)(o)  |/
    |   ____   |
    |  /    \  |
  __| |  /\  | |__
 /  | | /  \ | |  \
|[] | |/____\| | []|
 \__|    ||    |__/
     | |    | |
     | |    | |
    _| |    | |_
   (___|    |___)`;
const HULK_SMASH = String.raw` []   .-""""-.   []
  \  / >    < \  /
   \|   \/\/   |/
    |  \____/  |
    |   |  |   |
  __|   |/\|   |__
 /  |  /____\  |  \
|[] |    ||    | []|
 \__|  _/  \_  |__/
    /  /    \  \
   /__/      \__\
  * *  CRACK!  * *`;
const SPIDER_IDLE = String.raw`        |
        |
       _|_
      /   \
     | o   o |
      \  ^  /
    __/ | | \__
   /  \_|_|_/  \
  | []  | |  [] |
   \___/   \___/
      /  |  \
     /   |   \
    (_/     \_)`;
const SPIDER_SWING = String.raw`       /
      /
     / _
    / / \
   | |o o|
    \ \_/ /
  __/ | | \__
 /  \_|_|_/  \
| []  | |  [] |
 \___/   \___/
    /  |  \
   /   |   \
  (_/     \_)`;
const SPIDER_THWIP = String.raw`        |
       _|_
      /   \
     | o   o |==>>>
      \  ^  /  * * *
    __/ | | \__
   /  \_|_|_/  \
  | []  | |  [] |
   \___/   \___/
      /  |  \
     /   |   \
    (_/     \_)`;

export function Companion({
  character,
  quip,
  actionTick,
  onToggle,
  onAction,
}: {
  character: Character;
  quip: string;
  actionTick: number;
  onToggle: () => void;
  onAction: (c: Character) => void;
}) {
  const [acting, setActing] = useState(false);
  const [minimized, setMinimized] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches,
  );
  const [scrollFrame, setScrollFrame] = useState(0);
  const [actionQuip, setActionQuip] = useState<string | null>(null);
  const lastTick = useRef(actionTick);

  const doAction = () => {
    setActing(true);
    setActionQuip(character === "hulk" ? "HULK SMASH BUGS!" : "THWIP! 🕸");
    window.setTimeout(() => {
      setActing(false);
      setActionQuip(null);
    }, 1300);
  };

  useEffect(() => {
    if (actionTick !== lastTick.current) {
      lastTick.current = actionTick;
      doAction();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionTick, character]);

  useEffect(() => {
    let raf = 0;
    let idleTimer = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setScrollFrame(Math.floor(window.scrollY / 90) % 2);
      });
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => setScrollFrame(0), 220);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      window.clearTimeout(idleTimer);
    };
  }, []);

  const art = acting
    ? character === "hulk"
      ? HULK_SMASH
      : SPIDER_THWIP
    : character === "hulk"
      ? scrollFrame
        ? HULK_FLEX
        : HULK_IDLE
      : scrollFrame
        ? SPIDER_SWING
        : SPIDER_IDLE;

  if (minimized) {
    return (
      <button
        type="button"
        onClick={() => setMinimized(false)}
        aria-label={`Expand ${character === "hulk" ? "Hulk" : "Spider"} companion`}
        className="fixed bottom-safe-offset-4 right-3 z-40 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[11px] font-bold text-[var(--accent)] shadow-lg transition-transform hover:scale-105 active:scale-90"
      >
        {character === "hulk" ? "HULK +" : "SPIDER +"}
      </button>
    );
  }

  return (
    <div className="fixed bottom-safe-offset-4 right-1 z-40 flex origin-bottom-right scale-[0.52] flex-col items-end gap-1 sm:right-5 sm:scale-100">
      <div
        key={actionQuip ?? quip}
        role="status"
        className="bubble-pop max-w-[7.5rem] text-[10px] sm:max-w-[11rem] sm:text-[11px] rounded-lg rounded-br-none border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] font-bold leading-4 text-[var(--text)] shadow-lg"
      >
        {actionQuip ?? quip}
      </div>
      <button
        type="button"
        aria-label={
          character === "hulk"
            ? "Hulk companion. Tap to smash."
            : "Spider companion. Tap to shoot a web."
        }
        onClick={() => {
          doAction();
          onAction(character);
        }}
        className={`companion-bob block rounded-xl border border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_82%,transparent)] p-1.5 backdrop-blur-sm transition-transform duration-200 hover:scale-105 active:scale-90 ${
          acting ? "companion-action" : ""
        }`}
      >
        <pre
          aria-hidden="true"
          className={`whitespace-pre text-[6.5px] font-bold leading-[1.05] min-[420px]:text-[7.5px] ${
            character === "hulk" ? "text-[#4ade80]" : "text-[#f87171]"
          }`}
          style={{
            textShadow:
              character === "hulk"
                ? "0 0 10px rgba(74,222,128,0.45)"
                : "0 0 10px rgba(248,113,113,0.45)",
          }}
        >
          {art}
        </pre>
        <span className="mt-0.5 block text-center text-[10px] font-bold tracking-wide text-[var(--dim)]">
          {character === "hulk" ? "HULK · tap = smash" : "SPIDER · tap = thwip"}
        </span>
      </button>
      <div className="flex gap-1">
      <button
        type="button"
        onClick={() => setMinimized(true)}
        aria-label="Minimize companion"
        className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--dim)] transition-all hover:text-[var(--accent)] active:scale-90"
      >
        — hide
      </button>
      <button
        type="button"
        onClick={onToggle}
        aria-label={`Switch companion to ${character === "hulk" ? "Spider" : "Hulk"}`}
        className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--dim)] transition-all hover:text-[var(--accent)] active:scale-90"
      >
        ⇄ {character === "hulk" ? "spider" : "hulk"}
      </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Scroll progress, cursor glow, tap ripples                           */
/* ------------------------------------------------------------------ */

export function FxLayer() {
  const barRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const rippleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? window.scrollY / max : 0;
        if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
        document.documentElement.style.setProperty("--sy", String(window.scrollY));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const fine = window.matchMedia("(pointer: fine)").matches;
    let glowRaf = 0;
    const onMove = (e: PointerEvent) => {
      if (!fine) return;
      cancelAnimationFrame(glowRaf);
      glowRaf = requestAnimationFrame(() => {
        if (glowRef.current) {
          glowRef.current.style.transform = `translate(${e.clientX - 160}px, ${e.clientY - 160}px)`;
          glowRef.current.style.opacity = "1";
        }
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const onDown = (e: PointerEvent) => {
      const host = rippleRef.current;
      if (!host) return;
      const ring = document.createElement("span");
      ring.className = "tap-ripple";
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
      host.appendChild(ring);
      window.setTimeout(() => ring.remove(), 700);
    };
    window.addEventListener("pointerdown", onDown, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(glowRaf);
    };
  }, []);

  return (
    <>
      <div
        ref={barRef}
        aria-hidden="true"
        className="fixed left-0 top-0 z-50 h-[3px] w-full origin-left scale-x-0 bg-[var(--accent)] shadow-[0_0_12px_var(--accent)]"
      />
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-0 h-80 w-80 rounded-full opacity-0 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--accent) 13%, transparent) 0%, transparent 65%)",
        }}
      />
      <div ref={rippleRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50" />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 3D tilt wrapper for cards                                           */
/* ------------------------------------------------------------------ */

export function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className={className}
      style={{ transformStyle: "preserve-3d", transition: "transform 0.35s cubic-bezier(0.22,1,0.36,1)" }}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el || e.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -7;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 9;
        el.style.transition = "transform 0.08s linear";
        el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
      }}
      onPointerLeave={() => {
        const el = ref.current;
        if (!el) return;
        el.style.transition = "transform 0.45s cubic-bezier(0.22,1,0.36,1)";
        el.style.transform = "";
      }}
    >
      {children}
    </div>
  );
}
