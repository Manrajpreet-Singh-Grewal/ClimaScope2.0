import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Eye, X } from 'lucide-react';

interface DataHonestyDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function DataHonestyDrawer({ open, onClose }: DataHonestyDrawerProps) {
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
            aria-label="Data Honesty X-Ray"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md overflow-y-auto border-l border-slate-800 bg-[#0A101D] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
                  <Eye className="h-3.5 w-3.5" />
                  Data Honesty X-Ray
                </p>
                <h2 className="mt-1 text-xl font-semibold text-[#F8FAFC]">
                  Why satellite grids ≠ a backyard thermometer
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close Data Honesty drawer"
                onClick={onClose}
                className="rounded-lg border border-slate-800 p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
              Reanalysis and satellite products blend physics models with global weather stations
              to average conditions across a large square cell — smoothing out tiny street-level
              microclimates.
            </p>

            {/* SVG Grid-Size Comparison Diagram */}
            <div className="mt-5 rounded-xl border border-slate-800 bg-[#04070D] p-4">
              <p className="mb-3 font-mono text-[11px] text-slate-400">
                Spatial Resolution Scale Comparison
              </p>
              <svg viewBox="0 0 320 200" className="w-full h-auto" role="img" aria-label="Grid cell size comparison between NASA POWER 50km, ERA5 25km, and a single weather station">
                {/* NASA POWER 50 km cell */}
                <rect
                  x="20"
                  y="14"
                  width="172"
                  height="172"
                  rx="8"
                  fill="rgba(245,158,11,0.08)"
                  stroke="#F59E0B"
                  strokeWidth="1.6"
                  strokeDasharray="5 4"
                />
                {/* ERA5 25 km cell */}
                <rect
                  x="63"
                  y="57"
                  width="86"
                  height="86"
                  rx="6"
                  fill="rgba(34,211,238,0.12)"
                  stroke="#22D3EE"
                  strokeWidth="1.8"
                />
                {/* Single weather station */}
                <circle cx="106" cy="100" r="5" fill="#10B981" />
                <circle cx="106" cy="100" r="10" fill="none" stroke="rgba(16,185,129,0.45)" strokeWidth="1" />

                {/* Legend Annotations */}
                <text x="206" y="42" fill="#F59E0B" fontSize="11" fontFamily="JetBrains Mono, monospace">
                  NASA POWER
                </text>
                <text x="206" y="57" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                  0.5° (~50 km box)
                </text>

                <text x="206" y="100" fill="#22D3EE" fontSize="11" fontFamily="JetBrains Mono, monospace">
                  ERA5 Archive
                </text>
                <text x="206" y="115" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                  0.25° (~25 km box)
                </text>

                <text x="206" y="158" fill="#10B981" fontSize="11" fontFamily="JetBrains Mono, monospace">
                  Weather Station
                </text>
                <text x="206" y="173" fill="#94A3B8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                  1 local point
                </text>
              </svg>
            </div>

            {/* Data Lag Indicators */}
            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-slate-800 bg-[#04070D]/80 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Open-Meteo ERA5 Reanalysis Lag</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  ~5 days behind real time. ClimaScope automatically clamps future end-dates so
                  nobody plots unpublished predictions as historical fact.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#04070D]/80 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                  <Clock className="h-3.5 w-3.5" />
                  <span>NASA POWER Missing Tail</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  Returns -999/null for the most recent 2–5 unpublished days. ClimaScope strips
                  those trailing placeholders so averages are never dragged below zero.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-[#04070D]/80 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-300">
                  <span>Why We Pin models=era5</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  Open-Meteo’s default <code className="font-mono text-rose-200">best_match</code>{' '}
                  switches underlying models on 2017-01-01, producing an artificial ~0.8–1.0°C step
                  jump. Pinning <code className="font-mono text-cyan-200">models=era5</code> keeps
                  1940–present consistent.
                </p>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
