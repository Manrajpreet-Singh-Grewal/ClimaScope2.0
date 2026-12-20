import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';

interface EvidenceStat {
  value: number;
  suffix: string;
  decimals?: number;
  label: string;
  detail: string;
  source: string;
  accent: string;
}

const STATS: EvidenceStat[] = [
  {
    value: 63,
    suffix: '%',
    label: 'Numerical pattern gaps in Class IX',
    detail: 'Students struggling with basic numerical patterns, fractions, and integers needed to read charts critically.',
    source: 'NAS / PARAKH India Learning Survey',
    accent: 'text-cyan-300',
  },
  {
    value: 42.7,
    suffix: '%',
    decimals: 1,
    label: 'Teens facing English reading friction',
    detail: 'Indian youth (ages 14–18) who struggle to read standard English sentences fluently without vernacular scaffolding.',
    source: 'ASER Beyond Basics Report',
    accent: 'text-amber-300',
  },
  {
    value: 25,
    suffix: '%',
    label: 'Foundational fluency barrier',
    detail: 'Learners unable to read a Grade-2 level text effortlessly — why Grade 6/10/12 + Read Aloud matters.',
    source: 'ASER Beyond Basics Report',
    accent: 'text-rose-300',
  },
  {
    value: 70,
    suffix: '%',
    label: 'Math & science score advantage',
    detail: 'Higher STEM scores achieved by top readers versus the bottom tercile when scientific ideas are explained clearly.',
    source: 'Education Literacy Meta-Analysis',
    accent: 'text-emerald-300',
  },
];

function AnimatedNumber({ value, suffix, decimals = 0 }: { value: number; suffix: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(shouldReduceMotion ? value : 0);

  useEffect(() => {
    if (!inView || shouldReduceMotion) {
      setDisplay(value);
      return;
    }

    const duration = 900;
    const startTime = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, shouldReduceMotion, value]);

  return (
    <span ref={ref} className="font-mono tabular-nums">
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}

export function EvidenceBento() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section id="features" className="mx-auto max-w-[1360px] px-6 py-16">
      <div className="max-w-2xl">
        <p className="text-xs font-medium tracking-wide text-cyan-300">Why ClimaScope Exists</p>
        <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#F8FAFC]">
          Data literacy is a reading problem, not just a chart problem
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
          Most science tools assume university-level English and leave students guessing whether a
          viral graph is trustworthy. ClimaScope pairs honest statistics with Hindi, Punjabi, and
          English reading tiers.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat, idx) => (
          <motion.article
            key={stat.label}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="surface-panel flex flex-col justify-between rounded-2xl p-5 hover:border-slate-700 transition-colors"
          >
            <div>
              <p className={`text-3xl sm:text-4xl font-semibold tracking-tight ${stat.accent}`}>
                <AnimatedNumber value={stat.value} suffix={stat.suffix} decimals={stat.decimals} />
              </p>
              <h3 className="mt-3 text-sm font-semibold text-[#F8FAFC] leading-snug">
                {stat.label}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{stat.detail}</p>
            </div>
            <p className="mt-5 text-[11px] text-slate-500">{stat.source}</p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
