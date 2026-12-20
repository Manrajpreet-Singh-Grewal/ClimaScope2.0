import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { CLAIM_PRESETS, type ClaimPreset } from '../../../lib/presets';

interface PresetClaimsStripProps {
  onSelectPreset: (preset: ClaimPreset) => void;
}

export function PresetClaimsStrip({ onSelectPreset }: PresetClaimsStripProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="live-feeds" className="mx-auto max-w-[1360px] px-6 py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-xl">
          <p className="text-xs font-medium text-amber-300">Start in One Click</p>
          <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#F8FAFC]">
            Test a real student question right now
          </h2>
        </div>
        <p className="text-xs text-slate-400">Zero signup · Opens directly inside Studio</p>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {CLAIM_PRESETS.map((preset, idx) => (
          <motion.button
            key={preset.id}
            type="button"
            onClick={() => onSelectPreset(preset)}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.4, delay: idx * 0.05 }}
            className="group surface-panel flex flex-col justify-between rounded-2xl p-5 text-left hover:border-cyan-400/50 hover:bg-[#0E1628] transition-colors cursor-pointer"
          >
            <div>
              <p className="text-xs text-slate-400">{preset.tag}</p>
              <h3 className="mt-3 text-base font-semibold text-[#F8FAFC] leading-snug group-hover:text-cyan-200 transition-colors">
                “{preset.claim}”
              </h3>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs font-medium text-cyan-300">
              <span>{preset.isLiveTabShortcut ? 'Inspect live feed' : 'Run claim test'}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </motion.button>
        ))}
      </div>
    </section>
  );
}
