import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CLAIM_PRESETS, type ClaimPreset } from '../../../lib/presets';
import type {
  ClaimAnalysisResponse,
  EventsResponse,
  Hypothesis,
  Language,
  ReadingLevel,
  SpaceWeatherResponse,
} from '../../../lib/schemas';
import { StudioTopBar, type StudioTab } from './StudioTopBar';
import { ClaimInput } from './ClaimInput';
import { VerificationScanner } from './VerificationScanner';
import { HypothesisGate } from './HypothesisGate';
import { VerdictCard } from './VerdictCard';
import { ChartLieDetector } from './ChartLieDetector';
import { ExplainerPanel } from './ExplainerPanel';
import { TimeMachineView } from './TimeMachineView';
import { LiveMissionControl } from './LiveMissionControl';
import { DataHonestyDrawer } from './DataHonestyDrawer';
import { ShowMathDrawer } from './ShowMathDrawer';
import { ExportProjectModal } from './ExportProjectModal';
import { ErrorAlert } from '../ui/ErrorAlert';

interface StudioShellProps {
  initialTab?: StudioTab;
  initialPresetId?: string;
  spaceWeather: SpaceWeatherResponse | null;
  events: EventsResponse | null;
  onRefreshLive: () => void;
  refreshingLive: boolean;
  onBackHome: () => void;
}

function getDefaultEndDate(): string {
  const lagSafe = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000);
  const y = lagSafe.getUTCFullYear();
  const m = String(lagSafe.getUTCMonth() + 1).padStart(2, '0');
  const d = String(lagSafe.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function StudioShell({
  initialTab = 'claim',
  initialPresetId,
  spaceWeather,
  events,
  onRefreshLive,
  refreshingLive,
  onBackHome,
}: StudioShellProps) {
  const presetFromUrl = initialPresetId
    ? CLAIM_PRESETS.find((p) => p.id === initialPresetId)
    : undefined;

  const [activeTab, setActiveTab] = useState<StudioTab>(
    presetFromUrl?.isLiveTabShortcut ? 'live' : initialTab,
  );
  const [language, setLanguage] = useState<Language>('en');
  const [readingLevel, setReadingLevel] = useState<ReadingLevel>('g10');

  const [claimText, setClaimText] = useState(
    presetFromUrl?.claim ?? CLAIM_PRESETS[0].claim,
  );
  const [cityOverride, setCityOverride] = useState('');
  const [endDate, setEndDate] = useState(getDefaultEndDate);
  const [hypothesisEnabled, setHypothesisEnabled] = useState(true);
  const [hypothesisGuess, setHypothesisGuess] = useState<Hypothesis | null>(null);
  const [revealed, setRevealed] = useState(false);

  const [loading, setLoading] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [error, setError] = useState<{ code?: string; message: string } | null>(null);
  const [analysis, setAnalysis] = useState<ClaimAnalysisResponse | null>(null);

  const [mathOpen, setMathOpen] = useState(false);
  const [honestyOpen, setHonestyOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const runClaimAnalysis = useCallback(
    async (overrideClaim?: string, preset?: ClaimPreset) => {
      const targetClaim = (overrideClaim ?? claimText).trim();
      if (targetClaim.length < 4) {
        setError({
          code: 'INVALID_CLAIM',
          message: 'Please enter a climate question or headline (at least 4 characters).',
        });
        return;
      }

      if (preset?.isLiveTabShortcut) {
        setActiveTab('live');
        return;
      }

      setClaimText(targetClaim);
      setActiveTab('claim');
      setLoading(true);
      setError(null);
      setScanStep(0);
      setHypothesisGuess(null);
      setRevealed(!hypothesisEnabled);

      // Smoothly progress the 4-step verification scanner while fetching
      const timer1 = setTimeout(() => setScanStep(1), 220);
      const timer2 = setTimeout(() => setScanStep(2), 500);
      const timer3 = setTimeout(() => setScanStep(3), 760);

      try {
        const res = await fetch('/api/claim', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            claim: targetClaim,
            presetId: preset?.id,
            city: cityOverride.trim() || undefined,
            endDate: endDate || undefined,
            language,
          }),
        });

        const contentType = res.headers.get('content-type') ?? '';
        if (!contentType.includes('application/json')) {
          setError({
            code: 'BACKEND_UNREACHABLE',
            message:
              'The /api/claim endpoint returned a non-JSON response. Make sure api/index.js and vercel.json are deployed together on Vercel, then verify /api/health returns JSON.',
          });
          setLoading(false);
          return;
        }

        const json = await res.json();
        if (!res.ok) {
          setError({
            code: json.code,
            message: json.message ?? 'Could not analyze that claim.',
          });
          setLoading(false);
          return;
        }

        setScanStep(4);
        setAnalysis(json as ClaimAnalysisResponse);
      } catch {
        setError({
          code: 'NETWORK_ERROR',
          message: 'Unable to reach ClimaScope backend. Please retry in a moment.',
        });
      } finally {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
        setLoading(false);
      }
    },
    [cityOverride, claimText, endDate, hypothesisEnabled, language],
  );

  // Auto-run initial preset on studio mount only when starting on the Claim Tester tab
  useEffect(() => {
    if (initialTab !== 'claim' || presetFromUrl?.isLiveTabShortcut) {
      return;
    }
    const startPreset = presetFromUrl ?? CLAIM_PRESETS[0];
    runClaimAnalysis(startPreset.claim, startPreset);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close drawers on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMathOpen(false);
        setHonestyOpen(false);
        setExportOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="min-h-screen atmospheric-bg relative">
      <div className="pointer-events-none fixed inset-0 dot-grid-overlay opacity-45" aria-hidden="true" />

      <StudioTopBar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        language={language}
        onChangeLanguage={setLanguage}
        onBackHome={onBackHome}
        onOpenMath={() => setMathOpen(true)}
        onOpenHonesty={() => setHonestyOpen(true)}
        onOpenExport={() => setExportOpen(true)}
        canExport={Boolean(analysis)}
      />

      <main className="relative z-10 mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'claim' && (
          <div className="space-y-6">
            <ClaimInput
              claim={claimText}
              onChangeClaim={setClaimText}
              cityOverride={cityOverride}
              onChangeCityOverride={setCityOverride}
              endDate={endDate}
              onChangeEndDate={setEndDate}
              hypothesisEnabled={hypothesisEnabled}
              onToggleHypothesis={(val) => {
                setHypothesisEnabled(val);
                if (!val) setRevealed(true);
              }}
              onSubmit={(override, preset) => runClaimAnalysis(override, preset)}
              loading={loading}
              language={language}
            />

            {loading && <VerificationScanner activeStep={scanStep} />}

            {error && (
              <ErrorAlert
                code={error.code}
                message={error.message}
                onRetry={() => runClaimAnalysis()}
              />
            )}

            {analysis?.dateClampedNotice && (
              <ErrorAlert
                code="DATE_CLAMPED"
                tone="amber"
                title="Future / Lag Date Clamped Automatically"
                message={analysis.dateClampedNotice}
              />
            )}

            {analysis && !loading && (
              <AnimatePresence mode="wait">
                {hypothesisEnabled && !revealed ? (
                  <HypothesisGate
                    key="hypothesis-gate"
                    claim={analysis.claim}
                    language={language}
                    selectedGuess={hypothesisGuess}
                    onSelectGuess={setHypothesisGuess}
                    onReveal={() => setRevealed(true)}
                  />
                ) : (
                  <div key="revealed-results" className="space-y-6">
                    <VerdictCard analysis={analysis} studentGuess={hypothesisGuess} />
                    <ChartLieDetector analysis={analysis} language={language} />
                    <ExplainerPanel
                      analysis={analysis}
                      language={language}
                      readingLevel={readingLevel}
                      onChangeReadingLevel={setReadingLevel}
                    />
                  </div>
                )}
              </AnimatePresence>
            )}
          </div>
        )}

        {activeTab === 'timemachine' && (
          <TimeMachineView language={language} readingLevel={readingLevel} />
        )}

        {activeTab === 'live' && (
          <LiveMissionControl
            spaceWeather={spaceWeather}
            events={events}
            onRefreshAll={onRefreshLive}
            refreshing={refreshingLive}
          />
        )}
      </main>

      <DataHonestyDrawer open={honestyOpen} onClose={() => setHonestyOpen(false)} />
      <ShowMathDrawer open={mathOpen} onClose={() => setMathOpen(false)} analysis={analysis} />
      <ExportProjectModal open={exportOpen} onClose={() => setExportOpen(false)} analysis={analysis} />
    </div>
  );
}
