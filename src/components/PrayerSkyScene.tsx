import { memo, useEffect, useMemo, useState } from "react";
import { zonedNow } from "@/lib/prayerLocation";
import { computeSky, type SkyTimes } from "@/lib/skyState";

const W = 1200;
const H = 500;
const HORIZON = 410;
const LANTERN = "#ffcf7a";

function seeded(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STARS = (() => {
  const rnd = seeded(1447);
  return Array.from({ length: 80 }, () => ({
    x: rnd() * W,
    y: rnd() * 330,
    r: 0.6 + rnd() * 1.4,
    d: (rnd() * 4).toFixed(2),
    s: (2.5 + rnd() * 3).toFixed(2),
  }));
})();

const CLOUDS = [
  { y: 90, s: 1.1, dur: 160, delay: -20, o: 1 },
  { y: 150, s: 0.8, dur: 120, delay: -70, o: 0.85 },
  { y: 60, s: 0.6, dur: 200, delay: -130, o: 0.7 },
  { y: 200, s: 0.95, dur: 140, delay: -100, o: 0.75 },
];

/** Original Andalusian-style palm silhouette (local coordinates, base at 0,0). */
const Palm = ({ x, s, color }: { x: number; s: number; color: string }) => (
  <g transform={`translate(${x} ${HORIZON + 6}) scale(${s})`} stroke={color} fill="none" strokeLinecap="round">
    <path d="M0 0 C4 -40 2 -80 10 -120" strokeWidth={7} />
    <g strokeWidth={5}>
      <path d="M10 -120 C-10 -130 -30 -122 -46 -104" />
      <path d="M10 -120 C30 -132 52 -126 66 -106" />
      <path d="M10 -120 C0 -146 -22 -152 -38 -146" />
      <path d="M10 -120 C22 -148 44 -154 58 -146" />
      <path d="M10 -120 C10 -142 14 -158 8 -170" />
    </g>
  </g>
);

const Minaret = ({ x, color, lights }: { x: number; color: string; lights: number }) => (
  <g fill={color}>
    <rect x={x} y={205} width={24} height={HORIZON - 205} />
    <rect x={x - 6} y={252} width={36} height={8} rx={2} />
    <rect x={x - 4} y={312} width={32} height={6} rx={2} />
    <path d={`M${x - 2} 207 L${x + 12} 168 L${x + 26} 207 Z`} />
    <rect x={x + 11} y={150} width={2.5} height={20} />
    <circle cx={x + 12.2} cy={148} r={3} />
    <rect x={x + 8} y={272} width={8} height={14} rx={4} fill={LANTERN} opacity={lights} />
    <rect x={x + 8} y={332} width={8} height={14} rx={4} fill={LANTERN} opacity={lights * 0.85} />
  </g>
);

const Mosque = ({ color, lights }: { color: string; lights: number }) => (
  <g>
    <g fill={color}>
      {/* wings / arcades */}
      <rect x={360} y={372} width={120} height={HORIZON - 372} />
      <rect x={720} y={372} width={120} height={HORIZON - 372} />
      {/* main hall */}
      <rect x={465} y={338} width={270} height={HORIZON - 338} />
      {/* drum + central dome */}
      <rect x={543} y={322} width={114} height={20} rx={3} />
      <path d="M545 324 C545 280 568 260 600 244 C632 260 655 280 655 324 Z" />
      <rect x={598.6} y={222} width={2.8} height={24} />
      <path d="M600 206 a9 9 0 1 0 7 15 a7 7 0 1 1 -7 -15z" />
      {/* side domes */}
      <path d="M467 340 C467 316 480 304 495 298 C510 304 523 316 523 340 Z" />
      <path d="M677 340 C677 316 690 304 705 298 C720 304 733 316 733 340 Z" />
      <rect x={494} y={284} width={2} height={15} />
      <rect x={704} y={284} width={2} height={15} />
    </g>
    <Minaret x={418} color={color} lights={lights} />
    <Minaret x={758} color={color} lights={lights} />
    {/* lit horseshoe-arch windows */}
    <g fill={LANTERN} opacity={lights}>
      {[488, 518, 548, 578, 606, 636, 666, 696].map((x) => (
        <path key={x} d={`M${x} 402 v-22 a8 8 0 0 1 16 0 v22 z`} />
      ))}
      {[378, 408, 438, 738, 768, 798].map((x) => (
        <path key={x} d={`M${x} 404 v-14 a6 6 0 0 1 12 0 v14 z`} opacity={0.8} />
      ))}
      <circle cx={600} cy={300} r={7} opacity={0.9} />
    </g>
    {/* window glow bloom */}
    <ellipse cx={600} cy={392} rx={170} ry={22} fill={LANTERN} opacity={lights * 0.12} />
  </g>
);

interface PrayerSkySceneProps {
  times?: SkyTimes | null;
  /** IANA zone of the prayer location; the sky follows that zone's clock. */
  timezone?: string;
  className?: string;
}

/** Live, time-accurate sky for the home hero: colours, sun/moon arc and moon phase follow the real day. */
const PrayerSkyScene = ({ times, timezone, className = "" }: PrayerSkySceneProps) => {
  // `?sky=HH:MM` previews any time of day.
  const override = useMemo(() => {
    const v = new URLSearchParams(window.location.search).get("sky");
    const m = v?.match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return null;
    const d = new Date();
    d.setHours(Number(m[1]), Number(m[2]), 0, 0);
    return d;
  }, []);

  const [now, setNow] = useState(() => override ?? zonedNow(timezone));
  useEffect(() => {
    if (override) return;
    setNow(zonedNow(timezone));
    const id = window.setInterval(() => setNow(zonedNow(timezone)), 20_000);
    return () => window.clearInterval(id);
  }, [override, timezone]);

  const sky = useMemo(() => computeSky(now, times), [now, times]);

  const sunVisible = sky.sunProgress > -0.08 && sky.sunProgress < 1.08;
  const sunX = 80 + sky.sunProgress * (W - 160);
  const sunY = HORIZON - Math.sin(Math.PI * Math.min(1, Math.max(0, sky.sunProgress))) * 320 + (sky.sunProgress < 0 || sky.sunProgress > 1 ? 30 : 0);
  const lowSun = sunVisible ? Math.max(0, 1 - (HORIZON - sunY) / 160) : 0;

  const moonVisible = sky.stars > 0.15 && sky.moonProgress >= 0 && sky.moonProgress <= 1;
  const moonX = 120 + sky.moonProgress * (W - 240);
  const moonY = HORIZON - 40 - Math.sin(Math.PI * sky.moonProgress) * 280;
  const MOON_R = 22;
  const lit = (1 - Math.cos(2 * Math.PI * sky.moonAge)) / 2;
  const waxing = sky.moonAge < 0.5;
  const shadowX = moonX + (waxing ? -1 : 1) * 2 * MOON_R * lit;

  const t = "transition: stop-color 3s ease, fill 3s ease, opacity 3s ease";

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={`sky-scene h-full w-full ${className}`}
      role="img"
      aria-hidden
    >
      <style>{`.sky-scene stop, .sky-scene .tr { ${t}; }`}</style>
      <defs>
        <linearGradient id="sky-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky.top} />
          <stop offset="0.55" stopColor={sky.mid} />
          <stop offset="0.85" stopColor={sky.bottom} />
        </linearGradient>
        <radialGradient id="sun-glow">
          <stop offset="0" stopColor={sky.sunColor} stopOpacity="0.9" />
          <stop offset="0.35" stopColor={sky.glow} stopOpacity="0.35" />
          <stop offset="1" stopColor={sky.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="horizon-glow" cx="0.5" cy="1" r="0.8">
          <stop offset="0" stopColor={sky.glow} stopOpacity="0.75" />
          <stop offset="1" stopColor={sky.glow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="moon-glow">
          <stop offset="0" stopColor="#f6f1dc" stopOpacity="0.35" />
          <stop offset="1" stopColor="#f6f1dc" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="meteor" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.9" />
        </linearGradient>
        <mask id="moon-mask">
          <rect x="0" y="0" width={W} height={H} fill="black" />
          <circle cx={moonX} cy={moonY} r={MOON_R} fill="white" />
          <circle cx={shadowX} cy={moonY - 1} r={MOON_R + 0.5} fill="black" />
        </mask>
      </defs>

      <rect width={W} height={H} fill="url(#sky-grad)" />
      <ellipse className="tr" cx={sunVisible ? sunX : W / 2} cy={HORIZON} rx={700} ry={220} fill="url(#horizon-glow)" opacity={0.35 + lowSun * 0.5} />

      {/* stars */}
      <g className="tr" opacity={sky.stars}>
        {STARS.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#fff"
            className="sky-twinkle"
            style={{ animationDelay: `${s.d}s`, animationDuration: `${s.s}s` }}
          />
        ))}
        <line x1="0" y1="0" x2="90" y2="0" stroke="url(#meteor)" strokeWidth="1.6" strokeLinecap="round" className="sky-meteor" />
      </g>

      {/* moon (real phase) */}
      {moonVisible && (
        <g className="tr" opacity={Math.min(1, sky.stars * 1.4)}>
          <circle cx={moonX} cy={moonY} r={MOON_R * 4} fill="url(#moon-glow)" opacity={0.3 + lit * 0.7} />
          <circle cx={moonX} cy={moonY} r={MOON_R} fill="#f4efd8" mask="url(#moon-mask)" />
        </g>
      )}

      {/* sun */}
      {sunVisible && (
        <g>
          <circle cx={sunX} cy={sunY} r={150} fill="url(#sun-glow)" />
          <circle className="tr" cx={sunX} cy={sunY} r={34} fill={sky.sunColor} />
        </g>
      )}

      {/* drifting clouds */}
      <g className="tr" fill={sky.cloud} opacity={sky.cloudOpacity}>
        {CLOUDS.map((c, i) => (
          <g key={i} className="sky-drift" style={{ animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s` }}>
            <g transform={`translate(0 ${c.y}) scale(${c.s})`} opacity={c.o}>
              <ellipse cx="60" cy="20" rx="60" ry="16" />
              <ellipse cx="38" cy="10" rx="30" ry="18" />
              <ellipse cx="80" cy="6" rx="34" ry="22" />
              <ellipse cx="112" cy="16" rx="26" ry="14" />
            </g>
          </g>
        ))}
      </g>

      {/* birds at dawn & dusk */}
      <g className="tr" opacity={sky.birds} stroke={sky.near} strokeWidth="2" fill="none" strokeLinecap="round">
        <g className="sky-drift" style={{ animationDuration: "55s", animationDelay: "-12s" }}>
          <g transform="translate(0 170)">
            <path d="M0 0 q6 -6 12 0 q6 -6 12 0" />
            <path d="M30 -14 q5 -5 10 0 q5 -5 10 0" />
            <path d="M22 16 q4 -4 8 0 q4 -4 8 0" />
          </g>
        </g>
      </g>

      {/* far hills with distant domes */}
      <g className="tr" fill={sky.far}>
        <path d="M0 382 C150 352 300 374 450 362 C600 350 750 377 900 357 C1050 342 1150 367 1200 360 L1200 500 L0 500Z" />
        <path d="M150 366 a18 18 0 0 1 36 0 Z M960 356 a22 22 0 0 1 44 0 Z M1050 352 h5 v-40 h-5 z M230 360 h4 v-30 h-4z" />
      </g>

      {/* ground, mosque, palms */}
      <g className="tr" fill={sky.near}>
        <g transform={`translate(600 ${HORIZON}) scale(0.8) translate(-600 -${HORIZON})`}>
          <Mosque color={sky.near} lights={sky.lights} />
        </g>
        <path d="M0 410 C200 400 400 414 600 408 C800 402 1000 415 1200 404 L1200 500 L0 500Z" />
      </g>
      <Palm x={150} s={1} color={sky.near} />
      <Palm x={215} s={0.75} color={sky.near} />
      <Palm x={1030} s={0.9} color={sky.near} />
      <Palm x={1095} s={1.15} color={sky.near} />
    </svg>
  );
};

export default memo(PrayerSkyScene);
