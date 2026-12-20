import type { EventsResponse, SpaceWeatherResponse } from '../../../lib/schemas';
import { Activity, ArrowUpRight, Flame, Radio, Wind } from 'lucide-react';

interface SpaceTickerProps {
  spaceWeather: SpaceWeatherResponse | null;
  events: EventsResponse | null;
  onOpenLive: () => void;
}

export function SpaceTicker({ spaceWeather, events, onOpenLive }: SpaceTickerProps) {
  const kp = spaceWeather?.kpCurrent ?? 4.33;
  const kpScale = spaceWeather?.kpScale ?? 'G0';
  const wind = spaceWeather?.solarWindSpeed ?? 518;
  const alertsCount = spaceWeather?.alerts.length ?? 2;
  const activeEvents = events?.totalActive ?? 8;
  const wildfires = events?.countsByCategory?.wildfires ?? 2;
  const storms = events?.countsByCategory?.severeStorms ?? 3;
  const sourceLabel = spaceWeather?.sourceMode === 'live' ? 'Live NOAA SWPC' : 'Cached SWPC';

  const items = [
    {
      icon: Activity,
      label: `Planetary Kp ${kp.toFixed(2)} (${kpScale})`,
      accent: kp >= 5 ? 'text-rose-300' : 'text-amber-300',
    },
    {
      icon: Wind,
      label: `Solar Wind ${wind} km/s`,
      accent: 'text-cyan-300',
    },
    {
      icon: Radio,
      label: `${alertsCount} Active Space Alerts`,
      accent: 'text-slate-200',
    },
    {
      icon: Flame,
      label: `${activeEvents} NASA EONET Events (${wildfires} Wildfires · ${storms} Storms)`,
      accent: 'text-emerald-300',
    },
  ];

  const repeated = [...items, ...items, ...items, ...items];

  return (
    <div className="ticker-container border-b border-slate-800/80 bg-[#060B15]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1360px] items-center">
        <button
          type="button"
          onClick={onOpenLive}
          className="flex shrink-0 items-center gap-2 border-r border-slate-800/80 px-4 py-2 text-xs font-medium text-cyan-300 hover:bg-cyan-500/10 transition-colors whitespace-nowrap cursor-pointer"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" aria-hidden="true" />
          <span className="font-mono">{sourceLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>

        <div className="relative flex-1 overflow-hidden py-2">
          <div className="animate-ticker flex w-max items-center gap-8 px-4">
            {repeated.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={`${item.label}-${idx}`}
                  type="button"
                  onClick={onOpenLive}
                  className="inline-flex items-center gap-2 text-xs text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Icon className={`h-3.5 w-3.5 ${item.accent}`} />
                  <span className="font-mono tabular-nums">{item.label}</span>
                  <span className="text-slate-700" aria-hidden="true">·</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
