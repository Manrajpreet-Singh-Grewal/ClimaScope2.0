import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Scissors, ShieldAlert, ShieldCheck, Split } from 'lucide-react';
import type { ClaimAnalysisResponse, Language } from '../../../lib/schemas';
import { UI_LABELS } from '../../../lib/i18n/labels';

interface ChartLieDetectorProps {
  analysis: ClaimAnalysisResponse;
  language: Language;
}

export function ChartLieDetector({ analysis, language }: ChartLieDetectorProps) {
  const t = UI_LABELS[language];
  const [truncateY, setTruncateY] = useState(false);
  const [cherryPick, setCherryPick] = useState(false);
  const [unpinSeam, setUnpinSeam] = useState(false);

  const distortionCount = [truncateY, cherryPick, unpinSeam].filter(Boolean).length;
  const isMisleading = distortionCount > 0;

  const { cherryPickWindow } = analysis.stats;

  const chartData = useMemo(() => {
    const base = cherryPick
      ? analysis.series.filter(
          (d) => d.year >= cherryPickWindow.startYear && d.year <= cherryPickWindow.endYear,
        )
      : analysis.series;

    return base.map((d) => ({
      ...d,
      plottedValue: unpinSeam && d.seamSimulatedValue !== undefined ? d.seamSimulatedValue : d.value,
    }));
  }, [analysis.series, cherryPick, cherryPickWindow, unpinSeam]);

  const yDomain = useMemo((): [number, number] => {
    const vals = chartData.map((d) => d.plottedValue);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = Math.max(0.5, max - min);

    if (truncateY) {
      return [Number((min - span * 0.08).toFixed(1)), Number((max + span * 0.08).toFixed(1))];
    }

    if (analysis.metric === 'precipitation_sum') {
      return [0, Math.ceil((max * 1.15) / 100) * 100];
    }

    // Honest wide domain for seasonal temperature so small real changes aren't visually dramatized
    const low = Math.floor(Math.min(18, min - 6));
    const high = Math.ceil(max + 4);
    return [low, high];
  }, [chartData, truncateY, analysis.metric]);

  const toggles = [
    {
      id: 'truncate',
      active: truncateY,
      onToggle: () => setTruncateY((v) => !v),
      label: t.truncateYAxis,
      icon: Scissors,
      hint: 'Zooms Y-axis tightly around min/max to exaggerate visual steepness.',
    },
    {
      id: 'cherry',
      active: cherryPick,
      onToggle: () => setCherryPick((v) => !v),
      label: `${t.cherryPickWindow} (${cherryPickWindow.startYear}–${cherryPickWindow.endYear})`,
      icon: AlertTriangle,
      hint: cherryPickWindow.caption,
    },
    {
      id: 'seam',
      active: unpinSeam,
      onToggle: () => setUnpinSeam((v) => !v),
      label: t.unpinModelSeam,
      icon: Split,
      hint: analysis.seamNote,
    },
  ];

  return (
    <motion.section
      layout
      className={`rounded-2xl border p-5 sm:p-6 transition-colors duration-300 ${
        isMisleading
          ? 'border-rose-500/55 bg-[#140A10]'
          : 'border-slate-800/90 bg-[#0A101D]'
      }`}
    >
      {/* Header & Honesty Status Meter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-cyan-300">Interactive Chart Lie Detector</p>
          <h3 className="mt-1 text-lg font-semibold text-[#F8FAFC]">
            {analysis.metricLabel} — {analysis.city.name}
          </h3>
        </div>

        <div
          role="status"
          aria-live="polite"
          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-xs font-semibold ${
            isMisleading
              ? 'border-rose-500/50 bg-rose-950/50 text-rose-200'
              : 'border-emerald-500/40 bg-emerald-950/35 text-emerald-200'
          }`}
        >
          {isMisleading ? (
            <>
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              <span>
                {t.misleadingChart} — {distortionCount} DISTORTION{distortionCount > 1 ? 'S' : ''} ACTIVE
              </span>
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>{t.honestChart}</span>
            </>
          )}
        </div>
      </div>

      {/* 3 Sabotage Toggle Controls */}
      <div className="mt-5 grid grid-cols-1 gap-2.5 md:grid-cols-3">
        {toggles.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.active}
              onClick={item.onToggle}
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                item.active
                  ? 'border-rose-500/60 bg-rose-500/15 text-rose-100'
                  : 'border-slate-800 bg-[#04070D]/80 text-slate-300 hover:border-slate-600'
              }`}
            >
              <Icon
                className={`mt-0.5 h-4 w-4 shrink-0 ${item.active ? 'text-rose-400' : 'text-slate-400'}`}
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold leading-snug">{item.label}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{item.hint}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Distortion Warning Callout */}
      {isMisleading && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-950/35 px-4 py-2.5 text-xs text-rose-100"
        >
          <span className="font-mono font-semibold text-rose-300">DISTORTION ALERT:</span>
          {truncateY && <span>Y-axis cropped tightly (exaggerates slope visually).</span>}
          {cherryPick && (
            <span>
              Only showing {cherryPickWindow.startYear}–{cherryPickWindow.endYear} (hiding{' '}
              {analysis.series.length - 4} years of context).
            </span>
          )}
          {unpinSeam && (
            <span>
              Simulated 2017 model-switch jump shown in rose (real pinned ERA5 line dashed in cyan).
            </span>
          )}
        </motion.div>
      )}

      {/* Responsive Recharts Stage */}
      <div className="mt-5 rounded-xl border border-slate-800/90 bg-[#04070D]/90 p-3 sm:p-4">
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 16, right: 20, left: -4, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis
                dataKey="year"
                minTickGap={28}
                stroke="#64748B"
                tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: 'JetBrains Mono' }}
              />
              <YAxis
                domain={yDomain}
                stroke="#64748B"
                tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                unit={analysis.unit.trim() === 'mm' ? '' : '°C'}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0A101D',
                  border: '1px solid rgba(148,163,184,0.25)',
                  borderRadius: '10px',
                  fontSize: '12px',
                  fontFamily: 'JetBrains Mono',
                }}
                formatter={(val: unknown, name: unknown) => {
                  const label =
                    name === 'plottedValue'
                      ? unpinSeam
                        ? 'Unpinned best_match'
                        : 'Observed ERA5'
                      : name === 'value'
                        ? 'Pinned ERA5'
                        : 'OLS Trend';
                  return [`${Number(val).toFixed(2)}${analysis.unit}`, label];
                }}
              />
              <ReferenceLine
                y={analysis.stats.baselineAvg}
                stroke="#64748B"
                strokeDasharray="5 5"
                label={{
                  value: `Baseline ${analysis.stats.baselineAvg}${analysis.unit}`,
                  position: 'insideBottomLeft',
                  fill: '#94A3B8',
                  fontSize: 11,
                  fontFamily: 'JetBrains Mono',
                }}
              />
              {unpinSeam && !cherryPick && (
                <ReferenceLine
                  x={2017}
                  stroke="#F43F5E"
                  strokeDasharray="4 4"
                  label={{
                    value: '2017 model seam',
                    position: 'top',
                    fill: '#FDA4AF',
                    fontSize: 11,
                    fontFamily: 'JetBrains Mono',
                  }}
                />
              )}
              {unpinSeam && (
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#22D3EE"
                  strokeWidth={1.6}
                  strokeDasharray="5 5"
                  dot={false}
                  isAnimationActive={false}
                />
              )}
              <Line
                type="monotone"
                dataKey="trend"
                stroke="#F59E0B"
                strokeWidth={1.8}
                strokeDasharray="6 4"
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="plottedValue"
                stroke={isMisleading ? '#F43F5E' : '#22D3EE'}
                strokeWidth={2.5}
                dot={{ r: cherryPick ? 5 : 2.8, fill: isMisleading ? '#F43F5E' : '#22D3EE' }}
                activeDot={{ r: 5.5 }}
                animationDuration={450}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] font-mono text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className={`h-0.5 w-4 ${isMisleading ? 'bg-rose-400' : 'bg-cyan-400'}`} />
              {unpinSeam ? 'Unpinned best_match' : 'Pinned ERA5'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t border-dashed border-amber-400" />
              OLS Linear Trend
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t border-dashed border-slate-500" />
              Baseline ({analysis.stats.baselinePeriod})
            </span>
          </div>
          <span className="text-slate-500">
            Grid: {analysis.audit.gridResolution} · Lag: {analysis.audit.dataLag}
          </span>
        </div>
      </div>
    </motion.section>
  );
}
