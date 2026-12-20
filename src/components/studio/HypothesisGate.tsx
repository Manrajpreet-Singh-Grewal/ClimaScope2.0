import { motion } from 'framer-motion';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import type { Hypothesis, Language } from '../../../lib/schemas';
import { UI_LABELS } from '../../../lib/i18n/labels';

interface HypothesisGateProps {
  claim: string;
  language: Language;
  selectedGuess: Hypothesis | null;
  onSelectGuess: (guess: Hypothesis) => void;
  onReveal: () => void;
}

export function HypothesisGate({
  claim,
  language,
  selectedGuess,
  onSelectGuess,
  onReveal,
}: HypothesisGateProps) {
  const t = UI_LABELS[language];

  const options: Array<{ id: Hypothesis; label: string; icon: typeof TrendingUp; color: string }> = [
    { id: 'rising', label: t.guessRising, icon: TrendingUp, color: 'text-rose-300' },
    { id: 'flat', label: t.guessFlat, icon: Minus, color: 'text-amber-300' },
    { id: 'falling', label: t.guessFalling, icon: TrendingDown, color: 'text-cyan-300' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.25 }}
      className="relative z-20 flex flex-col items-center justify-center rounded-2xl border border-cyan-500/35 bg-[#07101E]/88 p-6 sm:p-10 text-center backdrop-blur-xl"
    >
      <p className="text-xs font-medium tracking-wide text-cyan-300">{t.hypothesisTitle}</p>
      <h3 className="mt-2 max-w-xl text-xl sm:text-2xl font-semibold text-[#F8FAFC]">
        “{claim}”
      </h3>
      <p className="mt-2 max-w-lg text-sm text-[#CBD5E1]">{t.hypothesisPrompt}</p>

      <div className="mt-6 grid w-full max-w-lg grid-cols-1 gap-3 sm:grid-cols-3">
        {options.map((opt) => {
          const Icon = opt.icon;
          const active = selectedGuess === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectGuess(opt.id)}
              className={`flex flex-col items-center gap-2 rounded-xl border px-4 py-4 text-sm font-medium transition-all cursor-pointer ${
                active
                  ? 'border-cyan-400 bg-cyan-500/18 text-white shadow-[0_0_24px_-10px_rgba(34,211,238,0.6)]'
                  : 'border-slate-700/80 bg-[#0A101D] text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              <Icon className={`h-5 w-5 ${opt.color}`} />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!selectedGuess}
        onClick={onReveal}
        className="mt-6 rounded-xl bg-[#22D3EE] px-6 py-2.5 text-sm font-semibold text-[#04070D] hover:bg-[#38E1FB] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
      >
        {t.revealData}
      </button>
    </motion.div>
  );
}
