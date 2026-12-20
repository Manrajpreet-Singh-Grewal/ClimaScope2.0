import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calendar, Clock, Droplets, Flame, Snowflake } from 'lucide-react';
import type { Language, ReadingLevel, TimeMachineResponse } from '../../../lib/schemas';
import { INDIAN_CITIES } from '../../../lib/presets';
import { ErrorAlert } from '../ui/ErrorAlert';

interface TimeMachineViewProps {
  language: Language;
  readingLevel: ReadingLevel;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatOrdinal(n: number): string {
  const rounded = Math.round(n);
  const mod100 = rounded % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${rounded}th`;
  switch (rounded % 10) {
    case 1: return `${rounded}st`;
    case 2: return `${rounded}nd`;
    case 3: return `${rounded}rd`;
    default: return `${rounded}th`;
  }
}

export function TimeMachineView({ language, readingLevel }: TimeMachineViewProps) {
  const [city, setCity] = useState('Ludhiana');
  const [month, setMonth] = useState(5);
  const [day, setDay] = useState(15);
  const [data, setData] = useState<TimeMachineResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ code?: string; message: string } | null>(null);

  const runLookup = async (targetCity = city, targetMonth = month, targetDay = day) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/timemachine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: targetCity.trim(),
          month: targetMonth,
          day: targetDay,
        }),
      });
      const contentType = res.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) {
        setError({
          code: 'BACKEND_UNREACHABLE',
          message:
            'The /api/timemachine endpoint returned a non-JSON response. Ensure api/index.ts and vercel.json are deployed together on Vercel.',
        });
        return;
      }

      const json = await res.json();
      if (!res.ok) {
        setError({ code: json.code, message: json.message ?? 'Could not fetch historical date.' });
        return;
      }
      setData(json as TimeMachineResponse);
    } catch {
      setError({ code: 'NETWORK_ERROR', message: 'Unable to reach ClimaScope API right now.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runLookup('Ludhiana', 5, 15);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup();
  };

  const takeaway = (() => {
    if (!data) return '';
    if (language === 'hi') {
      return `${data.city.name} में ${data.dateLabel} को 1940 से अब तक औसत अधिकतम तापमान ${data.averageMaxTemp}°C रहा। ${data.latestYear} (${data.latestMaxTemp}°C) रिकॉर्ड पर सबसे गर्म दिनों के ${data.percentileWarmest}% पर्सेंटाइल पर है (ढलान: ${data.slopePerDecade >= 0 ? '+' : ''}${data.slopePerDecade}°C/दशक)।`;
    }
    if (language === 'pa') {
      return `${data.city.name} ਵਿੱਚ ${data.dateLabel} ਨੂੰ 1940 ਤੋਂ ਹੁਣ ਤੱਕ ਔਸਤ ਤਾਪਮਾਨ ${data.averageMaxTemp}°C ਰਿਹਾ। ${data.latestYear} (${data.latestMaxTemp}°C) ਰਿਕਾਰਡ ਦੇ ${data.percentileWarmest}% ਪਰਸੈਂਟਾਈਲ ਉੱਤੇ ਹੈ (${data.slopePerDecade >= 0 ? '+' : ''}${data.slopePerDecade}°C/ਦਹਾਕਾ)।`;
    }
    if (readingLevel === 'g6') {
      return `Think of ${data.dateLabel} across ${data.records.length} birthdays in ${data.city.name}. The most recent one (${data.latestYear}: ${data.latestMaxTemp}°C) beat roughly ${Math.round(data.percentileWarmest)}% of all matching days since 1940!`;
    }
    return `In ${data.city.name}, ${data.dateLabel} averages ${data.averageMaxTemp}°C across ${data.records.length} ERA5 years. ${data.latestYear} (${data.latestMaxTemp}°C) ranks at the ${formatOrdinal(data.percentileWarmest)} percentile, with a long-term OLS slope of ${data.slopePerDecade >= 0 ? '+' : ''}${data.slopePerDecade}°C per decade.`;
  })();

  return (
    <div className="space-y-6">
      <section className="surface-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-cyan-300">Birthday / Historical Time Machine</p>
            <h2 className="mt-1 text-xl font-semibold text-[#F8FAFC]">
              Compare one exact calendar day across 85+ years of ERA5 history
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-400">1940–present · models=era5</span>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-5">
            <label htmlFor="tm-city" className="block text-xs font-medium text-slate-300 mb-1.5">
              City
            </label>
            <input
              id="tm-city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Ludhiana, New Delhi, Mumbai..."
              className="w-full rounded-xl border border-slate-700 bg-[#04070D] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="tm-month" className="block text-xs font-medium text-slate-300 mb-1.5">
              Month
            </label>
            <select
              id="tm-month"
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-700 bg-[#04070D] px-3 py-2.5 text-sm text-[#F8FAFC] focus:border-cyan-400 focus:outline-none"
            >
              {MONTHS.map((m, idx) => (
                <option key={m} value={idx + 1}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="tm-day" className="block text-xs font-medium text-slate-300 mb-1.5">
              Day
            </label>
            <input
              id="tm-day"
              type="number"
              min={1}
              max={31}
              value={day}
              onChange={(e) => setDay(Math.max(1, Math.min(31, Number(e.target.value) || 1)))}
              className="w-full rounded-xl border border-slate-700 bg-[#04070D] px-3 py-2.5 font-mono text-sm text-[#F8FAFC] focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#22D3EE] px-4 py-2.5 text-sm font-semibold text-[#04070D] hover:bg-[#38E1FB] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Clock className="h-4 w-4" />
              {loading ? 'Loading...' : 'Explore'}
            </button>
          </div>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-slate-500">Quick cities:</span>
          {INDIAN_CITIES.slice(0, 6).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCity(c.name);
                runLookup(c.name, month, day);
              }}
              className="rounded-lg border border-slate-800 bg-[#0E1628] px-2.5 py-1 text-xs text-slate-300 hover:border-cyan-400/45 hover:text-cyan-200 transition-colors cursor-pointer"
            >
              {c.name}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <ErrorAlert
          code={error.code}
          message={error.message}
          onRetry={() => runLookup()}
        />
      )}

      {data && (
        <div className="space-y-6">
          {/* KPI Summary Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="surface-panel rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs text-cyan-300">
                <Calendar className="h-4 w-4" />
                <span>Warmth Percentile</span>
              </div>
              <p className="mt-2 font-mono text-3xl font-semibold text-[#F8FAFC] tabular-nums">
                {formatOrdinal(data.percentileWarmest)}
                <span className="ml-1.5 text-sm font-normal text-slate-400">pct</span>
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Top {Math.max(1, Math.round(100 - data.percentileWarmest))}% warmest {data.dateLabel}
              </p>
            </div>

            <div className="surface-panel rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs text-rose-300">
                <Flame className="h-4 w-4" />
                <span>Hottest {data.dateLabel}</span>
              </div>
              <p className="mt-2 font-mono text-3xl font-semibold text-rose-300 tabular-nums">
                {data.hottestDay.value}
                <span className="ml-1 text-sm font-normal text-slate-400">°C</span>
              </p>
              <p className="mt-1 font-mono text-xs text-slate-400">Year {data.hottestDay.year}</p>
            </div>

            <div className="surface-panel rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs text-indigo-300">
                <Snowflake className="h-4 w-4" />
                <span>Coldest {data.dateLabel}</span>
              </div>
              <p className="mt-2 font-mono text-3xl font-semibold text-indigo-300 tabular-nums">
                {data.coldestDay.value}
                <span className="ml-1 text-sm font-normal text-slate-400">°C</span>
              </p>
              <p className="mt-1 font-mono text-xs text-slate-400">Year {data.coldestDay.year}</p>
            </div>

            <div className="surface-panel rounded-2xl p-5">
              <div className="flex items-center gap-2 text-xs text-emerald-300">
                <Droplets className="h-4 w-4" />
                <span>Wettest {data.dateLabel}</span>
              </div>
              <p className="mt-2 font-mono text-3xl font-semibold text-emerald-300 tabular-nums">
                {data.wettestDay.value}
                <span className="ml-1 text-sm font-normal text-slate-400">mm</span>
              </p>
              <p className="mt-1 font-mono text-xs text-slate-400">Year {data.wettestDay.year}</p>
            </div>
          </div>

          {/* Decade-by-Decade Comparison Bar Chart */}
          <section className="surface-panel rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-semibold text-[#F8FAFC]">
                  Decade-by-Decade Average Max Temp ({data.dateLabel})
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  {data.city.name}, {data.city.region} ·{' '}
                  {data.sourceMode === 'live' ? 'Live ERA5 Archive' : 'Cached Snapshot'}
                </p>
              </div>
              <span className="font-mono text-xs text-amber-300 tabular-nums">
                OLS {data.slopePerDecade >= 0 ? '+' : ''}
                {data.slopePerDecade}°C / decade
              </span>
            </div>

            <div className="mt-5 h-[280px] w-full rounded-xl border border-slate-800/80 bg-[#04070D]/80 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.decades} margin={{ top: 12, right: 16, left: -8, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis
                    dataKey="decade"
                    stroke="#64748B"
                    tick={{ fill: '#CBD5E1', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                  />
                  <YAxis
                    stroke="#64748B"
                    domain={['dataMin - 2', 'dataMax + 1.5']}
                    tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                    tickFormatter={(v: number) => `${Math.round(v)}°C`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A101D',
                      border: '1px solid rgba(148,163,184,0.25)',
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontFamily: 'JetBrains Mono',
                    }}
                    formatter={(val: unknown) => [`${Number(val).toFixed(2)}°C`, 'Decade Avg Max']}
                  />
                  <Bar dataKey="avgMaxTemp" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1]">{takeaway}</p>
          </section>
        </div>
      )}
    </div>
  );
}
