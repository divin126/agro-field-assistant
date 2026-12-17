import { useId } from "react";
import { Cloud, CloudRain, CloudSun, Sun } from "lucide-react";
import { clamp } from "@/lib/utils";
import type { Cond, HealthStatus, Tone } from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  Weather glyph                                                      */
/* ------------------------------------------------------------------ */

export function WeatherGlyph({ cond, className = "size-6" }: { cond: Cond; className?: string }) {
  if (cond === "rain") return <CloudRain aria-hidden className={`${className} text-sky`} strokeWidth={1.7} />;
  if (cond === "sun") return <Sun aria-hidden className={`${className} text-amber`} strokeWidth={1.7} />;
  if (cond === "cloud") return <Cloud aria-hidden className={`${className} text-cream/70`} strokeWidth={1.7} />;
  return <CloudSun aria-hidden className={`${className} text-amber`} strokeWidth={1.7} />;
}

/* ------------------------------------------------------------------ */
/*  Soil moisture trend                                                */
/* ------------------------------------------------------------------ */

function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const t = 0.2;
    const c1x = p1.x + (p2.x - p0.x) * t;
    const c1y = p1.y + (p2.y - p0.y) * t;
    const c2x = p2.x - (p3.x - p1.x) * t;
    const c2y = p2.y - (p3.y - p1.y) * t;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export function TrendChart({
  values,
  target,
  ariaLabel,
  startLabel,
  endLabel,
}: {
  values: number[];
  target: [number, number];
  ariaLabel: string;
  startLabel: string;
  endLabel: string;
}) {
  const rawId = useId();
  const gid = rawId.replace(/[^a-zA-Z0-9]/g, "");
  const W = 360;
  const H = 186;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 34;
  const n = values.length;
  const lo = Math.min(...values, target[0]) - 6;
  const hi = Math.max(...values, target[1]) + 6;
  const x = (i: number) => padL + (i * (W - padL - padR)) / Math.max(1, n - 1);
  const y = (v: number) => padT + ((hi - v) / (hi - lo)) * (H - padT - padB);
  const points = values.map((v, i) => ({ x: x(i), y: y(v) }));
  const line = smoothPath(points);
  const area = `${line} L ${points[n - 1].x} ${H - padB} L ${points[0].x} ${H - padB} Z`;
  const ticks = [hi - 4, (hi + lo) / 2, lo + 4];
  const last = points[n - 1];
  const first = points[0];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} className="h-auto w-full">
      <defs>
        <linearGradient id={`${gid}-area`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8fe3bb" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#8fe3bb" stopOpacity="0" />
        </linearGradient>
      </defs>

      {ticks.map((t, i) => (
        <g key={i}>
          <line
            x1={padL}
            x2={W - padR}
            y1={y(t)}
            y2={y(t)}
            stroke="rgba(255,255,255,.08)"
            strokeDasharray="3 6"
          />
          <text
            x={padL - 8}
            y={y(t) + 3.5}
            textAnchor="end"
            fill="rgba(244,241,228,.5)"
            style={{ fontFamily: "var(--font-sans)", fontSize: 10.5 }}
          >
            {Math.round(t)}%
          </text>
        </g>
      ))}

      {/* healthy moisture band */}
      <rect
        x={padL}
        y={y(target[1])}
        width={W - padL - padR}
        height={Math.max(2, y(target[0]) - y(target[1]))}
        fill="rgba(169,232,201,.10)"
      />
      <line
        x1={padL}
        x2={W - padR}
        y1={y(target[0])}
        y2={y(target[0])}
        stroke="rgba(169,232,201,.35)"
        strokeDasharray="4 5"
      />

      <path d={area} fill={`url(#${gid}-area)`} />
      <path d={line} fill="none" stroke="#a9e8c9" strokeWidth="2.4" strokeLinecap="round" />

      {points.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={i === n - 1 ? 4.2 : 2.6}
          fill={i === n - 1 ? "#a9e8c9" : "#07231a"}
          stroke="#a9e8c9"
          strokeWidth={i === n - 1 ? 2 : 1.5}
        />
      ))}
      <circle cx={last.x} cy={last.y} r={10} fill="#a9e8c9" opacity="0.16" />

      <text
        x={padL}
        y={H - 8}
        fill="rgba(244,241,228,.56)"
        style={{ fontFamily: "var(--font-sans)", fontSize: 10.5 }}
      >
        {startLabel}
      </text>
      <text
        x={W - padR}
        y={H - 8}
        textAnchor="end"
        fill="rgba(244,241,228,.8)"
        style={{ fontFamily: "var(--font-sans)", fontSize: 10.5, fontWeight: 600 }}
      >
        {endLabel}
      </text>
      <text
        x={first.x + 14}
        y={first.y - 9}
        fill="rgba(244,241,228,.55)"
        style={{ fontFamily: "var(--font-sans)", fontSize: 10.5 }}
      >
        {values[0]}%
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Soil moisture meter (0–100 scale with the healthy band)             */
/* ------------------------------------------------------------------ */

const fillByTone: Record<Tone, string> = {
  healthy: "linear-gradient(90deg,#6fdca8,#cdf08a)",
  attention: "linear-gradient(90deg,#ffd28a,#ffb17a)",
  action: "linear-gradient(90deg,#ffd28a,#ff927a)",
  info: "linear-gradient(90deg,#a6dcff,#a9e8c9)",
  neutral: "linear-gradient(90deg,#d9d6c8,#a9e8c9)",
};

export function MoistureMeter({ value, min, max, tone }: { value: number; min: number; max: number; tone: Tone }) {
  const pct = clamp(value, 0, 100);
  return (
    <div aria-hidden="true" className="relative h-3 w-full">
      <div className="absolute inset-x-0 top-1/2 h-[6px] -translate-y-1/2 rounded-full bg-white/10" />
      <div
        className="absolute top-1/2 h-[6px] -translate-y-1/2 rounded-full border-x border-mint/40 bg-mint/20"
        style={{ left: `${min}%`, width: `${Math.max(0, max - min)}%` }}
      />
      <div
        className="absolute top-1/2 h-[6px] -translate-y-1/2 rounded-full"
        style={{ left: 0, width: `${pct}%`, backgroundImage: fillByTone[tone] }}
      />
      <div
        className="absolute top-1/2 size-[13px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#06231a] bg-cream shadow-[0_0_0_3px_rgba(255,255,255,.14)]"
        style={{ left: `${pct}%` }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  pH scale (4–9) with the healthy band                                */
/* ------------------------------------------------------------------ */

export function PhScale({ value, target }: { value: number; target: [number, number] }) {
  const MIN = 4;
  const MAX = 9;
  const pct = ((clamp(value, MIN, MAX) - MIN) / (MAX - MIN)) * 100;
  const bandLeft = ((target[0] - MIN) / (MAX - MIN)) * 100;
  const bandWidth = ((target[1] - target[0]) / (MAX - MIN)) * 100;
  return (
    <div aria-hidden="true" className="w-full">
      <div className="relative h-3 w-full rounded-full bg-white/10">
        <div
          className="absolute inset-y-0 rounded-full"
          style={{
            left: `${bandLeft}%`,
            width: `${bandWidth}%`,
            backgroundImage: "linear-gradient(90deg,#6fdca8,#cdf08a)",
            opacity: 0.55,
          }}
        />
        <div
          className="absolute top-1/2 size-[17px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#06231a] bg-cream shadow-[0_0_0_4px_rgba(255,255,255,.12)]"
          style={{ left: `${pct}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between px-0.5 text-[10.5px] font-medium text-cream/45">
        {[4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Farm health ring                                                   */
/* ------------------------------------------------------------------ */

const ringColor: Record<HealthStatus, string> = {
  healthy: "#a9e8c9",
  attention: "#ffd28a",
  action: "#ffa184",
};

export function HealthRing({
  score,
  status,
  ariaLabel,
}: {
  score: number;
  status: HealthStatus;
  ariaLabel: string;
}) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const pct = clamp(score, 0, 100) / 100;
  return (
    <div className="relative size-[104px] shrink-0">
      <svg viewBox="0 0 88 88" role="img" aria-label={ariaLabel} className="size-full -rotate-90">
        <circle cx="44" cy="44" r={r} fill="none" stroke="rgba(255,255,255,.10)" strokeWidth="6" />
        <circle
          cx="44"
          cy="44"
          r={r}
          fill="none"
          stroke={ringColor[status]}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: "stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="num text-[2rem] text-cream">{score}</span>
        <span className="text-[10px] font-bold tracking-[0.16em] text-cream/50 uppercase">/100</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Water movement illustration (tank → drip line → roots)              */
/* ------------------------------------------------------------------ */

export function WaterFlow({
  active,
  moisturePct,
  ariaLabel,
}: {
  active: boolean;
  moisturePct: number;
  ariaLabel: string;
}) {
  const rawId = useId();
  const gid = rawId.replace(/[^a-zA-Z0-9]/g, "");
  const drips = [212, 302, 392, 482];
  const plants = [196, 268, 348, 428, 506];
  const waterTop = 236 - (clamp(moisturePct, 0, 100) / 100) * 74;

  return (
    <svg viewBox="0 0 560 250" role="img" aria-label={ariaLabel} className="h-auto w-full">
      <defs>
        <linearGradient id={`${gid}-tank`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9adcec" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#1d5566" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`${gid}-water`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bfe9ff" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#3f92b8" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id={`${gid}-soil`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3d2c1f" />
          <stop offset="100%" stopColor="#20160f" />
        </linearGradient>
        <linearGradient id={`${gid}-leaf`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c3f5d6" />
          <stop offset="100%" stopColor="#4fb98a" />
        </linearGradient>
      </defs>

      {/* water tank */}
      <rect x="22" y="44" width="78" height="114" rx="17" fill={`url(#${gid}-tank)`} stroke="rgba(166,220,255,.4)" />
      <rect x="29" y="92" width="64" height="59" rx="12" fill={`url(#${gid}-water)`} />
      <rect x="22" y="44" width="12" height="114" rx="6" fill="rgba(255,255,255,.12)" />
      <ellipse cx="61" cy="46" rx="35" ry="8" fill="#0b2f3b" stroke="rgba(166,220,255,.35)" />
      <rect x="34" y="158" width="54" height="9" rx="4" fill="#0b2530" />
      <path d="M 61 40 v -8 M 49 42 l -4 -6 M 73 42 l 4 -6" stroke="rgba(166,220,255,.5)" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* main pipe + emitters */}
      <rect x="96" y="109" width="446" height="10" rx="5" fill="#2c5561" stroke="rgba(166,220,255,.22)" />
      <path
        d="M 100 114 H 536"
        fill="none"
        stroke="#bfe9ff"
        strokeWidth="3"
        strokeLinecap="round"
        className={active ? "flow-line" : undefined}
        opacity={active ? 0.95 : 0.3}
      />
      {drips.map((x) => (
        <g key={x}>
          <rect x={x - 2} y="118" width="4" height="12" rx="2" fill="#6fb6cc" />
          <circle cx={x} cy="132" r="2.6" fill="#a6dcff" />
        </g>
      ))}

      {/* soil bed */}
      <rect x="150" y="150" width="392" height="86" rx="18" fill={`url(#${gid}-soil)`} stroke="rgba(255,255,255,.07)" />
      <path d="M 164 150 H 528" stroke="rgba(255,255,255,.12)" strokeWidth="1.5" />
      <rect
        x="158"
        y={waterTop}
        width="376"
        height={Math.max(0, 236 - waterTop)}
        rx="12"
        fill="#8fd0ef"
        opacity="0.2"
      />

      {/* crops and roots */}
      {plants.map((x) => (
        <g key={x}>
          <path
            d={`M ${x} 150 q -8 16 -15 27 M ${x} 150 q 8 15 12 29 M ${x} 150 q 1 18 2 32`}
            fill="none"
            stroke="rgba(232,214,178,.35)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path d={`M ${x} 150 V 128`} stroke="#6cc796" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse
            cx={x - 8}
            cy="136"
            rx="10"
            ry="4.4"
            fill={`url(#${gid}-leaf)`}
            transform={`rotate(-26 ${x - 8} 136)`}
          />
          <ellipse
            cx={x + 8}
            cy="133"
            rx="10"
            ry="4.4"
            fill={`url(#${gid}-leaf)`}
            transform={`rotate(28 ${x + 8} 133)`}
            opacity="0.92"
          />
          <ellipse cx={x} cy="124" rx="3.6" ry="7.5" fill="#a9e8c9" opacity="0.9" />
        </g>
      ))}

      {/* falling droplets (only while the demo is "watering") */}
      {active
        ? drips.map((x, i) => (
            <circle
              key={`drip-${x}`}
              cx={x}
              cy="132"
              r="3"
              fill="#c9eeff"
              className="drip"
              style={{ animationDelay: `${i * 0.34}s` }}
            />
          ))
        : null}
    </svg>
  );
}
