import { AnimatePresence, motion } from 'framer-motion';
import { Calculator, CheckCircle2, X } from 'lucide-react';
import type { ClaimAnalysisResponse } from '../../../lib/schemas';

interface ShowMathDrawerProps {
  open: boolean;
  onClose: () => void;
  analysis: ClaimAnalysisResponse | null;
}

export function ShowMathDrawer({ open, onClose, analysis }: ShowMathDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Show the Math Zero-Hallucination Audit"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-lg overflow-y-auto border-l border-slate-800 bg-[#0A101D] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300">
                  <Calculator className="h-3.5 w-3.5" />
                  Zero-Hallucination Math Audit
                </p>
                <h2 className="mt-1 text-xl font-semibold text-[#F8FAFC]">
                  Deterministic computation trace
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close Show the Math drawer"
                onClick={onClose}
                className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!analysis ? (
              <p className="mt-6 text-sm text-slate-400">
                Run any claim in the Claim Tester tab to inspect its exact API URL, formulas, and
                sample JSON payload.
              </p>
            ) : (
              <div className="mt-5 space-y-5">
                <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-3.5 text-xs text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>
                    All numbers computed in TypeScript (<code className="font-mono">lib/stats.ts</code>)
                    — never calculated by an LLM.
                  </span>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-300">Allowlisted Endpoint Called</p>
                  <pre className="mt-1.5 overflow-x-auto rounded-xl border border-slate-800 bg-[#04070D] p-3 font-mono text-[11px] text-cyan-200 break-all whitespace-pre-wrap">
                    {analysis.audit.endpointUrl}
                  </pre>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-slate-800 bg-[#04070D] p-3">
                    <p className="text-slate-400">Model Parameter</p>
                    <p className="mt-1 font-mono font-semibold text-emerald-300">
                      {analysis.audit.modelPinned}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#04070D] p-3">
                    <p className="text-slate-400">Response Source</p>
                    <p className="mt-1 font-mono font-semibold text-amber-300">
                      {analysis.audit.sourceMode === 'live' ? 'Live API' : 'Fallback Snapshot'}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-300">Deterministic Formulas</p>
                  <ul className="mt-2 space-y-1.5 rounded-xl border border-slate-800 bg-[#04070D] p-3 font-mono text-[11px] text-slate-200">
                    {analysis.audit.formulas.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-300">Sample Payload Slice</p>
                  <pre className="mt-1.5 max-h-60 overflow-auto rounded-xl border border-slate-800 bg-[#04070D] p-3 font-mono text-[11px] text-slate-300">
                    {JSON.stringify(analysis.audit.sampleRawJson, null, 2)}
                  </pre>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
