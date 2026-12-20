import { motion } from 'framer-motion';
import { CheckCircle2, Loader2 } from 'lucide-react';

interface VerificationScannerProps {
  activeStep: number; // 0..3 while scanning, 4 when complete
}

const STEPS = [
  'Parsing Claim & Resolving Coordinates',
  'Querying ERA5 / NASA POWER / NOAA SWPC',
  'Running Deterministic Statistics Engine',
  'Auditing for Bias & Generating Explanation',
];

export function VerificationScanner({ activeStep }: VerificationScannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative overflow-hidden rounded-2xl border border-cyan-500/35 bg-[#071220] p-5"
    >
      {/* Subtle laser scan beam */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-36 bg-gradient-to-r from-transparent via-cyan-400/15 to-transparent"
        initial={{ x: '-20%' }}
        animate={{ x: '420%' }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((label, idx) => {
          const done = idx < activeStep;
          const running = idx === activeStep;
          return (
            <div
              key={label}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs transition-colors ${
                done
                  ? 'border-emerald-500/35 bg-emerald-950/20 text-emerald-200'
                  : running
                    ? 'border-cyan-400/50 bg-cyan-950/30 text-cyan-100'
                    : 'border-slate-800/80 bg-[#04070D]/60 text-slate-500'
              }`}
            >
              {done ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              ) : running ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-cyan-300" />
              ) : (
                <span className="h-4 w-4 shrink-0 rounded-full border border-slate-700 text-center font-mono text-[10px] leading-[14px]">
                  {idx + 1}
                </span>
              )}
              <span className="leading-tight font-medium">{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
