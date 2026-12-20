import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Square, Volume2 } from 'lucide-react';
import type { ClaimAnalysisResponse, Language, ReadingLevel } from '../../../lib/schemas';
import { UI_LABELS } from '../../../lib/i18n/labels';

interface ExplainerPanelProps {
  analysis: ClaimAnalysisResponse;
  language: Language;
  readingLevel: ReadingLevel;
  onChangeReadingLevel: (level: ReadingLevel) => void;
}

interface ExplanationData {
  headline: string;
  body: string;
  keyTakeaways: string[];
  caveat: string;
  mode: 'ai' | 'deterministic';
}

export function ExplainerPanel({
  analysis,
  language,
  readingLevel,
  onChangeReadingLevel,
}: ExplainerPanelProps) {
  const t = UI_LABELS[language];
  const [explanation, setExplanation] = useState<ExplanationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function loadExplanation() {
      setLoading(true);
      try {
        const res = await fetch('/api/explain', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            claim: analysis.claim,
            verdict: analysis.verdict,
            readingLevel,
            language,
            stats: {
              city: analysis.city.name,
              metricLabel: analysis.metricLabel,
              unit: analysis.unit,
              periodLabel: analysis.periodLabel,
              baselineAvg: analysis.stats.baselineAvg,
              recentAvg: analysis.stats.recentAvg,
              slopePerDecade: analysis.stats.slopePerDecade,
              totalChange: analysis.stats.totalChange,
              anomaly: analysis.stats.anomaly,
              highestYear: analysis.stats.highest.year,
              highestValue: analysis.stats.highest.value,
              lowestYear: analysis.stats.lowest.year,
              lowestValue: analysis.stats.lowest.value,
              sampleCount: analysis.stats.count,
              dataSource: 'Open-Meteo ERA5 (models=era5)',
              isFallback: analysis.audit.sourceMode === 'fallback',
            },
          }),
        });
        if (!res.ok) throw new Error('Explain failed');
        const data = (await res.json()) as ExplanationData;
        if (active) setExplanation(data);
      } catch {
        if (active) {
          setExplanation({
            headline: analysis.verdict,
            body: analysis.verdictSummary,
            keyTakeaways: [
              `Baseline average (${analysis.stats.baselinePeriod}): ${analysis.stats.baselineAvg}${analysis.unit}`,
              `Recent average (${analysis.stats.recentPeriod}): ${analysis.stats.recentAvg}${analysis.unit}`,
              `OLS slope: ${analysis.stats.slopePerDecade >= 0 ? '+' : ''}${analysis.stats.slopePerDecade}${analysis.unit} per decade`,
            ],
            caveat: analysis.caveats[0],
            mode: 'deterministic',
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadExplanation();
    return () => {
      active = false;
      controller.abort();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        setSpeaking(false);
      }
    };
  }, [analysis, language, readingLevel]);

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !explanation) {
      return;
    }

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${explanation.headline}. ${explanation.body}`,
    );
    utterance.lang = language === 'hi' ? 'hi-IN' : language === 'pa' ? 'pa-IN' : 'en-IN';
    utterance.rate = 0.96;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const levels: Array<{ id: ReadingLevel; label: string }> = [
    { id: 'g6', label: t.grade6 },
    { id: 'g10', label: t.grade10 },
    { id: 'g12', label: t.grade12 },
  ];

  return (
    <section className="surface-panel rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium text-cyan-300">
            Plain-Language Explainer · Grounded in Computed Stats Only
          </p>
          <h3 className="mt-1 text-lg font-semibold text-[#F8FAFC]">
            {loading ? 'Updating explanation...' : explanation?.headline ?? analysis.verdict}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* 3-Tier Reading Level Slider with layoutId */}
          <div
            role="group"
            aria-label={t.readingLevel}
            className="inline-flex rounded-xl border border-slate-800 bg-[#04070D] p-1"
          >
            {levels.map((lvl) => {
              const active = readingLevel === lvl.id;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => onChangeReadingLevel(lvl.id)}
                  className={`relative rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#04070D]' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="readingLevelPill"
                      className="absolute inset-0 rounded-lg bg-amber-400"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">{lvl.label}</span>
                </button>
              );
            })}
          </div>

          {/* Read Aloud / Stop Button */}
          <button
            type="button"
            onClick={handleToggleSpeech}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              speaking
                ? 'border-rose-500/50 bg-rose-500/15 text-rose-200'
                : 'border-slate-700 bg-[#0E1628] text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200'
            }`}
          >
            {speaking ? <Square className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            {speaking ? t.stopReading : t.readAloud}
          </button>
        </div>
      </div>

      {explanation && (
        <div className={`mt-5 space-y-4 transition-opacity ${loading ? 'opacity-60' : 'opacity-100'}`}>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[#E2E8F0]">
            {explanation.body}
          </p>

          <div
            className={`grid grid-cols-1 gap-2.5 ${
              explanation.keyTakeaways.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'
            }`}
          >
            {explanation.keyTakeaways.map((point, idx) => (
              <div
                key={`${idx}-${point}`}
                className="rounded-xl border border-slate-800/80 bg-[#04070D]/75 px-3.5 py-3 text-xs leading-relaxed text-slate-200 font-mono tabular-nums"
              >
                {point}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/80 text-xs text-slate-400">
            <span>{explanation.caveat}</span>
            <span className="font-mono text-[11px] text-slate-500">
              {explanation.mode === 'ai' ? 'AI-phrased from verified JSON' : 'Deterministic verified template'}
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
