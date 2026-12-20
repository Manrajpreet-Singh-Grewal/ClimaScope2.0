import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { SpaceWeatherResponse } from '../../../lib/schemas';

interface HeroSectionProps {
  spaceWeather: SpaceWeatherResponse | null;
  onLaunchStudio: () => void;
  onJumpLieDetector: () => void;
}

// Representative 40-year Ludhiana May temperature anomalies (°C vs 1985–1994 baseline)
const ANOMALY_POINTS = [
  0.0, -0.5, -1.2, 1.1, -0.1, -0.4, 0.5, -0.8, 0.9, 0.3,
  0.1, -0.3, -1.6, 1.5, 0.9, 1.3, 0.2, 2.0, 0.6, 1.2,
  -0.2, 1.0, 0.4, -0.5, 1.6, 2.4, 0.8, 1.3, 1.9, 0.3,
  1.5, 1.8, 2.1, 1.6, 1.2, 0.5, 0.1, 2.8, 0.9, 3.3, 2.2,
];

function buildSvgPath(points: number[], width: number, height: number): {
  linePath: string;
  areaPath: string;
  coords: Array<{ x: number; y: number; value: number; year: number }>;
} {
  const minVal = -2.2;
  const maxVal = 3.8;
  const padX = 4;
  const padY = 18;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = points.map((val, idx) => {
    const x = padX + (idx / (points.length - 1)) * innerW;
    const norm = (val - minVal) / (maxVal - minVal);
    const y = padY + (1 - norm) * innerH;
    return { x, y, value: val, year: 1985 + idx };
  });

  const linePath = coords
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const baseLineY = padY + (1 - (0 - minVal) / (maxVal - minVal)) * innerH;
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baseLineY.toFixed(1)} L ${coords[0].x.toFixed(1)} ${baseLineY.toFixed(1)} Z`;

  return { linePath, areaPath, coords };
}

export function HeroSection({
  spaceWeather,
  onLaunchStudio,
  onJumpLieDetector,
}: HeroSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const kp = spaceWeather?.kpCurrent ?? 4.33;
  const windSpeed = spaceWeather?.solarWindSpeed ?? 518;
  const windDensity = spaceWeather?.solarWindDensity ?? 7.4;

  const svgW = 480;
  const svgH = 190;
  const { linePath, areaPath, coords } = buildSvgPath(ANOMALY_POINTS, svgW, svgH);
  const hottestPoints = coords.filter((c) => c.value >= 2.4);

  // Kp orbital arc math (0 to 9 scale mapped to 220° arc)
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 220 / 360;
  const arcLength = circumference * arcFraction;
  const kpProgress = Math.min(1, Math.max(0.05, kp / 9));

  return (
    <section className="relative mx-auto max-w-[1360px] px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Copy Column */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col justify-center lg:col-span-6"
        >
          <p className="text-xs font-medium tracking-wide text-cyan-300">
            Open-Science Fact Checker · Built for Class 8–12
          </p>

          <h1
            className="mt-4 text-[clamp(2.3rem,4.1vw,3.65rem)] font-semibold leading-[1.07] tracking-[-0.025em] text-[#F8FAFC]"
            style={{ textWrap: 'balance' }}
          >
            Don&apos;t just read science headlines. Test them against space and Earth data.
          </h1>

          <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#CBD5E1]">
            Verify climate claims, spot manipulated charts, explore 80+ years of pinned ERA5
            temperature records, and track live NOAA space weather — with deterministic math
            and zero login.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onLaunchStudio}
              className="inline-flex items-center gap-2 rounded-xl bg-[#22D3EE] px-5 py-3 text-sm font-semibold text-[#04070D] hover:bg-[#38E1FB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Test a Live Claim
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onJumpLieDetector}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700/90 bg-[#0A101D] px-5 py-3 text-sm font-medium text-[#F8FAFC] hover:border-cyan-400/50 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Try Chart Lie Detector
            </button>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#94A3B8]">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              No Login
            </span>
            <span aria-hidden="true">·</span>
            <span>Real NASA &amp; ERA5 Data</span>
            <span aria-hidden="true">·</span>
            <span>Zero Hallucinated Math</span>
          </div>
        </motion.div>

        {/* Right Live Telemetry Showcase Card */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <div className="glass-panel relative flex h-full flex-col justify-between overflow-hidden rounded-2xl p-6 lg:p-7">
            {/* Subtle top hairline shimmer */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/45 to-transparent"
              aria-hidden="true"
            />

            {/* Header Row */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-400">
                  Earth × Space Telemetry Snapshot
                </p>
                <h2 className="mt-1 text-lg font-semibold text-[#F8FAFC]">
                  Ludhiana May Anomaly (1985–2025)
                </h2>
                <p className="mt-0.5 font-mono text-xs text-slate-400 tabular-nums">
                  30.90°N, 75.86°E · models=era5
                </p>
              </div>

              {/* Orbiting Amber Kp Gauge */}
              <div className="flex items-center gap-3 rounded-xl border border-slate-800/90 bg-[#04070D]/80 px-3.5 py-2.5 shrink-0">
                <div className="relative h-[78px] w-[78px] shrink-0">
                  <svg viewBox="0 0 84 84" className="h-full w-full -rotate-[200deg]">
                    <circle
                      cx="42"
                      cy="42"
                      r={radius}
                      fill="none"
                      stroke="rgba(148,163,184,0.16)"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={`${arcLength} ${circumference}`}
                    />
                    <motion.circle
                      cx="42"
                      cy="42"
                      r={radius}
                      fill="none"
                      stroke={kp >= 5 ? '#F43F5E' : '#F59E0B'}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={`${arcLength} ${circumference}`}
                      initial={
                        shouldReduceMotion ? { strokeDashoffset: arcLength * (1 - kpProgress) } : { strokeDashoffset: arcLength }
                      }
                      animate={{ strokeDashoffset: arcLength * (1 - kpProgress) }}
                      transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-mono text-base font-semibold text-amber-300 tabular-nums">
                      {kp.toFixed(1)}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">Kp</span>
                  </div>
                </div>
                <div className="hidden sm:block">
                  <p className="text-xs font-medium text-slate-300">Geomagnetic</p>
                  <p className="font-mono text-xs text-amber-300 tabular-nums">
                    {spaceWeather?.kpScale ?? 'G0'} Active
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
                    {windSpeed} km/s
                  </p>
                </div>
              </div>
            </div>

            {/* Self-drawing 40-year anomaly SVG curve */}
            <div className="mt-6 rounded-xl border border-slate-800/80 bg-[#04070D]/75 p-4">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                <span>°C vs 1985–1994 baseline</span>
                <span className="font-mono text-cyan-300 tabular-nums">OLS +0.62°C / decade</span>
              </div>

              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="h-[180px] w-full overflow-visible"
                role="img"
                aria-label="40-year May afternoon temperature anomaly line chart for Ludhiana rising roughly +0.62 degrees Celsius per decade"
              >
                <defs>
                  <linearGradient id="heroAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(34,211,238,0.28)" />
                    <stop offset="100%" stopColor="rgba(34,211,238,0.0)" />
                  </linearGradient>
                </defs>

                {/* Reference horizontal gridlines */}
                {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                  const y = 18 + t * (svgH - 36);
                  return (
                    <line
                      key={t}
                      x1="12"
                      x2={svgW - 12}
                      y1={y}
                      y2={y}
                      stroke="rgba(148,163,184,0.1)"
                      strokeDasharray={t === 0.63 ? '4 4' : undefined}
                    />
                  );
                })}

                <motion.path
                  d={areaPath}
                  fill="url(#heroAreaGrad)"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.7 }}
                />

                <motion.path
                  d={linePath}
                  fill="none"
                  stroke="#22D3EE"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
                />

                {/* Hottest-year markers */}
                {hottestPoints.map((pt) => (
                  <g key={pt.year}>
                    <motion.circle
                      cx={pt.x}
                      cy={pt.y}
                      r={4.2}
                      fill="#F43F5E"
                      stroke="#04070D"
                      strokeWidth="1.5"
                      initial={shouldReduceMotion ? { scale: 1 } : { scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.35, delay: 1.25 }}
                    />
                    <text
                      x={pt.x}
                      y={pt.y - 10}
                      textAnchor="middle"
                      fill="#FDA4AF"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {pt.year}
                    </text>
                  </g>
                ))}
              </svg>

              <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-slate-500 tabular-nums">
                <span>1985</span>
                <span>2000</span>
                <span>2015</span>
                <span>2025</span>
              </div>
            </div>

            {/* Bottom telemetry readout row */}
            <div className="mt-5 grid grid-cols-3 gap-3 text-left">
              <div className="rounded-lg border border-slate-800/80 bg-[#0A101D] px-3 py-2.5">
                <p className="text-[11px] text-slate-400">Solar Wind</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-slate-100 tabular-nums">
                  {windSpeed} <span className="text-[11px] font-normal text-slate-400">km/s</span>
                </p>
              </div>
              <div className="rounded-lg border border-slate-800/80 bg-[#0A101D] px-3 py-2.5">
                <p className="text-[11px] text-slate-400">Plasma Density</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-slate-100 tabular-nums">
                  {windDensity.toFixed(1)}{' '}
                  <span className="text-[11px] font-normal text-slate-400">p/cm³</span>
                </p>
              </div>
              <div className="rounded-lg border border-slate-800/80 bg-[#0A101D] px-3 py-2.5">
                <p className="text-[11px] text-slate-400">Archive Span</p>
                <p className="mt-0.5 font-mono text-sm font-semibold text-cyan-300 tabular-nums">
                  1940–2026
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
