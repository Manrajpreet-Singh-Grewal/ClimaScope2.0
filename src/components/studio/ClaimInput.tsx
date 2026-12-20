import React from 'react';
import { Calendar, Search, Sparkles } from 'lucide-react';
import { CLAIM_PRESETS, type ClaimPreset } from '../../../lib/presets';
import { MAX_CLAIM_LENGTH, type Language } from '../../../lib/schemas';
import { UI_LABELS } from '../../../lib/i18n/labels';

interface ClaimInputProps {
  claim: string;
  onChangeClaim: (val: string) => void;
  cityOverride: string;
  onChangeCityOverride: (val: string) => void;
  endDate: string;
  onChangeEndDate: (val: string) => void;
  hypothesisEnabled: boolean;
  onToggleHypothesis: (val: boolean) => void;
  onSubmit: (overrideClaim?: string, preset?: ClaimPreset) => void;
  loading: boolean;
  language: Language;
}

const CITY_CHIPS = ['Ludhiana', 'New Delhi', 'Mumbai', 'Bengaluru', 'Chennai'];

export function ClaimInput({
  claim,
  onChangeClaim,
  cityOverride,
  onChangeCityOverride,
  endDate,
  onChangeEndDate,
  hypothesisEnabled,
  onToggleHypothesis,
  onSubmit,
  loading,
  language,
}: ClaimInputProps) {
  const t = UI_LABELS[language];

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <section className="surface-panel rounded-2xl p-5 sm:p-6">
      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="claim-input" className="text-sm font-semibold text-[#F8FAFC]">
            Enter a climate claim or viral headline to verify
          </label>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            {claim.length}/{MAX_CLAIM_LENGTH}
          </span>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="claim-input"
              type="text"
              maxLength={MAX_CLAIM_LENGTH}
              value={claim}
              onChange={(e) => onChangeClaim(e.target.value)}
              placeholder={t.placeholderClaim}
              className="w-full rounded-xl border border-slate-700/90 bg-[#04070D] py-3 pl-10 pr-4 text-sm text-[#F8FAFC] placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading || claim.trim().length < 4}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#22D3EE] px-5 py-3 text-sm font-semibold text-[#04070D] hover:bg-[#38E1FB] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            {loading ? 'Verifying...' : t.testClaimBtn}
          </button>
        </div>

        {/* Optional City & End-Date Refinement + Hypothesis First Switch */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
          <div className="md:col-span-4 flex items-center gap-2">
            <label htmlFor="city-override" className="text-xs text-slate-400 whitespace-nowrap">
              City
            </label>
            <input
              id="city-override"
              type="text"
              value={cityOverride}
              onChange={(e) => onChangeCityOverride(e.target.value)}
              placeholder="Auto-detect (e.g., Ludhiana)"
              className="w-full rounded-lg border border-slate-800 bg-[#04070D] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="md:col-span-4 flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <label htmlFor="end-date-input" className="text-xs text-slate-400 whitespace-nowrap">
              End date
            </label>
            <input
              id="end-date-input"
              type="date"
              value={endDate}
              onChange={(e) => onChangeEndDate(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-[#04070D] px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-cyan-400 focus:outline-none [color-scheme:dark]"
            />
          </div>

          <div className="md:col-span-4 flex md:justify-end">
            <label className="inline-flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hypothesisEnabled}
                onChange={(e) => onToggleHypothesis(e.target.checked)}
                className="h-4 w-4 rounded border-slate-600 bg-[#04070D] accent-[#22D3EE] cursor-pointer"
              />
              <span>{t.hypothesisTitle} Mode</span>
            </label>
          </div>
        </div>

        {/* Quick Preset Chips & City Shortcuts */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-medium text-slate-500">Presets:</span>
          {CLAIM_PRESETS.filter((p) => !p.isLiveTabShortcut).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSubmit(preset.claim, preset)}
              className="rounded-lg border border-slate-800 bg-[#0E1628] px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-400/45 hover:text-cyan-200 transition-colors cursor-pointer"
            >
              {preset.shortTitle}
            </button>
          ))}
          <span className="mx-1 text-slate-700 hidden sm:inline" aria-hidden="true">|</span>
          {CITY_CHIPS.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => onChangeCityOverride(city)}
              className={`rounded-lg px-2 py-1 text-xs transition-colors cursor-pointer ${
                cityOverride.toLowerCase() === city.toLowerCase()
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {city}
            </button>
          ))}
        </div>
      </form>
    </section>
  );
}
