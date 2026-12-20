import { AlertTriangle, CheckCircle2, Scale, ShieldAlert, XCircle } from 'lucide-react';
import type { ClaimAnalysisResponse, Hypothesis, Verdict } from '../../../lib/schemas';

interface VerdictCardProps {
  analysis: ClaimAnalysisResponse;
  studentGuess: Hypothesis | null;
}

const VERDICT_META: Record<
  Verdict,
  { label: string; border: string; bg: string; text: string; icon: typeof CheckCircle2 }
> = {
  VERIFIED: {
    label: 'VERIFIED',
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-950/20',
    text: 'text-emerald-300',
    icon: CheckCircle2,
  },
  PARTIALLY_SUPPORTED: {
    label: 'PARTIALLY SUPPORTED',
    border: 'border-amber-500/40',
    bg: 'bg-amber-950/20',
    text: 'text-amber-300',
    icon: Scale,
  },
  EXAGGERATED: {
    label: 'EXAGGERATED',
    border: 'border-amber-500/45',
    bg: 'bg-amber-950/25',
    text: 'text-amber-300',
    icon: AlertTriangle,
  },
  CHERRY_PICKED: {
    label: 'CHERRY-PICKED',
    border: 'border-rose-500/45',
    bg: 'bg-rose-950/25',
    text: 'text-rose-300',
    icon: ShieldAlert,
  },
  REFUTED: {
    label: 'REFUTED',
    border: 'border-rose-500/45',
    bg: 'bg-rose-950/25',
    text: 'text-rose-300',
    icon: XCircle,
  },
};

export function VerdictCard({ analysis, studentGuess }: VerdictCardProps) {
  const meta = VERDICT_META[analysis.verdict];
  const Icon = meta.icon;
  const { stats, unit } = analysis;
  const sign = stats.totalChange >= 0 ? '+' : '';
  const slopeSign = stats.slopePerDecade >= 0 ? '+' : '';

  const guessMatched = studentGuess && studentGuess === analysis.expectedDirection;

  return (
    <section className={`rounded-2xl border p-5 sm:p-6 ${meta.border} ${meta.bg}`}>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider ${meta.text}`}
            >
              <Icon className="h-4 w-4" />
              {meta.label}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="font-mono text-xs text-slate-300 tabular-nums">
              {analysis.city.name} ({analysis.city.latitude.toFixed(2)}°, {analysis.city.longitude.toFixed(2)}°)
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="font-mono text-xs text-slate-400">
              {analysis.audit.sourceMode === 'live' ? 'Live ERA5 Feed' : 'Cached Snapshot'}
            </span>
          </div>

          <h2 className="mt-2.5 text-xl sm:text-2xl font-semibold text-[#F8FAFC] leading-snug">
            {analysis.verdictSummary}
          </h2>

          {studentGuess && (
            <p className="mt-2.5 text-xs text-slate-200">
              Your hypothesis:{' '}
              <span className="font-semibold capitalize">{studentGuess}</span> —{' '}
              <span className={guessMatched ? 'text-emerald-300 font-medium' : 'text-amber-300 font-medium'}>
                {guessMatched
                  ? 'Spot on! Your intuition matched the multi-decade trend.'
                  : `Surprising result! The long-term record is actually ${analysis.expectedDirection}.`}
              </span>
            </p>
          )}
        </div>

        <div className="shrink-0 text-left lg:text-right font-mono text-xs text-slate-400 tabular-nums">
          <p>{analysis.seasonLabel}</p>
          <p className="mt-0.5 text-slate-300">{analysis.periodLabel} · n = {stats.count}</p>
          <p className="mt-0.5 text-cyan-300">{analysis.audit.modelPinned}</p>
        </div>
      </div>

      {/* Deterministic Verified Metrics Strip */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-slate-800/80 bg-[#04070D]/80 p-3">
          <p className="text-[11px] text-slate-400">Baseline Avg</p>
          <p className="mt-1 font-mono text-base font-semibold text-slate-100 tabular-nums">
            {stats.baselineAvg}
            <span className="text-xs font-normal text-slate-400">{unit}</span>
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">{stats.baselinePeriod}</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#04070D]/80 p-3">
          <p className="text-[11px] text-slate-400">Recent Avg</p>
          <p className="mt-1 font-mono text-base font-semibold text-slate-100 tabular-nums">
            {stats.recentAvg}
            <span className="text-xs font-normal text-slate-400">{unit}</span>
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">{stats.recentPeriod}</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#04070D]/80 p-3">
          <p className="text-[11px] text-slate-400">Net Shift (Δ)</p>
          <p className="mt-1 font-mono text-base font-semibold text-cyan-300 tabular-nums">
            {sign}
            {stats.totalChange}
            <span className="text-xs font-normal text-slate-400">{unit}</span>
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">recent vs base</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#04070D]/80 p-3">
          <p className="text-[11px] text-slate-400">OLS Slope</p>
          <p className="mt-1 font-mono text-base font-semibold text-amber-300 tabular-nums">
            {slopeSign}
            {stats.slopePerDecade}
            <span className="text-xs font-normal text-slate-400">{unit}/dec</span>
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">R² = {stats.rSquared}</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#04070D]/80 p-3">
          <p className="text-[11px] text-slate-400">Highest Year</p>
          <p className="mt-1 font-mono text-base font-semibold text-rose-300 tabular-nums">
            {stats.highest.value}
            <span className="text-xs font-normal text-slate-400">{unit}</span>
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">{stats.highest.year}</p>
        </div>

        <div className="rounded-xl border border-slate-800/80 bg-[#04070D]/80 p-3">
          <p className="text-[11px] text-slate-400">Lowest Year</p>
          <p className="mt-1 font-mono text-base font-semibold text-indigo-300 tabular-nums">
            {stats.lowest.value}
            <span className="text-xs font-normal text-slate-400">{unit}</span>
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-slate-500">{stats.lowest.year}</p>
        </div>
      </div>
    </section>
  );
}
