import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  ExternalLink,
  Flame,
  Mountain,
  RefreshCw,
  Snowflake,
  Sun,
  Wind,
  CloudLightning,
} from 'lucide-react';
import type {
  EventsResponse,
  NasaPowerResponse,
  SpaceWeatherResponse,
} from '../../../lib/schemas';
import { INDIAN_CITIES } from '../../../lib/presets';

interface LiveMissionControlProps {
  spaceWeather: SpaceWeatherResponse | null;
  events: EventsResponse | null;
  onRefreshAll: () => void;
  refreshing: boolean;
}

const EVENT_FILTERS = [
  { id: 'all', label: 'All Events' },
  { id: 'wildfires', label: 'Wildfires' },
  { id: 'severeStorms', label: 'Severe Storms' },
  { id: 'volcanoes', label: 'Volcanoes' },
  { id: 'seaLakeIce', label: 'Sea & Lake Ice' },
];

export function LiveMissionControl({
  spaceWeather,
  events,
  onRefreshAll,
  refreshing,
}: LiveMissionControlProps) {
  const [eventFilter, setEventFilter] = useState('all');
  const [powerCity, setPowerCity] = useState('Ludhiana');
  const [powerData, setPowerData] = useState<NasaPowerResponse | null>(null);
  const [powerLoading, setPowerLoading] = useState(false);

  const loadPower = async (city: string) => {
    setPowerLoading(true);
    try {
      const res = await fetch(`/api/nasa-power?city=${encodeURIComponent(city)}`);
      if (!res.ok) return;
      const json = (await res.json()) as NasaPowerResponse;
      setPowerData(json);
    } catch {
      // Keep previous snapshot gracefully
    } finally {
      setPowerLoading(false);
    }
  };

  useEffect(() => {
    loadPower(powerCity);
  }, [powerCity]);

  const kp = spaceWeather?.kpCurrent ?? 4.33;
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const arcLen = circumference * (220 / 360);
  const kpRatio = Math.min(1, Math.max(0.05, kp / 9));

  const filteredEvents = (events?.events ?? []).filter((ev) =>
    eventFilter === 'all' ? true : ev.category === eventFilter,
  );

  const categoryIcon = (cat: string) => {
    if (cat === 'wildfires') return Flame;
    if (cat === 'severeStorms') return CloudLightning;
    if (cat === 'volcanoes') return Mountain;
    if (cat === 'seaLakeIce') return Snowflake;
    return Activity;
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-amber-300">Live Earth × Space Mission Control</p>
          <h2 className="mt-1 text-xl sm:text-2xl font-semibold text-[#F8FAFC]">
            Keyless public satellite &amp; solar telemetry
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            onRefreshAll();
            loadPower(powerCity);
          }}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#0A101D] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Feeds
        </button>
      </div>

      {/* Top Grid: NOAA Kp Gauge + Solar Wind Plasma */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="surface-panel rounded-2xl p-5 sm:p-6 lg:col-span-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-amber-300">NOAA SWPC Planetary K-Index</p>
              <h3 className="mt-1 text-lg font-semibold text-[#F8FAFC]">
                {spaceWeather?.kpLabel ?? 'Active (Below Storm Scale)'}
              </h3>
            </div>
            <span className="font-mono text-[11px] text-slate-400">
              {spaceWeather?.sourceMode === 'live' ? 'Live SWPC' : 'Cached Snapshot'}
            </span>
          </div>

          <div className="my-5 flex items-center justify-center">
            <div className="relative h-[160px] w-[160px]">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-[200deg]">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="rgba(148,163,184,0.16)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${arcLen} ${circumference}`}
                />
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={kp >= 6 ? '#F43F5E' : kp >= 5 ? '#F59E0B' : '#22D3EE'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${arcLen} ${circumference}`}
                  strokeDashoffset={arcLen * (1 - kpRatio)}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-3xl font-semibold text-[#F8FAFC] tabular-nums">
                  {kp.toFixed(2)}
                </span>
                <span className="font-mono text-xs text-amber-300">
                  {spaceWeather?.kpScale ?? 'G0'} / Kp 0–9
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
            <div className="rounded-lg border border-slate-800 bg-[#04070D] py-2">
              <p className="text-cyan-300 font-semibold">Kp 0–4</p>
              <p className="text-slate-500">Quiet/Active</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#04070D] py-2">
              <p className="text-amber-300 font-semibold">Kp 5–6</p>
              <p className="text-slate-500">G1–G2 Minor</p>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#04070D] py-2">
              <p className="text-rose-300 font-semibold">Kp 7–9</p>
              <p className="text-slate-500">G3–G5 Severe</p>
            </div>
          </div>
        </section>

        <section className="surface-panel rounded-2xl p-5 sm:p-6 lg:col-span-7 flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-cyan-300">Solar Wind Plasma (DSCOVR / SWPC)</p>
              <h3 className="mt-1 text-lg font-semibold text-[#F8FAFC]">
                24-Hour Speed &amp; Particle Density
              </h3>
            </div>
            <div className="flex items-center gap-4 font-mono text-xs tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-cyan-300">
                <Wind className="h-3.5 w-3.5" />
                {spaceWeather?.solarWindSpeed ?? 518} km/s
              </span>
              <span className="text-amber-300">
                {spaceWeather?.solarWindDensity ?? 7.4} p/cm³
              </span>
            </div>
          </div>

          <div className="mt-4 h-[215px] flex-1 rounded-xl border border-slate-800/80 bg-[#04070D]/80 p-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={spaceWeather?.solarWindSeries ?? []}
                margin={{ top: 10, right: 12, left: -12, bottom: 2 }}
              >
                <defs>
                  <linearGradient id="solarWindGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(34,211,238,0.32)" />
                    <stop offset="100%" stopColor="rgba(34,211,238,0.0)" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis
                  dataKey="time"
                  stroke="#64748B"
                  tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                />
                <YAxis
                  stroke="#64748B"
                  domain={['dataMin - 40', 'dataMax + 40']}
                  tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A101D',
                    border: '1px solid rgba(148,163,184,0.22)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    fontFamily: 'JetBrains Mono',
                  }}
                  formatter={(val: unknown) => [`${val} km/s`, 'Solar Wind']}
                />
                <Area
                  type="monotone"
                  dataKey="speed"
                  stroke="#22D3EE"
                  strokeWidth={2}
                  fill="url(#solarWindGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Active NOAA Alerts Translated for Students */}
      <section className="surface-panel rounded-2xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-[#F8FAFC]">
            Active NOAA Space Weather Alerts (Translated for Students)
          </h3>
          <span className="font-mono text-[11px] text-slate-400">
            {spaceWeather?.alerts.length ?? 0} recent bulletins
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {(spaceWeather?.alerts ?? []).map((alert) => (
            <article
              key={alert.id}
              className={`rounded-xl border p-4 ${
                alert.severity === 'extreme' || alert.severity === 'warning'
                  ? 'border-rose-500/35 bg-rose-950/20'
                  : alert.severity === 'watch'
                    ? 'border-amber-500/35 bg-amber-950/20'
                    : 'border-slate-800 bg-[#04070D]/80'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-amber-300">
                  {alert.rawCode}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {alert.issuedAt.slice(0, 16).replace('T', ' ')} UTC
                </span>
              </div>
              <h4 className="mt-1.5 text-sm font-semibold text-[#F8FAFC]">{alert.title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {alert.studentSummary}
              </p>
              <ul className="mt-2.5 space-y-1 text-[11px] text-slate-400 list-disc pl-4">
                {alert.impacts.map((imp) => (
                  <li key={imp}>{imp}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* NASA EONET v3 Active Natural Events */}
      <section className="surface-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-emerald-300">NASA EONET v3 Global Tracker</p>
            <h3 className="mt-0.5 text-lg font-semibold text-[#F8FAFC]">
              Active Natural Events ({events?.totalActive ?? 0})
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {EVENT_FILTERS.map((f) => {
              const active = eventFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setEventFilter(f.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#22D3EE] text-[#04070D]'
                      : 'border border-slate-800 bg-[#04070D] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filteredEvents.slice(0, 8).map((ev) => {
            const Icon = categoryIcon(ev.category);
            return (
              <article
                key={ev.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#04070D]/80 p-4 hover:border-slate-600 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1 text-cyan-300 font-medium">
                      <Icon className="h-3.5 w-3.5" />
                      {ev.categoryLabel}
                    </span>
                    <span className="font-mono">{ev.date.slice(0, 10)}</span>
                  </div>
                  <h4 className="mt-2 text-sm font-semibold text-[#F8FAFC] leading-snug">
                    {ev.title}
                  </h4>
                </div>
                <div className="mt-4 flex items-center justify-between gap-2 font-mono text-[11px] text-slate-500">
                  <span>
                    {ev.latitude.toFixed(1)}°, {ev.longitude.toFixed(1)}°
                  </span>
                  {ev.sourceUrl && (
                    <a
                      href={ev.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200"
                    >
                      Source <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* NASA POWER 30-Day Solar & Agriculture Snapshot */}
      <section className="surface-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-amber-300">NASA LaRC POWER Daily Point</p>
            <h3 className="mt-0.5 text-lg font-semibold text-[#F8FAFC]">
              30-Day Solar Irradiance, Temp &amp; Rainfall Snapshot
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="power-city-select" className="text-xs text-slate-400">
              City
            </label>
            <select
              id="power-city-select"
              value={powerCity}
              onChange={(e) => setPowerCity(e.target.value)}
              className="rounded-lg border border-slate-700 bg-[#04070D] px-3 py-1.5 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
            >
              {INDIAN_CITIES.slice(0, 8).map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {powerData && (
          <div className={`mt-4 space-y-4 ${powerLoading ? 'opacity-65' : ''}`}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-800 bg-[#04070D]/80 p-3.5">
                <div className="flex items-center gap-1.5 text-xs text-amber-300">
                  <Sun className="h-3.5 w-3.5" />
                  <span>Avg Solar Irradiance</span>
                </div>
                <p className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">
                  {powerData.avgIrradiance}{' '}
                  <span className="text-xs font-normal text-slate-400">MJ/m²/day</span>
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                  ≈ {(powerData.avgIrradiance / 3.6).toFixed(2)} kWh/m²/day
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#04070D]/80 p-3.5">
                <p className="text-xs text-cyan-300">Avg Surface Temp (T2M)</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">
                  {powerData.avgTemp}{' '}
                  <span className="text-xs font-normal text-slate-400">°C</span>
                </p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#04070D]/80 p-3.5">
                <p className="text-xs text-emerald-300">Total Rainfall (PRECTOTCORR)</p>
                <p className="mt-1 font-mono text-xl font-semibold text-[#F8FAFC] tabular-nums">
                  {powerData.totalPrecip}{' '}
                  <span className="text-xs font-normal text-slate-400">mm</span>
                </p>
              </div>
            </div>

            <div className="h-[190px] rounded-xl border border-slate-800/80 bg-[#04070D]/80 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={powerData.series} margin={{ top: 8, right: 12, left: -12, bottom: 2 }}>
                  <defs>
                    <linearGradient id="powerSolarGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(245,158,11,0.3)" />
                      <stop offset="100%" stopColor="rgba(245,158,11,0.0)" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v: string) => v.slice(5)}
                    stroke="#64748B"
                    tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  />
                  <YAxis
                    stroke="#64748B"
                    tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A101D',
                      border: '1px solid rgba(148,163,184,0.22)',
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontFamily: 'JetBrains Mono',
                    }}
                    formatter={(val: unknown) => [`${val} MJ/m²/day`, 'Solar Irradiance']}
                  />
                  <Area
                    type="monotone"
                    dataKey="irradiance"
                    stroke="#F59E0B"
                    strokeWidth={2}
                    fill="url(#powerSolarGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <p className="font-mono text-[11px] text-slate-400">
              Latest verified day: {powerData.latestValidDate} · {powerData.validDayCount} valid days ·{' '}
              {powerData.trailingNullDaysStripped} trailing unpublished (-999/null) days safely removed ·{' '}
              {powerData.sourceMode === 'live' ? 'Live NASA POWER' : 'Cached Snapshot'}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
