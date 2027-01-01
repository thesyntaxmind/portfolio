import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Companion, FxLayer, MorphName, Tilt, DotGridHero, type Character } from "./fx";

/* ------------------------------------------------------------------ */
/* Data — Athul's public profile                                       */
/* ------------------------------------------------------------------ */

type Theme = "green" | "amber" | "cyan" | "magenta";
type Shape = "torus" | "cube" | "sphere" | "knot" | "dna";

const THEME_COLORS: Record<Theme, string> = {
  green: "#4ade80",
  amber: "#fbbf24",
  cyan: "#22d3ee",
  magenta: "#e879f9",
};

const LINKS = [
  { id: "github", label: "GitHub", handle: "@thesyntaxmind", url: "https://github.com/thesyntaxmind" },
  { id: "linkedin", label: "LinkedIn", handle: "in/athulpsudheer", url: "https://www.linkedin.com/in/athulpsudheer" },
  { id: "x", label: "X", handle: "@syntax_min9", url: "https://x.com/syntax_min9" },
  { id: "reddit", label: "Reddit", handle: "u/thesyntaxmind", url: "https://www.reddit.com/user/thesyntaxmind/" },
] as const;

const ROLES = [
  "Solution Architect @ Al Rajhi Bank",
  "Linux / eBPF explorer",
  "Kubernetes & OpenShift engineer",
  "Fintech systems builder — Riyadh",
  "Reverse-engineering hobbyist",
];

const SKILLS = [
  { name: "Java · Spring Boot", level: 92, note: "core banking & B2B services" },
  { name: "Solution Architecture", level: 90, note: "ESB, integration, payment rails" },
  { name: "Linux · eBPF · kernel tracing", level: 88, note: "syscalls, scheduling, provenance" },
  { name: "Kubernetes · OpenShift · DevOps", level: 85, note: "containers in regulated fintech" },
  { name: "Reverse Engineering", level: 78, note: "Ghidra, JADX, binary analysis" },
  { name: "Wireless Comms & Security", level: 72, note: "RF, protocols, lab tinkering" },
];

const PROJECTS = [
  {
    name: "sched-provenance/",
    tag: "eBPF · kernel",
    status: "M0 implemented",
    desc: "Traces CPU scheduling decisions with eBPF and records why a task ran where it did — scheduler provenance you can actually audit.",
    stack: ["eBPF", "C", "Linux kernel", "bpftrace"],
  },
  {
    name: "exec-lineage/",
    tag: "eBPF · security",
    status: "exploring",
    desc: "Follows execve lineage across process trees to reconstruct who spawned what — a syscall-level family tree for incident forensics.",
    stack: ["eBPF", "syscalls", "tracepoints"],
  },
  {
    name: "dividend-payout-platform/",
    tag: "fintech · work",
    status: "in production path",
    desc: "Corporate dividend payouts at bank scale: bulk files split per payment, routed over IPS instant payments or SARIE by threshold, pain.001 messages through ESB/B2B channels.",
    stack: ["Java", "Spring Boot", "ESB", "pain.001", "IPS / SARIE"],
  },
  {
    name: "recover-map/",
    tag: "forensics · tooling",
    status: "MVP built",
    desc: "Maps account-recovery trails across services — which resets, sessions and devices touched an identity, in one timeline.",
    stack: ["TypeScript", "forensics", "identity"],
  },
  {
    name: "rea-lab/",
    tag: "reverse engineering",
    status: "ongoing",
    desc: "A personal RE workstation: Ghidra + JADX pipelines, agent-assisted static analysis of binaries and Android apps on my own hardware.",
    stack: ["Ghidra", "JADX", "Arch Linux"],
  },
  {
    name: "homelab-thinkpad/",
    tag: "linux · daily driver",
    status: "always tuning",
    desc: "ThinkPad T480s on Omarchy (Arch + Hyprland): LiteLLM gateway routing local AI harnesses, Tailscale mesh, dotfiles as code.",
    stack: ["Arch", "Hyprland", "Tailscale", "LiteLLM"],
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

/* ------------------------------------------------------------------ */
/* Animated 3D ASCII renderer (torus / cube / sphere)                  */
/* ------------------------------------------------------------------ */

const CHARS = ".,-~:;=!*#$@";
const POINT_COUNT = 11200;

type PointCloud = { pos: Float32Array; nor: Float32Array };

const cloudCache = new Map<Shape, PointCloud>();

function buildCloud(shape: Shape): PointCloud {
  const cached = cloudCache.get(shape);
  if (cached) return cached;
  const pos: number[] = [];
  const nor: number[] = [];
  const push = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => {
    pos.push(x, y, z);
    nor.push(nx, ny, nz);
  };

  if (shape === "torus") {
    const R1 = 1;
    const R2 = 2;
    const nu = 160;
    const nv = POINT_COUNT / nu; // 70
    for (let i = 0; i < nu; i++) {
      const phi = (i / nu) * Math.PI * 2;
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);
      for (let j = 0; j < nv; j++) {
        const theta = (j / nv) * Math.PI * 2;
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const cx = R2 + R1 * ct;
        push(cx * cp, cx * sp, R1 * st, ct * cp, ct * sp, st);
      }
    }
  } else if (shape === "sphere") {
    const R = 3;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < POINT_COUNT; i++) {
      const y = 1 - (i / (POINT_COUNT - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = golden * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      push(x * R, y * R, z * R, x, y, z);
    }
  } else if (shape === "knot") {
    const nu = 160;
    const nv = POINT_COUNT / nu;
    const center = (t: number): [number, number, number] => {
      const r = (2 + Math.cos(3 * t)) * 0.62;
      return [r * Math.cos(2 * t), r * Math.sin(2 * t), Math.sin(3 * t) * 0.95];
    };
    for (let i = 0; i < nu; i++) {
      const t = (i / nu) * Math.PI * 2;
      const c = center(t);
      const c2 = center(t + 0.01);
      let tx = c2[0] - c[0];
      let ty = c2[1] - c[1];
      let tz = c2[2] - c[2];
      const tl = Math.hypot(tx, ty, tz) || 1;
      tx /= tl; ty /= tl; tz /= tl;
      // arbitrary perpendicular frame
      const ax = Math.abs(tx) < 0.9 ? 1 : 0;
      const ay = Math.abs(tx) < 0.9 ? 0 : 1;
      let nx = ay * tz - 0 * ty;
      let ny = 0 * tx - ax * tz;
      let nz = ax * ty - ay * tx;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      const bx = ty * nz - tz * ny;
      const by = tz * nx - tx * nz;
      const bz = tx * ny - ty * nx;
      for (let j = 0; j < nv; j++) {
        const a = (j / nv) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const ox = (nx * ca + bx * sa) * 0.42;
        const oy = (ny * ca + by * sa) * 0.42;
        const oz = (nz * ca + bz * sa) * 0.42;
        push(c[0] + ox, c[1] + oy, c[2] + oz, ox / 0.42, oy / 0.42, oz / 0.42);
      }
    }
  } else if (shape === "dna") {
    const strand = Math.floor(POINT_COUNT * 0.45);
    const rungs = POINT_COUNT - strand * 2;
    for (let sIdx = 0; sIdx < 2; sIdx++) {
      const phase = sIdx * Math.PI;
      for (let i = 0; i < strand; i++) {
        const u = i / strand;
        const t = u * Math.PI * 5 + phase;
        const y = (u - 0.5) * 5.4;
        const cxp = Math.cos(t) * 1.15;
        const czp = Math.sin(t) * 1.15;
        const a = i * 2.39996; // golden-angle jitter around the strand core
        const ox = Math.cos(a) * 0.17;
        const oz = Math.sin(a) * 0.17;
        push(cxp + ox, y, czp + oz, Math.cos(t), 0.25, Math.sin(t));
      }
    }
    for (let i = 0; i < rungs; i++) {
      const level = Math.floor(i / 28);
      const u = (level % 40) / 40;
      const t = u * Math.PI * 5;
      const y = (u - 0.5) * 5.4;
      const f = (i % 28) / 27;
      const x = Math.cos(t) * 1.15 * (1 - 2 * f);
      const z = Math.sin(t) * 1.15 * (1 - 2 * f);
      push(x, y, z, 0, 1, 0);
    }
  } else {
    const S = 1.73; // bounding radius ≈ 3, matching torus/sphere
    const g = 43;
    for (let i = 0; i < g; i++) {
      const u = (i / (g - 1)) * 2 - 1;
      for (let j = 0; j < g; j++) {
        const v = (j / (g - 1)) * 2 - 1;
        push(u * S, v * S, S, 0, 0, 1);
        push(u * S, v * S, -S, 0, 0, -1);
        push(u * S, S, v * S, 0, 1, 0);
        push(u * S, -S, v * S, 0, -1, 0);
        push(S, u * S, v * S, 1, 0, 0);
        push(-S, u * S, v * S, -1, 0, 0);
      }
    }
    // pad to exactly POINT_COUNT so shapes can morph point-to-point
    let k = 0;
    while (pos.length / 3 < POINT_COUNT) {
      push(pos[k] ?? 0, pos[k + 1] ?? 0, pos[k + 2] ?? 0, nor[k] ?? 0, nor[k + 1] ?? 0, nor[k + 2] ?? 1);
      k += 3;
    }
  }

  const cloud: PointCloud = {
    pos: new Float32Array(pos.slice(0, POINT_COUNT * 3)),
    nor: new Float32Array(nor.slice(0, POINT_COUNT * 3)),
  };
  cloudCache.set(shape, cloud);
  return cloud;
}

const smootherstep = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

function Ascii3D({ shape, paused, color }: { shape: Shape; paused: boolean; color: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fpsRef = useRef<HTMLSpanElement>(null);
  const tiltRef = useRef({ x: 0, z: 0, tx: 0, tz: 0 });
  const liveRef = useRef({ shape, paused, color });
  liveRef.current = { shape, paused, color };
  const animRef = useRef<{
    fromPos: Float32Array;
    fromNor: Float32Array;
    to: PointCloud;
    curPos: Float32Array;
    curNor: Float32Array;
    morphStart: number;
    shape: Shape;
    camT: number;
    last: number;
    fpsFrames: number;
    fpsSince: number;
    stride: number;
  } | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const initial = buildCloud(liveRef.current.shape);
    animRef.current = {
      fromPos: new Float32Array(initial.pos),
      fromNor: new Float32Array(initial.nor),
      to: initial,
      curPos: new Float32Array(initial.pos),
      curNor: new Float32Array(initial.nor),
      morphStart: performance.now() - 2000,
      shape: liveRef.current.shape,
      camT: 0,
      last: performance.now(),
      fpsFrames: 0,
      fpsSince: performance.now(),
      stride: 1,
    };

    let cols = 96;
    let rows = 42;
    let cssW = 320;
    let cssH = 220;
    let cellW = 3;
    let cellH = 5;
    let fontPx = 6;
    let zbuf = new Float32Array(cols * rows);
    let shade = new Int8Array(cols * rows);
    let atlas: HTMLCanvasElement | null = null;
    let atlasColor = "";
    let spriteW = 1;
    let spriteH = 1;
    const buildAtlas = (color: string) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      spriteW = Math.max(1, Math.ceil(cellW * dpr));
      spriteH = Math.max(1, Math.ceil(cellH * dpr));
      atlas = document.createElement("canvas");
      atlas.width = spriteW * 10;
      atlas.height = spriteH;
      const actx = atlas.getContext("2d");
      if (!actx) return;
      actx.setTransform(dpr, 0, 0, dpr, 0, 0);
      actx.font = `700 ${fontPx}px "JetBrains Mono", ui-monospace, monospace`;
      actx.textAlign = "center";
      actx.textBaseline = "middle";
      actx.fillStyle = color;
      for (let b = 0; b < 10; b++) {
        actx.globalAlpha = 0.34 + b * 0.073;
        const ch = CHARS[Math.min(CHARS.length - 1, 1 + b)] ?? "@";
        actx.fillText(ch, (b * spriteW) / dpr + cellW / 2, cellH / 2);
      }
      atlasColor = color;
    };

    const resize = () => {
      cssW = Math.max(240, wrap.clientWidth);
      cols = cssW < 420 ? 80 : 104;
      rows = Math.round(cols * 0.44);
      cellW = cssW / cols;
      fontPx = cellW / 0.602; // JetBrains Mono advance ≈ 0.602em
      cellH = fontPx * 0.96;
      cssH = rows * cellH;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      zbuf = new Float32Array(cols * rows);
      shade = new Int8Array(cols * rows);
      buildAtlas(liveRef.current.color);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.03 },
    );
    io.observe(wrap);

    let raf = 0;
    const frame = (nowMs: number) => {
      raf = requestAnimationFrame(frame);
      const anim = animRef.current;
      if (!anim || !visible || document.hidden) {
        if (anim) anim.last = nowMs;
        return;
      }
      const dt = Math.min(0.05, (nowMs - anim.last) / 1000);
      anim.last = nowMs;
      const live = liveRef.current;

      // shape morph: ease point cloud from current pose to the new shape
      if (live.shape !== anim.shape) {
        anim.fromPos.set(anim.curPos);
        anim.fromNor.set(anim.curNor);
        anim.to = buildCloud(live.shape);
        anim.shape = live.shape;
        anim.morphStart = reduced ? nowMs - 2000 : nowMs;
      }
      const morphT = Math.min(1, (nowMs - anim.morphStart) / 1400);
      const ease = smootherstep(morphT);
      const { curPos, curNor, fromPos, fromNor } = anim;
      const toPos = anim.to.pos;
      const toNor = anim.to.nor;
      if (morphT < 1) {
        for (let i = 0; i < curPos.length; i++) {
          const a = fromPos[i] ?? 0;
          curPos[i] = a + ((toPos[i] ?? 0) - a) * ease;
          const b = fromNor[i] ?? 0;
          curNor[i] = b + ((toNor[i] ?? 0) - b) * ease;
        }
      } else if (curPos !== toPos) {
        curPos.set(toPos);
        curNor.set(toNor);
      }

      // cinematic camera: slow orbit + pitch sway + dolly breathing + roll,
      // all delta-time driven so 60Hz and 120Hz displays move identically
      if (!live.paused && !reduced) anim.camT += dt;
      const t = anim.camT;
      const tilt = tiltRef.current;
      const damp = 1 - Math.exp(-dt * 3.2);
      tilt.x += (tilt.tx - tilt.x) * damp;
      tilt.z += (tilt.tz - tilt.z) * damp;

      const yaw = t * 0.42 + tilt.z;
      const pitch = 0.85 + Math.sin(t * 0.21) * 0.38 + tilt.x;
      const roll = Math.sin(t * 0.16) * 0.07;
      const dist = 5.35 + Math.sin(t * 0.3) * 0.5; // dolly in / out
      const driftX = Math.sin(t * 0.13) * cols * 0.02;
      const driftY = Math.cos(t * 0.17) * rows * 0.03;

      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cx = Math.cos(pitch);
      const sx = Math.sin(pitch);
      const cr = Math.cos(roll);
      const sr = Math.sin(roll);
      const scale = cols * 0.64;
      const cxp = cols / 2 + driftX;
      const cyp = rows / 2 + driftY;

      zbuf.fill(0);
      shade.fill(-1);
      for (let i = 0; i < POINT_COUNT; i += anim.stride) {
        const o = i * 3;
        const x = curPos[o] ?? 0;
        const y = curPos[o + 1] ?? 0;
        const z = curPos[o + 2] ?? 0;
        // yaw (Y), then pitch (X), then roll (Z)
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        const x3 = x1 * cr - y2 * sr;
        const y3 = x1 * sr + y2 * cr;
        const zz = z2 + dist;
        if (zz <= 0.5) continue;
        const ooz = 1 / zz;
        const xp = Math.floor(cxp + x3 * ooz * scale);
        const yp = Math.floor(cyp - y3 * ooz * scale * 0.6);
        if (xp < 0 || xp >= cols || yp < 0 || yp >= rows) continue;
        const idx = xp + yp * cols;
        if (ooz <= (zbuf[idx] ?? 0)) continue;
        // rotate the normal the same way for lighting
        const nx = curNor[o] ?? 0;
        const ny = curNor[o + 1] ?? 0;
        const nz = curNor[o + 2] ?? 0;
        const nx1 = nx * cy + nz * sy;
        const nz1 = -nx * sy + nz * cy;
        const ny2 = ny * cx - nz1 * sx;
        const nz2 = ny * sx + nz1 * cx;
        const lum = nx1 * -0.45 + ny2 * 0.72 + nz2 * -0.53;
        const depth = Math.max(0, Math.min(1, (ooz - 0.12) * 4));
        const s = Math.max(0, Math.min(9, Math.floor((((lum + 1) / 2) * 0.78 + depth * 0.22) * 10)));
        zbuf[idx] = ooz;
        shade[idx] = s;
      }

      // draw: pre-rendered glyph sprites, single pass — no per-cell fillText,
      // no shadow/blur, so glyphs stay razor sharp at high FPS
      if (!atlas || atlasColor !== live.color) buildAtlas(live.color);
      ctx.clearRect(0, 0, cssW, cssH);
      if (atlas) {
        for (let r = 0; r < rows; r++) {
          const base = r * cols;
          const dy = r * cellH;
          for (let c = 0; c < cols; c++) {
            const b = shade[base + c] ?? -1;
            if (b >= 0) {
              ctx.drawImage(atlas, b * spriteW, 0, spriteW, spriteH, c * cellW, dy, cellW, cellH);
            }
          }
        }
      }

      // live FPS readout
      anim.fpsFrames += 1;
      if (nowMs - anim.fpsSince >= 500) {
        const fps = Math.round((anim.fpsFrames * 1000) / (nowMs - anim.fpsSince));
        if (fpsRef.current) {
          fpsRef.current.textContent = `${fps} FPS · ${cols}×${rows} ASCII`;
        }
        // adaptive density: shed points before shedding frames
        if (fps < 54 && anim.stride < 6) anim.stride += 1;
        else if (fps > 59 && anim.stride > 1) anim.stride -= 1;
        anim.fpsFrames = 0;
        anim.fpsSince = nowMs;
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label={`Animated 3D ASCII ${shape} with cinematic camera movement. Move your pointer over it to tilt.`}
      className="relative select-none touch-pan-y"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        tiltRef.current.tx = ((e.clientY - r.top) / r.height - 0.5) * 1.1;
        tiltRef.current.tz = ((e.clientX - r.left) / r.width - 0.5) * 1.6;
      }}
      onPointerLeave={() => {
        tiltRef.current.tx = 0;
        tiltRef.current.tz = 0;
      }}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block w-full" />
      <span
        ref={fpsRef}
        aria-hidden="true"
        className="absolute right-1 top-0 rounded border border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_72%,transparent)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent)]"
      >
        — FPS
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Matrix rain overlay                                                 */
/* ------------------------------------------------------------------ */

function MatrixRain({ color }: { color: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    const glyphs = "アィウェオカキクケコサシスセソ0123456789<>/\\|=+*eBPF";
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const font = 15;
    let cols = Math.floor(w / font);
    let drops = Array.from({ length: cols }, () => Math.random() * -60);
    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      cols = Math.floor(w / font);
      drops = Array.from({ length: cols }, () => Math.random() * -60);
    };
    window.addEventListener("resize", onResize);
    const id = window.setInterval(() => {
      ctx.fillStyle = "rgba(0,0,0,0.08)";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = color;
      ctx.font = `${font}px monospace`;
      for (let i = 0; i < cols; i++) {
        const ch = glyphs[Math.floor(Math.random() * glyphs.length)] ?? "0";
        ctx.fillText(ch, i * font, (drops[i] ?? 0) * font);
        if ((drops[i] ?? 0) * font > h && Math.random() > 0.976) drops[i] = 0;
        drops[i] = (drops[i] ?? 0) + 1;
      }
    }, 50);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("resize", onResize);
    };
  }, [color]);
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-25"
    />
  );
}

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

function useTypewriter(lines: string[]) {
  const [text, setText] = useState("");
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setText(lines[0] ?? "");
      return undefined;
    }
    let line = 0;
    let ch = 0;
    let deleting = false;
    let timer = 0;
    const step = () => {
      if (document.hidden) {
        timer = window.setTimeout(step, 1000);
        return;
      }
      const current = lines[line % lines.length] ?? "";
      if (!deleting) {
        ch += 1;
        setText(current.slice(0, ch));
        if (ch >= current.length) {
          deleting = true;
          timer = window.setTimeout(step, 2100);
          return;
        }
        timer = window.setTimeout(step, 42);
      } else {
        ch -= 1;
        setText(current.slice(0, ch));
        if (ch <= 0) {
          deleting = false;
          line += 1;
          timer = window.setTimeout(step, 320);
          return;
        }
        timer = window.setTimeout(step, 18);
      }
    };
    timer = window.setTimeout(step, 350);
    return () => window.clearTimeout(timer);
  }, [lines]);
  return text;
}

function formatUptime(ms: number) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  if (h > 0) return `${h}h ${m % 60}m ${s % 60}s`;
  if (m > 0) return `${m}m ${s % 60}s`;
  return `${s}s`;
}

/* ------------------------------------------------------------------ */
/* App                                                                 */
/* ------------------------------------------------------------------ */

type TermLine = { id: number; kind: "cmd" | "out" | "err" | "sys"; text: string };

const COMMANDS = [
  "help", "whoami", "skills", "projects", "experience", "education", "hulk", "spider", "smash", "thwip", "code",
  "contact", "links", "fastfetch", "neofetch", "ls", "cat", "clear",
  "date", "echo", "theme", "shape", "matrix", "open", "hire", "sudo",
  "uname", "pwd", "history", "ping", "coffee", "exit",
];

const HELP = `available commands:
  whoami        who is Athul?
  skills        skill bars, terminal edition
  projects      ls ~/projects
  experience    git log of a career
  education     degrees
  contact       links (github / linkedin / x / reddit)
  fastfetch     back to the top panel
  theme <name>  green | amber | cyan | magenta
  shape <name>  torus | knot | dna | cube | sphere
  matrix        toggle the rain
  open <site>   github | linkedin | x | reddit
  hire          the important one
  hulk/spider   summon the resident character
  smash/thwip   you know what to do
  code          open the GitHub code URL
  clear         wipe the scrollback
  ...plus ls, cat, date, echo, uname, ping, coffee, exit
tip: ↑/↓ history · Tab completes · click a chip below`;

let lineId = 0;
const mkLine = (kind: TermLine["kind"], text: string): TermLine => ({ id: ++lineId, kind, text });

export function App() {
  const [theme, setTheme] = useState<Theme>("green");
  const [shape, setShape] = useState<Shape>("torus");
  const [paused, setPaused] = useState(false);
  const [matrix, setMatrix] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [character, setCharacter] = useState<Character>("hulk");
  const [actionTick, setActionTick] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [activeSection, setActiveSection] = useState("fastfetch");
  const [bootStep, setBootStep] = useState(0);
  const startedAt = useRef(Date.now());


  const [lines, setLines] = useState<TermLine[]>([
    mkLine("sys", "athul-os 6.12 (portfolio edition) — tty1"),
    mkLine("out", "Welcome. This whole page is a terminal — type `help`, or tap a command chip."),
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const termScrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setBootStep(4);
      return undefined;
    }
    const id = window.setInterval(() => {
      setBootStep((s) => {
        if (s >= 4) {
          window.clearInterval(id);
          return s;
        }
        return s + 1;
      });
    }, 260);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = termScrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  // Cinematic section entrances, with a safety reveal so nothing stays hidden
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const safety = window.setTimeout(() => els.forEach((el) => el.classList.add("in")), 4000);
    const sectionIo = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActiveSection(e.target.id);
        }
      },
      { rootMargin: "-38% 0px -52% 0px" },
    );
    document.querySelectorAll("section[id]").forEach((el) => sectionIo.observe(el));
    return () => {
      io.disconnect();
      sectionIo.disconnect();
      window.clearTimeout(safety);
    };
  }, []);


  const scrollTo = (id: string) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  const copyLink = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(id);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  };

  const runCommand = (raw: string) => {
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
        scrollTo("whoami");
        break;
      case "skills":
        push(
          SKILLS.map(
            (s) =>
              `${s.name.padEnd(34)} ${"█".repeat(Math.round(s.level / 5))}${"░".repeat(20 - Math.round(s.level / 5))} ${s.level}%`,
          ).join("\n"),
        );
        scrollTo("skills");
        break;
      case "projects":
        push(PROJECTS.map((p) => `${p.name.padEnd(30)} ${p.tag} — ${p.status}`).join("\n"));
        scrollTo("projects");
        break;
      case "experience":
      case "work":
        push(EXPERIENCE.map((e) => `* ${e.when.padEnd(10)} ${e.title}`).join("\n"));
        scrollTo("experience");
        break;
      case "education":
        push("MCA 2020–2022 · University of Kerala · First Class with Distinction\nBCA 2017–2020 · University of Kerala");
        break;
      case "contact":
      case "links":
        push(LINKS.map((l) => `${l.label.padEnd(10)} ${l.handle}  ${l.url}`).join("\n"));
        scrollTo("contact");
        break;
      case "fastfetch":
      case "neofetch":
        push("athul@riyadh — see the panel at the top ↑ (it's live, try tilting the torus)");
        scrollTo("fastfetch");
        break;
      case "ls":
        push("about.txt  skills/  projects/  experience.log  contact.md  .secrets (nice try)");
        break;
      case "cat":
        if (arg === "about.txt") push("Solution Architect. Linux person. Fintech by day, kernel by night.");
        else if (arg === "contact.md") push(LINKS.map((l) => `- ${l.label}: ${l.url}`).join("\n"));
        else if (arg === ".secrets") push("cat: .secrets: Permission denied. The eBPF tracer saw that.", "err");
        else push(`cat: ${arg || "(nothing)"}: No such file. Try: cat about.txt`, "err");
        break;
      case "clear":
        setLines([]);
        return;
      case "date": {
        const d = new Date();
        const date = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Riyadh", weekday: "short", day: "2-digit", month: "short", year: "numeric",
        }).format(d);
        const time = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Riyadh", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
        }).format(d);
        push(`${date} · ${time} AST (Asia/Riyadh)`);
        break;
      }
      case "echo":
        push(rest.join(" ") || "");
        break;
      case "theme":
        if (arg === "green" || arg === "amber" || arg === "cyan" || arg === "magenta") {
          setTheme(arg);
          push(`phosphor → ${arg}. CRT recalibrated.`);
        } else push("usage: theme green|amber|cyan|magenta", "err");
        break;
      case "shape":
        if (arg === "torus" || arg === "cube" || arg === "sphere" || arg === "knot" || arg === "dna") {
          setShape(arg);
          push(`3D ASCII → ${arg}. Scroll up and tilt it.`);
          scrollTo("fastfetch");
        } else push("usage: shape torus|knot|dna|cube|sphere", "err");
        break;
      case "matrix":
        setMatrix((m) => !m);
        push(matrix ? "matrix rain: off. Back to reality." : "matrix rain: on. Wake up, Neo… (run `matrix` again to stop)");
        break;
      case "open": {
        const link = LINKS.find((l) => l.id === arg);
        if (link) {
          push(`opening ${link.url} …`);
          window.open(link.url, "_blank", "noopener,noreferrer");
        } else push("usage: open github|linkedin|x|reddit", "err");
        break;
      }
      case "hire":
        push(
          "✓ sudo hire-athul: permission granted.\nFastest route: LinkedIn DM or GitHub — links in the contact section below.",
        );
        scrollTo("contact");
        break;
      case "sudo":
        if (rest.join(" ").toLowerCase().includes("hire")) {
          push("✓ [sudo] password for visitor: ******** — accepted. See contact section ↓");
          scrollTo("contact");
        } else push("visitor is not in the sudoers file. This incident will be reported to the eBPF tracer.", "err");
        break;
      case "uname":
        push("Linux athul-riyadh 6.12.0-portfolio #1 SMP PREEMPT x86_64 GNU/Linux");
        break;
      case "pwd":
        push("/home/athul/portfolio");
        break;
      case "history":
        push(history.length ? history.map((h, i) => `  ${i + 1}  ${h}`).join("\n") : "(empty)");
        break;
      case "ping":
        push("PING riyadh: 64 bytes · time=0.42ms · TTL=64 — he's reachable. Try `contact`.");
        break;
      case "hulk":
        setCharacter("hulk");
        setActionTick((n) => n + 1);
        push("HULK IS HERE. HULK LIVES IN THIS PORTFOLIO NOW. TAP HIM.");
        break;
      case "spider":
      case "spiderman":
        setCharacter("spider");
        setActionTick((n) => n + 1);
        push("Spider-sense tingling… he's hanging around the corner. Tap him.");
        break;
      case "smash":
        setCharacter("hulk");
        setActionTick((n) => n + 1);
        setShaking(true);
        window.setTimeout(() => setShaking(false), 360);
        push("💥 HULK SMASH! (bugs fear this portfolio)");
        break;
      case "thwip":
        setCharacter("spider");
        setActionTick((n) => n + 1);
        push("THWIP! Web deployed. No bugs escaped.");
        break;
      case "code":
      case "url":
      case "github":
        push("code → https://github.com/thesyntaxmind  (opening…)");
        window.open("https://github.com/thesyntaxmind", "_blank", "noopener,noreferrer");
        break;
      case "coffee":
        push("☕ brewing… error: coffee.service is masked. Tea, then. (karak, obviously)");
        break;
      case "exit":
      case "logout":
        push("logout: there is no exit. Only scroll. (Or close the tab — no hard feelings.)");
        break;
      case "rm":
        push("rm: permission denied. This portfolio has immutable attributes (chattr +i).", "err");
        break;
      case "cd":
        push("cd: you're already home. ~/portfolio is where the good stuff is.");
        break;
      default:
        push(`bash: ${cmd}: command not found — type \`help\``, "err");
    }

    setLines((prev) => [...prev.slice(-120), ...out]);
    if (trimmed) setHistory((prev) => [...prev, trimmed]);
    setHistIdx(-1);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const idx = histIdx === -1 ? history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(idx);
      setInput(history[idx] ?? "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx === -1) return;
      const idx = histIdx + 1;
      if (idx >= history.length) {
        setHistIdx(-1);
        setInput("");
      } else {
        setHistIdx(idx);
        setInput(history[idx] ?? "");
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const partial = input.trim().toLowerCase();
      if (!partial) return;
      const match = COMMANDS.find((c) => c.startsWith(partial));
      if (match) setInput(match);
    }
  };

  const bootLines = [
    "[  OK  ] Reached target portfolio.target",
    "[  OK  ] Mounted /home/athul/projects",
    "[  OK  ] Started eBPF tracer (sched-provenance)",
    "[  OK  ] fastfetch.service — rendering ASCII…",
  ];

  const specs: [string, string][] = [
    ["OS", "Arch Linux (Omarchy) x86_64"],
    ["Host", "ThinkPad T480s · Riyadh, Saudi Arabia"],
    ["Role", "Solution Architect @ Al Rajhi Bank"],
    ["Kernel", "Linux — eBPF, syscalls, CPU scheduling"],
    ["WM", "Hyprland · terminal-first workflow"],
    ["Stack", "Java · Spring Boot · Kubernetes · OpenShift"],
    ["Focus", "Fintech integration × low-level systems"],
    ["Languages", "Malayalam · English · Hindi"],
  ];

  const nav = [
    ["fastfetch", "fastfetch"],
    ["whoami", "whoami"],
    ["skills", "skills"],
    ["projects", "projects"],
    ["experience", "experience"],
    ["terminal", "terminal"],
    ["contact", "contact"],
  ] as const;

  const quips: Record<Character, Record<string, string>> = {
    hulk: {
      fastfetch: "HULK CHECK SPECS. STRONG MACHINE.",
      whoami: "ATHUL STRONGEST ARCHITECT.",
      skills: "SKILLS BIG. HULK APPROVE.",
      projects: "HULK SMASH BUGS HERE.",
      experience: "ATHUL FIGHT MANY SYSTEMS.",
      terminal: "TYPE HELP. HULK WAIT.",
      contact: "HIRE ATHUL. NOW.",
    },
    spider: {
      fastfetch: "Nice rig. Web-slinger approved.",
      whoami: "Your friendly neighbourhood architect.",
      skills: "Spider-sense says: hire him.",
      projects: "I webbed these bugs already.",
      experience: "With great power… great uptime.",
      terminal: "Type help — I'll watch.",
      contact: "Thwip him a message!",
    },
  };

  return (
    <div className={`crt crt-flicker min-h-screen bg-[var(--bg)] text-[var(--text)] ${theme !== "green" ? `theme-${theme}` : ""} ${shaking ? "page-shake" : ""}`}>
      <FxLayer />
      <Companion
        character={character}
        quip={quips[character][activeSection] ?? quips[character].fastfetch ?? ""}
        actionTick={actionTick}
        onToggle={() => setCharacter((c) => (c === "hulk" ? "spider" : "hulk"))}
        onAction={(c) => {
          if (c === "hulk") {
            setShaking(true);
            window.setTimeout(() => setShaking(false), 360);
          }
        }}
      />
      {matrix && <MatrixRain color={THEME_COLORS[theme]} />}

      {/* ---------- window chrome / nav ---------- */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 pt-safe sm:gap-3 sm:py-2.5">
          <span className="flex shrink-0 gap-1.5" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-[#f87171]" />
            <span className="h-3 w-3 rounded-full bg-[#fbbf24]" />
            <span className="h-3 w-3 rounded-full bg-[#4ade80]" />
          </span>
          <span className="min-w-0 flex-1 truncate text-sm lg:flex-none">
            <span className="font-bold text-[var(--accent)]">athul@riyadh</span>
            <span className="hidden text-[var(--dim)] min-[420px]:inline">: ~/portfolio</span>
            <span className="hidden text-[var(--dim)] xl:inline"> — zsh</span>
          </span>
          <nav aria-label="Sections" className="ml-auto hidden items-center gap-1 lg:flex">
            {nav.map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollTo(id)}
                data-active={activeSection === id}
                className={`navlink rounded px-2 py-1 text-sm transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--accent)] ${activeSection === id ? "font-bold text-[var(--accent)]" : "text-[var(--dim)]"}`}
              >
                ./{label}
              </button>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-1 lg:ml-2" role="group" aria-label="Terminal colour theme">
            {(Object.keys(THEME_COLORS) as Theme[]).map((t) => (
              <button
                key={t}
                type="button"
                aria-label={`${t} phosphor theme`}
                aria-pressed={theme === t}
                onClick={() => setTheme(t)}
                className={`h-6 w-6 shrink-0 rounded-full border-2 transition-transform hover:scale-110 sm:h-8 sm:w-8 ${theme === t ? "border-[var(--text)]" : "border-transparent"}`}
                style={{ backgroundColor: THEME_COLORS[t] }}
              />
            ))}
          </div>
        </div>
        <nav aria-label="Sections" className="no-scrollbar flex flex-nowrap gap-1 overflow-x-auto px-4 pb-2 lg:hidden">
          {nav.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => scrollTo(id)}
              data-active={activeSection === id}
              className={`navlink shrink-0 whitespace-nowrap rounded border px-2.5 py-1 text-xs transition-all active:scale-90 ${activeSection === id ? "border-[var(--accent)] font-bold text-[var(--accent)]" : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)]"}`}
            >
              ./{label}
            </button>
          ))}
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-16">
        {/* ---------- boot + hero ---------- */}
        <section className="relative overflow-hidden pt-6" aria-label="Introduction">
          <DotGridHero color={THEME_COLORS[theme]} />
          <div className="hero-text relative z-10">
          <div className="min-h-[5.5rem] text-xs leading-5 text-[var(--dim)] sm:text-sm" aria-hidden="true">
            {bootLines.slice(0, bootStep).map((l) => (
              <p key={l}>
                <span className="text-[var(--accent)]">{l.slice(0, 8)}</span>
                {l.slice(8)}
              </p>
            ))}
          </div>

          <p className="mt-2 text-sm text-[var(--dim)]">
            <span className="text-[var(--magenta)]">athul@riyadh</span>
            <span className="text-[var(--cyan)]"> ~/portfolio</span> $ whoami
          </p>
          <h1 className="mt-3">
            <MorphName />
          </h1>
          <p className="mt-2 text-lg font-bold sm:text-2xl">
            Athul P Sudheer <span className="text-[var(--dim)]">—</span>{" "}
            <span className="text-[var(--amber)]">Solution Architect @ Al Rajhi Bank</span>
          </p>
          <p className="mt-1 text-base font-bold text-[var(--dim)] sm:text-lg" aria-hidden="true">
            <TypewriterRole />
            <span className="cursor-blink ml-0.5 inline-block h-[1em] w-[0.55em] translate-y-[0.15em] bg-[var(--accent)]" />
          </p>
          <p className="mt-4 max-w-2xl leading-7 text-[var(--dim)]">
            I architect corporate banking systems in Riyadh — payment rails, ESB/B2B
            integrations, Kubernetes in regulated fintech — and spend my nights below
            the syscall boundary: eBPF tracing, CPU scheduling, reverse engineering.
            This page is my terminal. Everything on it actually runs.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => scrollTo("contact")}
              className="rounded bg-[var(--accent)] px-4 py-2.5 font-bold text-[var(--on-accent)] transition-transform hover:-translate-y-0.5"
            >
              $ ./hire-me
            </button>
            <a
              href="https://github.com/thesyntaxmind"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Athul's GitHub code"
              className="rounded border border-[var(--accent-dim)] px-4 py-2.5 font-bold text-[var(--accent)] transition-all hover:-translate-y-0.5 hover:bg-[var(--surface-2)]"
            >
              $ ./code ↗
            </a>
            <button
              type="button"
              onClick={() => scrollTo("projects")}
              className="rounded border border-[var(--accent-dim)] px-4 py-2.5 font-bold text-[var(--accent)] transition-colors hover:bg-[var(--surface-2)]"
            >
              $ ls ~/projects
            </button>
            <button
              type="button"
              onClick={() => {
                scrollTo("terminal");
                window.setTimeout(() => inputRef.current?.focus(), 500);
              }}
              className="rounded border border-[var(--border)] px-4 py-2.5 text-[var(--dim)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)]"
            >
              $ open terminal_
            </button>
          </div>
          </div>
        </section>

        {/* ---------- marquee ---------- */}
        <div aria-hidden="true" className="mt-10 overflow-hidden border-y border-[var(--border)] py-2 text-sm font-bold text-[var(--dim)]">
          <div className="marquee-track">
            {[0, 1].map((n) => (
              <span key={n} className="whitespace-nowrap pr-2">
                {"eBPF ✦ LINUX KERNEL ✦ KUBERNETES ✦ OPENSHIFT ✦ JAVA ✦ SPRING BOOT ✦ IPS / SARIE ✦ REVERSE ENGINEERING ✦ CPU SCHEDULING ✦ SYSCALLS ✦ FINTECH ✦ RIYADH ✦ "}
              </span>
            ))}
          </div>
        </div>

        {/* ---------- fastfetch ---------- */}
        <section id="fastfetch" className="reveal mt-12 scroll-mt-28" aria-label="Fastfetch panel">
          <div className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] shadow-[0_0_50px_color-mix(in_srgb,var(--accent)_10%,transparent)]">
            <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-sm">
              <span className="text-[var(--magenta)]">athul@riyadh</span>
              <span className="text-[var(--cyan)]">~</span>
              <span>$ fastfetch</span>
              <span className="ml-auto hidden text-xs text-[var(--dim)] sm:inline">
                {"host athul@riyadh"}
              </span>
            </div>
            <div className="grid items-center gap-2 p-4 sm:p-6 lg:grid-cols-2">
              <div>
                <Ascii3D shape={shape} paused={paused} color={THEME_COLORS[theme]} />
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                  {(["torus", "knot", "dna", "cube", "sphere"] as Shape[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={shape === s}
                      onClick={() => setShape(s)}
                      className={`rounded border px-3 py-1.5 text-xs font-bold transition-colors ${
                        shape === s
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                          : "border-[var(--border)] text-[var(--dim)] hover:text-[var(--accent)]"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-pressed={paused}
                    onClick={() => setPaused((p) => !p)}
                    className="rounded border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--dim)] transition-colors hover:text-[var(--accent)]"
                  >
                    {paused ? "▶ resume spin" : "❚❚ pause"}
                  </button>
                </div>
                <p className="mt-2 text-center text-xs text-[var(--dim)]">
                  live 3D ASCII · cinematic camera · shapes morph — tilt it with your pointer
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-base font-bold">
                  <span className="text-[var(--accent)]">athul</span>
                  <span className="text-[var(--dim)]">@</span>
                  <span className="text-[var(--accent)]">riyadh</span>
                </p>
                <p className="text-[var(--dim)]" aria-hidden="true">─────────────────────</p>
                <dl className="mt-2 space-y-1.5 text-sm leading-6">
                  {specs.map(([k, v]) => (
                    <div key={k} className="flex gap-2">
                      <dt className="w-24 shrink-0 font-bold text-[var(--accent)]">{k}</dt>
                      <dd className="min-w-0">{v}</dd>
                    </div>
                  ))}
                  <LiveSpecs startedAt={startedAt.current} />
                </dl>
                <div className="mt-4 space-y-1.5 text-sm" aria-label="Curiosity meter">
                  <p>
                    <span className="font-bold text-[var(--accent)]">Curiosity</span>{" "}
                    <span className="text-[var(--amber)]">{"█".repeat(18)}</span>
                    <span className="text-[var(--dim)]">{"░".repeat(2)} 92%</span>
                  </p>
                  <p>
                    <span className="font-bold text-[var(--accent)]">Caffeine&nbsp;</span>{" "}
                    <span className="text-[var(--amber)]">{"█".repeat(13)}</span>
                    <span className="text-[var(--dim)]">{"░".repeat(7)} 65%</span>
                  </p>
                </div>
                <div className="mt-4 flex gap-1" aria-hidden="true">
                  {["#f87171", "#fbbf24", "#4ade80", "#22d3ee", "#818cf8", "#e879f9", "#c9d8cc", "#7d9484"].map((c) => (
                    <span key={c} className="h-4 w-7 rounded-sm" style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- whoami ---------- */}
        <section id="whoami" className="reveal mt-16 scroll-mt-28" aria-label="About">
          <SectionTitle cmd="cat about.txt" />
          <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
            <div className="space-y-4 leading-7 text-[var(--dim)]">
              <p>
                <span className="text-[var(--text)]">Two altitudes, one engineer.</span> At
                application altitude I design how money moves: corporate dividend payouts
                split per payment and routed over IPS instant payments or SARIE, pain.001
                messages flowing through ESB and B2B channels, Spring Boot services on
                OpenShift that have to be right every single time.
              </p>
              <p>
                At kernel altitude I ask how the machine itself decides: which task the
                scheduler ran and why, what execve lineage a process carries, what a binary
                really does under Ghidra. eBPF is the bridge — observability with receipts.
              </p>
              <p>
                Based in <span className="text-[var(--text)]">Riyadh</span>, from{" "}
                <span className="text-[var(--text)]">Kerala</span> (BCA + MCA, University of
                Kerala). Currently deepening the systems side — funded PhD research in
                eBPF / scheduling is the next process I want to spawn.
              </p>
            </div>
            <div className="h-fit rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4 text-sm leading-7">
              <p className="text-[var(--dim)]"># ~/.config/athul/facts.toml</p>
              {[
                ["location", '"Riyadh, Saudi Arabia"'],
                ["role", '"Solution Architect"'],
                ["employer", '"Al Rajhi Bank"'],
                ["os", '"Arch (Omarchy) + Hyprland"'],
                ["editor", '"terminal-first, always"'],
                ["research", '["eBPF", "scheduling", "syscalls"]'],
                ["languages", '["Malayalam", "English", "Hindi"]'],
              ].map(([k, v]) => (
                <p key={k} className="flex flex-wrap gap-x-2">
                  <span className="text-[var(--cyan)]">{k}</span>
                  <span className="text-[var(--dim)]">=</span>
                  <span className="text-[var(--amber)]">{v}</span>
                </p>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- skills ---------- */}
        <section id="skills" className="reveal mt-16 scroll-mt-28" aria-label="Skills">
          <SectionTitle cmd="htop --skills" />
          <div className="stagger grid gap-x-10 gap-y-5 md:grid-cols-2">
            {SKILLS.map((s, i) => (
              <div key={s.name}>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-bold">{s.name}</h3>
                  <span className="text-sm text-[var(--accent)]">{s.level}%</span>
                </div>
                <div
                  className="mt-1.5 h-3 overflow-hidden rounded-sm bg-[var(--surface-2)]"
                  role="img"
                  aria-label={`${s.name}: ${s.level} percent, self-assessed`}
                >
                  <div
                    className="skill-bar h-full bg-[linear-gradient(90deg,var(--accent-dim),var(--accent))]"
                    style={{ width: `${s.level}%`, animationDelay: `${i * 120}ms` }}
                  />
                </div>
                <p className="mt-1 text-sm text-[var(--dim)]">{s.note}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-2" aria-label="Toolchain">
            {[
              "Linux", "eBPF", "bpftrace", "Java", "Spring Boot", "Kubernetes", "OpenShift",
              "Docker", "ESB", "pain.001", "IPS", "SARIE", "Ghidra", "JADX", "Arch", "Hyprland",
              "Tailscale", "Git", "PostgreSQL", "REST", "DevOps",
            ].map((t) => (
              <span
                key={t}
                className="rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-xs text-[var(--dim)] transition-colors hover:border-[var(--accent-dim)] hover:text-[var(--accent)]"
              >
                {t}
              </span>
            ))}
          </div>
        </section>

        {/* ---------- projects ---------- */}
        <section id="projects" className="reveal mt-16 scroll-mt-28" aria-label="Projects">
          <SectionTitle cmd="ls -la ~/projects" />
          <div className="stagger grid gap-4 md:grid-cols-2">
            {PROJECTS.map((p) => (
              <Tilt key={p.name} className="h-full">
              <article
                className="group h-full rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--accent-dim)] hover:shadow-[0_8px_36px_color-mix(in_srgb,var(--accent)_12%,transparent)]"
              >
                <p className="text-xs text-[var(--dim)]">
                  drwxr-xr-x athul athul <span className="text-[var(--cyan)]">{p.tag}</span>
                </p>
                <h3 className="mt-2 text-lg font-bold text-[var(--accent)]">{p.name}</h3>
                <p className="mt-2 leading-6 text-[var(--dim)]">{p.desc}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {p.stack.map((t) => (
                    <span key={t} className="rounded bg-[var(--surface-2)] px-2 py-0.5 text-xs text-[var(--cyan)]">
                      {t}
                    </span>
                  ))}
                  <span className="ml-auto text-xs text-[var(--amber)]">● {p.status}</span>
                </div>
              </article>
              </Tilt>
            ))}
          </div>
        </section>

        {/* ---------- experience ---------- */}
        <section id="experience" className="reveal mt-16 scroll-mt-28" aria-label="Experience">
          <SectionTitle cmd="git log --oneline career" />
          <ol className="relative space-y-8 border-l border-[var(--border)] pl-6 sm:pl-8">
            {EXPERIENCE.map((e) => (
              <li key={e.title} className="relative">
                <span
                  className="absolute -left-6 top-1.5 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-[var(--bg)] bg-[var(--accent)] sm:-left-8"
                  aria-hidden="true"
                />
                <p className="text-sm text-[var(--amber)]">
                  * {e.when} <span className="text-[var(--dim)]">— {e.place}</span>
                </p>
                <h3 className="mt-1 text-lg font-bold">{e.title}</h3>
                <p className="mt-1 max-w-2xl leading-6 text-[var(--dim)]">{e.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- interactive terminal ---------- */}
        <section id="terminal" className="reveal mt-16 scroll-mt-28" aria-label="Interactive terminal">
          <SectionTitle cmd="./terminal --interactive" />
          <div className="overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[#04070a] shadow-[0_0_50px_color-mix(in_srgb,var(--accent)_10%,transparent)]">
            <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--surface-2)] px-4 py-2 text-sm">
              <span className="flex gap-1.5" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-[#f87171]" />
                <span className="h-3 w-3 rounded-full bg-[#fbbf24]" />
                <span className="h-3 w-3 rounded-full bg-[#4ade80]" />
              </span>
              <span className="text-[var(--dim)]">visitor@athul-os: ~/portfolio</span>
              <button
                type="button"
                onClick={() => runCommand("clear")}
                className="ml-auto rounded px-2 py-0.5 text-xs text-[var(--dim)] hover:text-[var(--accent)]"
              >
                clear
              </button>
            </div>
            <div
              ref={termScrollRef}
              className="h-80 overflow-y-auto p-4 text-sm leading-6"
              onClick={() => inputRef.current?.focus()}
            >
              {lines.map((l) =>
                l.kind === "cmd" ? (
                  <p key={l.id} className="whitespace-pre-wrap break-words">
                    <span className="font-bold text-[var(--accent)]">visitor@athul-os</span>
                    <span className="text-[var(--cyan)]"> ~/portfolio</span>
                    <span className="text-[var(--dim)]"> $ </span>
                    {l.text}
                  </p>
                ) : (
                  <p
                    key={l.id}
                    className={`whitespace-pre-wrap break-words ${
                      l.kind === "err"
                        ? "text-[var(--red)]"
                        : l.kind === "sys"
                          ? "text-[var(--cyan)]"
                          : "text-[var(--dim)]"
                    }`}
                  >
                    {l.text}
                  </p>
                ),
              )}
              <form onSubmit={onSubmit} className="flex items-center gap-0">
                <label htmlFor="terminal-input" className="shrink-0">
                  <span className="font-bold text-[var(--accent)]">visitor@athul-os</span>
                  <span className="hidden text-[var(--cyan)] sm:inline"> ~/portfolio</span>
                  <span className="text-[var(--dim)]"> $&nbsp;</span>
                </label>
                <input
                  id="terminal-input"
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  aria-label="Terminal command input. Type help and press Enter."
                  placeholder="type `help`…"
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  className="min-w-[9rem] flex-1 bg-transparent text-base text-[var(--text)] caret-[var(--accent)] outline-none placeholder:text-[var(--dim)]"
                />
              </form>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2" aria-label="Quick commands">
            {["help", "whoami", "projects", "skills", "theme amber", "shape cube", "matrix", "sudo hire-athul"].map(
              (c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => runCommand(c)}
                  className="rounded border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--dim)] transition-colors hover:border-[var(--accent-dim)] hover:text-[var(--accent)]"
                >
                  $ {c}
                </button>
              ),
            )}
          </div>
        </section>

        {/* ---------- contact ---------- */}
        <section id="contact" className="reveal mt-16 scroll-mt-28" aria-label="Contact">
          <SectionTitle cmd="cat contact.md" />
          <p className="max-w-2xl leading-7 text-[var(--dim)]">
            Open to conversations about solution architecture, fintech platforms,
            eBPF / kernel research, and funded PhD opportunities in systems.
            The fastest signal:
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {LINKS.map((l) => (
              <div
                key={l.id}
                className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--accent-dim)]"
              >
                <p className="text-xs text-[var(--dim)]">[{l.id}]</p>
                <p className="mt-1 text-lg font-bold">{l.label}</p>
                <p className="text-sm text-[var(--cyan)]">{l.handle}</p>
                <div className="mt-4 flex gap-2">
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open Athul's ${l.label} profile`}
                    className="rounded bg-[var(--accent)] px-3 py-1.5 text-sm font-bold text-[var(--on-accent)] transition-transform hover:-translate-y-0.5"
                  >
                    open ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => copyLink(l.id, l.handle)}
                    aria-label={`Copy Athul's ${l.label} handle`}
                    className="rounded border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--dim)] transition-colors hover:text-[var(--accent)]"
                  >
                    {copied === l.id ? "copied ✓" : "copy handle"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-[var(--radius)] border border-dashed border-[var(--accent-dim)] bg-[var(--surface)] p-6 text-center">
            <p className="text-sm text-[var(--dim)]">$ sudo hire-athul --now</p>
            <p className="glow mt-2 text-xl font-bold text-[var(--accent)] sm:text-2xl">
              [sudo] permission granted.
            </p>
            <p className="mx-auto mt-2 max-w-xl leading-6 text-[var(--dim)]">
              Architect by day, kernel explorer by night — if your team needs both
              altitudes, you know where to find me.
            </p>
          </div>
        </section>

        <footer className="mt-16 border-t border-[var(--border)] pt-6 text-sm text-[var(--dim)]">
          <p>
            <span className="text-[var(--magenta)]">athul@riyadh</span>
            <span className="text-[var(--cyan)]"> ~/portfolio</span> $ exit
          </p>
          <p className="mt-1">
            logout · process exited with code <span className="text-[var(--accent)]">0</span> ·
            rendered live in your browser — ASCII, 3D and all · <FooterClock />
          </p>
        </footer>
      </main>
    </div>
  );
}

/* Isolated so per-second / per-keystroke updates never re-render the page
   (that was competing with the ASCII renderer's frame budget). */
function TypewriterRole() {
  return <>{useTypewriter(ROLES.slice(1))}</>;
}

function riyadhParts(now: number) {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Riyadh", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  }).format(now);
  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Riyadh", weekday: "short", day: "2-digit", month: "short", year: "numeric",
  }).format(now);
  return { time, date };
}

function LiveSpecs({ startedAt }: { startedAt: number }) {
  const now = useNow(1000);
  const { time, date } = riyadhParts(now);
  return (
    <>
      <div className="flex gap-2">
        <dt className="w-24 shrink-0 font-bold text-[var(--accent)]">Uptime</dt>
        <dd className="min-w-0">{formatUptime(now - startedAt)}</dd>
      </div>
      <div className="flex gap-2">
        <dt className="w-24 shrink-0 font-bold text-[var(--accent)]">Riyadh</dt>
        <dd className="min-w-0">{time} AST · {date}</dd>
      </div>
    </>
  );
}

function FooterClock() {
  const now = useNow(1000);
  const { time, date } = riyadhParts(now);
  return <>{date}, {time} AST</>;
}

function SectionTitle({ cmd }: { cmd: string }) {
  return (
    <h2 className="mb-6 text-lg font-bold sm:text-xl">
      <span className="text-[var(--magenta)]">athul@riyadh</span>
      <span className="text-[var(--cyan)]"> ~/portfolio</span>
      <span className="text-[var(--dim)]"> $ </span>
      <span className="text-[var(--accent)]">{cmd}</span>
    </h2>
  );
}
