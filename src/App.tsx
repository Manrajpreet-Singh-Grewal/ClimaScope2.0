import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import type { EventsResponse, SpaceWeatherResponse } from '../lib/schemas';
import type { ClaimPreset } from '../lib/presets';
import { Logo } from './components/ui/Logo';
import { SpaceTicker } from './components/ui/SpaceTicker';
import { ToastProvider } from './components/ui/ToastProvider';
import { HeroSection } from './components/landing/HeroSection';
import { EvidenceBento } from './components/landing/EvidenceBento';
import { MiniLieDetector } from './components/landing/MiniLieDetector';
import { PresetClaimsStrip } from './components/landing/PresetClaimsStrip';
import { StudioShell } from './components/studio/StudioShell';
import type { StudioTab } from './components/studio/StudioTopBar';

interface RouteState {
  path: '/' | '/studio';
  tab: StudioTab;
  presetId?: string;
}

function parseRouteFromLocation(): RouteState {
  if (typeof window === 'undefined') {
    return { path: '/', tab: 'claim' };
  }
  const url = new URL(window.location.href);
  const autostart = url.searchParams.get('autostart') === '1';
  const rawTab = url.searchParams.get('tab');
  const tab: StudioTab =
    rawTab === 'live' ? 'live' : rawTab === 'timemachine' ? 'timemachine' : 'claim';
  const presetId = url.searchParams.get('preset') ?? undefined;

  if (url.pathname.startsWith('/studio') || autostart || rawTab || presetId) {
    return { path: '/studio', tab, presetId };
  }
  return { path: '/', tab: 'claim' };
}

const DATA_SOURCES = [
  {
    name: 'Open-Meteo + Copernicus ERA5',
    detail: '0.25° (~25 km) global reanalysis from 1940–present. Strictly pinned with models=era5.',
    license: 'CC BY 4.0 · Keyless',
  },
  {
    name: 'NASA LaRC POWER',
    detail: '0.5° (~50 km) solar irradiance, temperature, and rainfall with trailing nulls stripped.',
    license: 'Open Data · Keyless',
  },
  {
    name: 'NOAA SWPC Space Weather',
    detail: 'Live Planetary Kp index, DSCOVR solar-wind plasma, and geomagnetic alerts.',
    license: 'Public Domain · CORS *',
  },
  {
    name: 'NASA EONET v3',
    detail: 'Real-time global wildfires, severe storms, volcanic activity, and sea ice events.',
    license: 'Open Data · Keyless',
  },
];

function ClimaScopeApp() {
  const [route, setRoute] = useState<RouteState>(parseRouteFromLocation);
  const [spaceWeather, setSpaceWeather] = useState<SpaceWeatherResponse | null>(null);
  const [events, setEvents] = useState<EventsResponse | null>(null);
  const [refreshingLive, setRefreshingLive] = useState(false);

  const navigate = useCallback((next: RouteState) => {
    setRoute(next);
    if (typeof window !== 'undefined') {
      const target = new URL(window.location.href);
      target.pathname = next.path;
      target.search = '';
      if (next.path === '/studio') {
        if (next.tab !== 'claim') target.searchParams.set('tab', next.tab);
        if (next.presetId) target.searchParams.set('preset', next.presetId);
      }
      window.history.pushState({}, '', target.pathname + target.search);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(parseRouteFromLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const fetchLiveFeeds = useCallback(async () => {
    setRefreshingLive(true);
    try {
      const [swRes, evRes] = await Promise.all([
        fetch('/api/space-weather'),
        fetch('/api/events'),
      ]);
      if (swRes.ok && (swRes.headers.get('content-type') ?? '').includes('application/json')) {
        setSpaceWeather((await swRes.json()) as SpaceWeatherResponse);
      }
      if (evRes.ok && (evRes.headers.get('content-type') ?? '').includes('application/json')) {
        setEvents((await evRes.json()) as EventsResponse);
      }
    } catch {
      // Backend handles fallbacks; keep current state quietly if offline
    } finally {
      setRefreshingLive(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveFeeds();
  }, [fetchLiveFeeds]);

  const handleSelectPreset = (preset: ClaimPreset) => {
    if (preset.isLiveTabShortcut) {
      navigate({ path: '/studio', tab: 'live' });
    } else {
      navigate({ path: '/studio', tab: 'claim', presetId: preset.id });
    }
  };

  if (route.path === '/studio') {
    return (
      <StudioShell
        key={`${route.tab}-${route.presetId ?? 'default'}`}
        initialTab={route.tab}
        initialPresetId={route.presetId}
        spaceWeather={spaceWeather}
        events={events}
        onRefreshLive={fetchLiveFeeds}
        refreshingLive={refreshingLive}
        onBackHome={() => navigate({ path: '/', tab: 'claim' })}
      />
    );
  }

  return (
    <div className="min-h-screen atmospheric-bg relative">
      <div className="pointer-events-none fixed inset-0 dot-grid-overlay opacity-55" aria-hidden="true" />

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#04070D]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2.5 text-lg font-display font-semibold tracking-tight text-[#F8FAFC] whitespace-nowrap shrink-0"
          >
            <Logo size={28} />
            ClimaScope
          </a>

          {/* Zone 2: 4 single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#CBD5E1]"
          >
            <a
              href="#features"
              className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#lie-detector"
              className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
            >
              Lie Detector
            </a>
            <a
              href="#live-feeds"
              className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
            >
              Live Feeds
            </a>
            <a
              href="#data-sources"
              className="hover:text-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
            >
              Data Sources
            </a>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <button
            type="button"
            onClick={() => navigate({ path: '/studio', tab: 'claim' })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#22D3EE] px-4 py-2 text-xs sm:text-sm font-semibold text-[#04070D] hover:bg-[#38E1FB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Launch Explorer
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Live Space-Weather Ticker Strip */}
      <SpaceTicker
        spaceWeather={spaceWeather}
        events={events}
        onOpenLive={() => navigate({ path: '/studio', tab: 'live' })}
      />

      <main className="relative z-10">
        <HeroSection
          spaceWeather={spaceWeather}
          onLaunchStudio={() => navigate({ path: '/studio', tab: 'claim' })}
          onJumpLieDetector={() => {
            document.getElementById('lie-detector')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <EvidenceBento />

        <MiniLieDetector
          onOpenStudio={() => navigate({ path: '/studio', tab: 'claim', presetId: 'ludhiana-may' })}
        />

        <PresetClaimsStrip onSelectPreset={handleSelectPreset} />

        {/* Data Sources Transparency Grid */}
        <section id="data-sources" className="mx-auto max-w-[1360px] px-6 py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-emerald-300">Open-Science Attribution</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#F8FAFC]">
              Powered by verified public scientific agencies
            </h2>
            <p className="mt-3 text-sm text-[#CBD5E1] leading-relaxed">
              Every statistic is computed deterministically from real historical archives or live
              telemetry feeds — with seamless offline snapshots bundled for resilient demos.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DATA_SOURCES.map((src) => (
              <div
                key={src.name}
                className="surface-panel rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-sm font-semibold text-[#F8FAFC]">{src.name}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{src.detail}</p>
                </div>
                <p className="mt-4 font-mono text-[11px] text-cyan-300">{src.license}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Clean Open-Science Footer */}
      <footer className="relative z-10 border-t border-slate-800/80 bg-[#04070D]/95">
        <div className="mx-auto flex max-w-[1360px] flex-col gap-4 px-6 py-8 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-[#F8FAFC]">ClimaScope</p>
            <p className="text-xs text-slate-400">
              Data: Open-Meteo (CC BY 4.0) · Copernicus ERA5 · NASA LaRC POWER · NOAA SWPC · NASA EONET
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Zero PII · Zero Database · No Accounts
            </span>
            <span aria-hidden="true">·</span>
            <span>Deterministic Math Verified</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <ClimaScopeApp />
      </ToastProvider>
    </MotionConfig>
  );
}
