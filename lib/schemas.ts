import { z } from 'zod';

export const ReadingLevelSchema = z.enum(['g6', 'g10', 'g12']);
export type ReadingLevel = z.infer<typeof ReadingLevelSchema>;

export const LanguageSchema = z.enum(['en', 'hi', 'pa']);
export type Language = z.infer<typeof LanguageSchema>;

export const ClaimMetricSchema = z.enum([
  'temperature_max',
  'temperature_mean',
  'precipitation_sum',
  'solar_kp',
]);
export type ClaimMetric = z.infer<typeof ClaimMetricSchema>;

export const VerdictSchema = z.enum([
  'VERIFIED',
  'PARTIALLY_SUPPORTED',
  'EXAGGERATED',
  'CHERRY_PICKED',
  'REFUTED',
]);
export type Verdict = z.infer<typeof VerdictSchema>;

export const HypothesisSchema = z.enum(['rising', 'flat', 'falling']);
export type Hypothesis = z.infer<typeof HypothesisSchema>;

export const MAX_CLAIM_LENGTH = 300;
export const EARLIEST_ERA5_YEAR = 1940;

export function getTodayIsoDate(referenceNow: Date = new Date()): string {
  const y = referenceNow.getUTCFullYear();
  const m = String(referenceNow.getUTCMonth() + 1).padStart(2, '0');
  const d = String(referenceNow.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function clampDateRange(
  startDate: string,
  endDate: string,
  referenceNow: Date = new Date(),
): { startDate: string; endDate: string; clamped: boolean; notice?: string } {
  const todayIso = getTodayIsoDate(referenceNow);
  // ERA5 reanalysis typically lags ~5 days behind real time
  const lagSafe = new Date(referenceNow.getTime() - 5 * 24 * 60 * 60 * 1000);
  const maxIso = getTodayIsoDate(lagSafe);
  const minIso = `${EARLIEST_ERA5_YEAR}-01-01`;

  let safeStart = startDate < minIso ? minIso : startDate;
  let safeEnd = endDate;
  let clamped = false;
  const notices: string[] = [];

  if (endDate > todayIso) {
    safeEnd = maxIso;
    clamped = true;
    notices.push(
      `Future end date (${endDate}) was clamped to ${maxIso} (latest verified ERA5 reanalysis date, accounting for ~5-day lag).`,
    );
  } else if (endDate > maxIso) {
    safeEnd = maxIso;
    clamped = true;
    notices.push(
      `End date (${endDate}) was adjusted to ${maxIso} because ERA5 satellite/reanalysis data lags by ~5 days.`,
    );
  }

  if (safeStart !== startDate) {
    clamped = true;
    notices.push(`Start date (${startDate}) was clamped to ${minIso} (earliest ERA5 year).`);
  }

  if (safeStart > safeEnd) {
    const startYear = Math.max(EARLIEST_ERA5_YEAR, Number(safeEnd.slice(0, 4)) - 30);
    safeStart = `${startYear}-01-01`;
    clamped = true;
    notices.push(`Start date adjusted to ${safeStart} so the range spans a valid historical period.`);
  }

  return {
    startDate: safeStart,
    endDate: safeEnd,
    clamped,
    notice: notices.length > 0 ? notices.join(' ') : undefined,
  };
}

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const ClaimRequestSchema = z.object({
  claim: z
    .string()
    .trim()
    .min(4, 'Please enter a climate or space-weather question or headline.')
    .max(MAX_CLAIM_LENGTH, `Claims must be ${MAX_CLAIM_LENGTH} characters or fewer.`),
  presetId: z.string().trim().max(64).optional(),
  city: z.string().trim().min(1).max(80).optional(),
  startDate: z.string().regex(isoDateRegex).optional(),
  endDate: z.string().regex(isoDateRegex).optional(),
  month: z.number().int().min(1).max(12).optional(),
  language: LanguageSchema.optional(),
});

export const TimeMachineRequestSchema = z.object({
  city: z.string().trim().min(2, 'Enter a city name with at least 2 letters.').max(80),
  month: z.number().int().min(1).max(12),
  day: z.number().int().min(1).max(31),
  endDate: z.string().regex(isoDateRegex).optional(),
});

export const ExplainRequestSchema = z.object({
  claim: z.string().trim().min(2).max(MAX_CLAIM_LENGTH),
  verdict: VerdictSchema,
  readingLevel: ReadingLevelSchema,
  language: LanguageSchema,
  stats: z.object({
    city: z.string().max(80),
    metricLabel: z.string().max(80),
    unit: z.string().max(24),
    periodLabel: z.string().max(80),
    baselineAvg: z.number().finite(),
    recentAvg: z.number().finite(),
    slopePerDecade: z.number().finite(),
    totalChange: z.number().finite(),
    anomaly: z.number().finite(),
    highestYear: z.number().int(),
    highestValue: z.number().finite(),
    lowestYear: z.number().int(),
    lowestValue: z.number().finite(),
    sampleCount: z.number().int().min(1),
    dataSource: z.string().max(120),
    isFallback: z.boolean(),
  }),
});

export interface YearlyPoint {
  year: number;
  value: number;
  anomaly: number;
  trend: number;
  seamSimulatedValue?: number;
}

export interface DeterministicStats {
  count: number;
  mean: number;
  baselineAvg: number;
  recentAvg: number;
  baselinePeriod: string;
  recentPeriod: string;
  slopePerYear: number;
  slopePerDecade: number;
  intercept: number;
  totalChange: number;
  anomaly: number;
  highest: { year: number; value: number };
  lowest: { year: number; value: number };
  percentileOfLatest: number;
  rSquared: number;
  cherryPickWindow: {
    startYear: number;
    endYear: number;
    slopePerDecade: number;
    direction: 'rising' | 'falling' | 'flat';
    caption: string;
  };
}

export interface ClaimAnalysisResponse {
  id: string;
  claim: string;
  city: {
    name: string;
    region: string;
    latitude: number;
    longitude: number;
  };
  metric: ClaimMetric;
  metricLabel: string;
  unit: string;
  periodLabel: string;
  seasonLabel: string;
  verdict: Verdict;
  verdictSummary: string;
  expectedDirection: Hypothesis;
  stats: DeterministicStats;
  series: YearlyPoint[];
  seamNote: string;
  caveats: string[];
  audit: {
    endpointUrl: string;
    modelPinned: string;
    gridResolution: string;
    dataLag: string;
    sourceMode: 'live' | 'fallback';
    fetchedAt: string;
    formulas: string[];
    sampleRawJson: Record<string, unknown>;
  };
  dateClampedNotice?: string;
}

export interface TimeMachineResponse {
  city: {
    name: string;
    region: string;
    latitude: number;
    longitude: number;
  };
  month: number;
  day: number;
  dateLabel: string;
  latestYear: number;
  latestMaxTemp: number;
  latestMeanTemp: number;
  latestPrecip: number;
  percentileWarmest: number;
  hottestDay: { year: number; value: number };
  coldestDay: { year: number; value: number };
  wettestDay: { year: number; value: number };
  averageMaxTemp: number;
  slopePerDecade: number;
  records: Array<{ year: number; maxTemp: number; meanTemp: number; precip: number }>;
  decades: Array<{ decade: string; avgMaxTemp: number; avgPrecip: number; count: number }>;
  dateClampedNotice?: string;
  sourceMode: 'live' | 'fallback';
  endpointUrl: string;
  fetchedAt: string;
}

export interface SpaceWeatherResponse {
  kpCurrent: number;
  kpScale: 'G0' | 'G1' | 'G2' | 'G3' | 'G4' | 'G5';
  kpLabel: string;
  kpSeries: Array<{ time: string; kp: number }>;
  solarWindSpeed: number;
  solarWindDensity: number;
  solarWindSeries: Array<{ time: string; speed: number; density: number }>;
  alerts: Array<{
    id: string;
    issuedAt: string;
    title: string;
    severity: 'nominal' | 'watch' | 'warning' | 'extreme';
    studentSummary: string;
    impacts: string[];
    rawCode: string;
  }>;
  sourceMode: 'live' | 'fallback';
  fetchedAt: string;
  endpoints: string[];
}

export interface EonetEventItem {
  id: string;
  title: string;
  category: 'wildfires' | 'severeStorms' | 'volcanoes' | 'seaLakeIce' | 'other';
  categoryLabel: string;
  date: string;
  latitude: number;
  longitude: number;
  sourceUrl?: string;
}

export interface EventsResponse {
  events: EonetEventItem[];
  countsByCategory: Record<string, number>;
  totalActive: number;
  sourceMode: 'live' | 'fallback';
  fetchedAt: string;
  endpointUrl: string;
}

export interface NasaPowerResponse {
  city: {
    name: string;
    region: string;
    latitude: number;
    longitude: number;
  };
  trailingNullDaysStripped: number;
  validDayCount: number;
  avgIrradiance: number;
  avgTemp: number;
  totalPrecip: number;
  latestValidDate: string;
  series: Array<{
    date: string;
    irradiance: number | null;
    temp: number | null;
    precip: number | null;
  }>;
  sourceMode: 'live' | 'fallback';
  fetchedAt: string;
  endpointUrl: string;
}
