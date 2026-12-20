import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, ShieldAlert, ShieldCheck } from 'lucide-react';

interface MiniLieDetectorProps {
  onOpenStudio: () => void;
}

const SAMPLE_CURVE = [
  { year: 1995, temp: 39.3 },
  { year: 2000, temp: 40.6 },
  { year: 2005, temp: 39.1 },
  { year: 2010, temp: 41.7 },
  { year: 2015, temp: 40.8 },
  { year: 2020, temp: 39.8 },
  { year: 2022, temp: 42.1 },
  { year: 2024, temp: 42.6 },
  { year: 2025, temp: 41.5 },
];

export function MiniLieDetector({ onOpenStudio }: MiniLieDetectorProps) {
  const [truncated, setTruncated] = useState(false);

  return (
    <section id="lie-detector" className="mx-auto max-w-[1360px] px-6 py-14">
      <div
        className={`rounded-2xl border p-6 lg:p-8 transition-colors duration-300 ${
          truncated
            ? 'border-rose-500/45 bg-[#120A10]'
            : 'border-slate-800/90 bg-[#0A101D]'
        }`}
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-cyan-300">Interactive Preview</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#F8FAFC]">
              Same numbers. Two completely different stories.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
              Toggle between an honest full-range axis and a truncated axis to see how viral posts
              make a real +2.2°C rise look like a vertical cliff — without changing a single data
              point.
            </p>

            {/* Segmented Honest vs Truncated Toggle */}
            <div className="mt-6 inline-flex rounded-xl border border-slate-700/80 bg-[#04070D] p-1">
              <button
                type="button"
                onClick={() => setTruncated(false)}
                className={`relative px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  !truncated ? 'text-[#04070D]' : 'text-slate-300 hover:text-white'
                }`}
              >
                {!truncated && (
                  <motion.span
                    layoutId="miniDetectorPill"
                    className="absolute inset-0 rounded-lg bg-emerald-400"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Honest Axis (20–45°C)
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTruncated(true)}
                className={`relative px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  truncated ? 'text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                {truncated && (
                  <motion.span
                    layoutId="miniDetectorPill"
                    className="absolute inset-0 rounded-lg bg-rose-500"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Truncated Axis (38.5–43°C)
                </span>
              </button>
            </div>

            <div className="mt-5 text-xs text-slate-300 leading-relaxed">
              {truncated ? (
                <p className="text-rose-200">
                  Distortion active: cropping the bottom 38.5°C exaggerates the visual slope by
                  over 5×. Always check the Y-axis baseline before sharing a screenshot!
                </p>
              ) : (
                <p className="text-emerald-200/90">
                  Honest scale: the warming trend is real and measurable without visual panic.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenStudio}
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
            >
              Open all 3 sabotage toggles in Studio
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-slate-800 bg-[#04070D]/90 p-4">
              <div className="mb-3 flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-300">
                  Ludhiana May Max Temp (ERA5 Sample)
                </span>
                <span
                  className={`font-mono font-medium ${
                    truncated ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  {truncated ? '▲ MISLEADING SCALE' : '● HONEST SCALE'}
                </span>
              </div>

              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={SAMPLE_CURVE} margin={{ top: 12, right: 16, left: -8, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis
                      dataKey="year"
                      stroke="#64748B"
                      tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                    />
                    <YAxis
                      domain={truncated ? [38.5, 43] : [20, 45]}
                      stroke="#64748B"
                      tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                      unit="°C"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0A101D',
                        border: '1px solid rgba(148,163,184,0.22)',
                        borderRadius: '10px',
                        fontSize: '12px',
                        fontFamily: 'JetBrains Mono',
                      }}
                      formatter={(val: unknown) => [`${Number(val).toFixed(1)}°C`, 'May Max']}
                    />
                    <Line
                      type="monotone"
                      dataKey="temp"
                      stroke={truncated ? '#F43F5E' : '#10B981'}
                      strokeWidth={2.6}
                      dot={{ r: 3.5, fill: truncated ? '#F43F5E' : '#10B981' }}
                      activeDot={{ r: 5.5 }}
                      isAnimationActive={true}
                      animationDuration={450}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
