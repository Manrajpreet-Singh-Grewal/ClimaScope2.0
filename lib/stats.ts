import type { ClaimMetric, DeterministicStats, Hypothesis, Verdict, YearlyPoint } from './schemas';

export function roundTo(value: number, decimals = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function computeMean(values: number[]): number {
  if (values.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < values.length; i += 1) {
    sum += values[i];
  }
  return sum / values.length;
}

export interface RegressionResult {
  slope: number;
  intercept: number;
  rSquared: number;
}

export function computeLinearRegression(points: Array<{ x: number; y: number }>): RegressionResult {
  const n = points.length;
  if (n < 2) {
    return {
      slope: 0,
      intercept: n === 1 ? points[0].y : 0,
      rSquared: 0,
    };
  }

  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < n; i += 1) {
    sumX += points[i].x;
    sumY += points[i].y;
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let numerator = 0;
  let denomX = 0;
  let totalSS = 0;
  for (let i = 0; i < n; i += 1) {
    const dx = points[i].x - meanX;
    const dy = points[i].y - meanY;
    numerator += dx * dy;
    denomX += dx * dx;
    totalSS += dy * dy;
  }

  if (denomX === 0) {
    return { slope: 0, intercept: meanY, rSquared: 0 };
  }

  const slope = numerator / denomX;
  const intercept = meanY - slope * meanX;

  let residualSS = 0;
  for (let i = 0; i < n; i += 1) {
    const pred = slope * points[i].x + intercept;
    const err = points[i].y - pred;
    residualSS += err * err;
  }

  const rSquared = totalSS === 0 ? 0 : Math.max(0, Math.min(1, 1 - residualSS / totalSS));
  return { slope, intercept, rSquared };
}

export function computePercentileRank(values: number[], target: number): number {
  if (values.length === 0) return 0;
  let lessOrEqual = 0;
  for (let i = 0; i < values.length; i += 1) {
    if (values[i] <= target) {
      lessOrEqual += 1;
    }
  }
  return roundTo((lessOrEqual / values.length) * 100, 1);
}

/**
 * Finds the most visually misleading 4-year slice inside the dataset
 * (opposite sign from the full trend, or the sharpest short-term spike/dip)
 * so the Chart Lie Detector can demonstrate cherry-picking honestly.
 */
export function findCherryPickWindow(
  raw: Array<{ year: number; value: number }>,
  fullSlopePerDecade: number,
): DeterministicStats['cherryPickWindow'] {
  if (raw.length < 4) {
    const first = raw[0]?.year ?? 0;
    const last = raw[raw.length - 1]?.year ?? 0;
    return {
      startYear: first,
      endYear: last,
      slopePerDecade: roundTo(fullSlopePerDecade, 2),
      direction: fullSlopePerDecade > 0.05 ? 'rising' : fullSlopePerDecade < -0.05 ? 'falling' : 'flat',
      caption: 'Dataset too short to isolate a 4-year cherry-picked slice.',
    };
  }

  let bestStart = Math.max(0, raw.length - 4);
  let bestScore = -Infinity;
  let bestSlope = 0;

  for (let i = 0; i <= raw.length - 4; i += 1) {
    const slice = raw.slice(i, i + 4);
    const reg = computeLinearRegression(slice.map((d) => ({ x: d.year, y: d.value })));
    const sliceSlopeDecade = reg.slope * 10;

    // Prefer a 4-year window whose direction contradicts the full-record trend
    const oppositeSign =
      (fullSlopePerDecade >= 0 && sliceSlopeDecade < 0) ||
      (fullSlopePerDecade < 0 && sliceSlopeDecade > 0);
    const score = (oppositeSign ? 100 : 0) + Math.abs(sliceSlopeDecade - fullSlopePerDecade);

    // Slightly favor recent windows in the last 25 years for narrative relevance
    const recencyBonus = i > raw.length * 0.45 ? 12 : 0;

    if (score + recencyBonus > bestScore) {
      bestScore = score + recencyBonus;
      bestStart = i;
      bestSlope = sliceSlopeDecade;
    }
  }

  const chosen = raw.slice(bestStart, bestStart + 4);
  const startYear = chosen[0].year;
  const endYear = chosen[chosen.length - 1].year;
  const direction: 'rising' | 'falling' | 'flat' =
    bestSlope > 0.08 ? 'rising' : bestSlope < -0.08 ? 'falling' : 'flat';

  const opposite =
    (fullSlopePerDecade > 0.05 && bestSlope < -0.05) ||
    (fullSlopePerDecade < -0.05 && bestSlope > 0.05);

  const caption = opposite
    ? `Isolating ${startYear}–${endYear} flips the story to ${direction} (${bestSlope >= 0 ? '+' : ''}${roundTo(bestSlope, 2)}/decade) even though the full record trends ${fullSlopePerDecade >= 0 ? '+' : ''}${roundTo(fullSlopePerDecade, 2)}/decade.`
    : `Isolating just ${startYear}–${endYear} exaggerates short-term noise (${bestSlope >= 0 ? '+' : ''}${roundTo(bestSlope, 2)}/decade) compared with the multi-decade trend.`;

  return {
    startYear,
    endYear,
    slopePerDecade: roundTo(bestSlope, 2),
    direction,
    caption,
  };
}

export function analyzeTimeSeries(
  rawInput: Array<{ year: number; value: number }>,
  options?: { simulateModelSeam?: boolean; seamOffset?: number },
): { stats: DeterministicStats; series: YearlyPoint[] } {
  const sorted = [...rawInput]
    .filter((d) => Number.isFinite(d.year) && Number.isFinite(d.value))
    .sort((a, b) => a.year - b.year);

  if (sorted.length === 0) {
    throw new Error('Cannot compute statistics on an empty dataset.');
  }

  const values = sorted.map((d) => d.value);
  const mean = computeMean(values);

  const windowSize = Math.max(2, Math.min(10, Math.floor(sorted.length / 3)));
  const baselineSlice = sorted.slice(0, windowSize);
  const recentSlice = sorted.slice(sorted.length - windowSize);

  const baselineAvg = computeMean(baselineSlice.map((d) => d.value));
  const recentAvg = computeMean(recentSlice.map((d) => d.value));
  const totalChange = recentAvg - baselineAvg;

  const reg = computeLinearRegression(sorted.map((d) => ({ x: d.year, y: d.value })));
  const slopePerDecade = reg.slope * 10;

  let highest = sorted[0];
  let lowest = sorted[0];
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i].value > highest.value) highest = sorted[i];
    if (sorted[i].value < lowest.value) lowest = sorted[i];
  }

  const latest = sorted[sorted.length - 1];
  const percentileOfLatest = computePercentileRank(values, latest.value);
  const anomaly = latest.value - baselineAvg;

  const seamOffset = options?.seamOffset ?? 0.92;
  const series: YearlyPoint[] = sorted.map((pt) => {
    const trendVal = reg.slope * pt.year + reg.intercept;
    // Open-Meteo default best_match switches underlying reanalysis/forecast models near 2017-01-01.
    // We model that artificial step-jump explicitly for educational comparison against pinned models=era5.
    const seamSimulatedValue =
      options?.simulateModelSeam !== false && pt.year >= 2017
        ? roundTo(pt.value + seamOffset, 2)
        : options?.simulateModelSeam !== false
          ? roundTo(pt.value, 2)
          : undefined;

    return {
      year: pt.year,
      value: roundTo(pt.value, 2),
      anomaly: roundTo(pt.value - baselineAvg, 2),
      trend: roundTo(trendVal, 2),
      seamSimulatedValue,
    };
  });

  const cherryPickWindow = findCherryPickWindow(sorted, slopePerDecade);

  const stats: DeterministicStats = {
    count: sorted.length,
    mean: roundTo(mean, 2),
    baselineAvg: roundTo(baselineAvg, 2),
    recentAvg: roundTo(recentAvg, 2),
    baselinePeriod: `${baselineSlice[0].year}–${baselineSlice[baselineSlice.length - 1].year}`,
    recentPeriod: `${recentSlice[0].year}–${recentSlice[recentSlice.length - 1].year}`,
    slopePerYear: roundTo(reg.slope, 4),
    slopePerDecade: roundTo(slopePerDecade, 2),
    intercept: roundTo(reg.intercept, 2),
    totalChange: roundTo(totalChange, 2),
    anomaly: roundTo(anomaly, 2),
    highest: { year: highest.year, value: roundTo(highest.value, 2) },
    lowest: { year: lowest.year, value: roundTo(lowest.value, 2) },
    percentileOfLatest,
    rSquared: roundTo(reg.rSquared, 3),
    cherryPickWindow,
  };

  return { stats, series };
}

export function determineVerdict(
  claim: string,
  metric: ClaimMetric,
  stats: DeterministicStats,
): { verdict: Verdict; summary: string; expectedDirection: Hypothesis } {
  const lower = claim.toLowerCase();
  const asksExaggerated =
    lower.includes('double') ||
    lower.includes('10°') ||
    lower.includes('10 degree') ||
    lower.includes('disappeared') ||
    lower.includes('never') ||
    lower.includes('boiling') ||
    lower.includes('collapsed') ||
    lower.includes('catastrophic');
  const claimsCoolingOrFalling =
    lower.includes('cooler') ||
    lower.includes('colder') ||
    lower.includes('cooling') ||
    lower.includes('falling') ||
    lower.includes('drop') ||
    lower.includes('decreased');

  if (metric === 'precipitation_sum') {
    const pctChange = stats.baselineAvg > 0 ? (stats.totalChange / stats.baselineAvg) * 100 : 0;
    const expectedDirection: Hypothesis =
      pctChange > 6 ? 'rising' : pctChange < -6 ? 'falling' : 'flat';

    if (asksExaggerated && Math.abs(pctChange) < 35) {
      return {
        verdict: 'EXAGGERATED',
        summary: `Rainfall shifted by ${pctChange >= 0 ? '+' : ''}${roundTo(pctChange, 1)}% between ${stats.baselinePeriod} and ${stats.recentPeriod} — meaningful year-to-year variability, but far less extreme than the headline suggests.`,
        expectedDirection,
      };
    }

    if (Math.abs(stats.slopePerDecade) > 15 && stats.rSquared >= 0.08) {
      return {
        verdict: claimsCoolingOrFalling && stats.slopePerDecade > 0 ? 'REFUTED' : 'PARTIALLY_SUPPORTED',
        summary: `Monsoon totals show a ${stats.slopePerDecade > 0 ? 'modest upward' : 'modest downward'} drift (${stats.slopePerDecade > 0 ? '+' : ''}${stats.slopePerDecade} mm/decade) with strong year-to-year swings (R² = ${stats.rSquared}).`,
        expectedDirection,
      };
    }

    return {
      verdict: 'PARTIALLY_SUPPORTED',
      summary: `Total seasonal rainfall stayed relatively volatile across the record (slope ${stats.slopePerDecade >= 0 ? '+' : ''}${stats.slopePerDecade} mm/decade, R² = ${stats.rSquared}). Single extreme years dominate public memory more than the long-term average.`,
      expectedDirection,
    };
  }

  // Temperature metrics
  const expectedDirection: Hypothesis =
    stats.slopePerDecade >= 0.12 ? 'rising' : stats.slopePerDecade <= -0.12 ? 'falling' : 'flat';

  if (claimsCoolingOrFalling) {
    if (stats.slopePerDecade > 0.15) {
      return {
        verdict: 'REFUTED',
        summary: `ERA5 data refutes cooling: the trend actually rises at +${stats.slopePerDecade}°C per decade (${stats.totalChange >= 0 ? '+' : ''}${stats.totalChange}°C between ${stats.baselinePeriod} and ${stats.recentPeriod}).`,
        expectedDirection,
      };
    }
    return {
      verdict: stats.slopePerDecade < -0.15 ? 'VERIFIED' : 'PARTIALLY_SUPPORTED',
      summary: `The long-term slope is ${stats.slopePerDecade >= 0 ? '+' : ''}${stats.slopePerDecade}°C per decade across ${stats.count} years.`,
      expectedDirection,
    };
  }

  if (asksExaggerated && Math.abs(stats.totalChange) < 4) {
    return {
      verdict: 'EXAGGERATED',
      summary: `Warming is real (${stats.totalChange >= 0 ? '+' : ''}${stats.totalChange}°C from ${stats.baselinePeriod} to ${stats.recentPeriod}), but the magnitude is smaller than the sensational wording implies.`,
      expectedDirection,
    };
  }

  if (stats.slopePerDecade >= 0.25 && stats.totalChange >= 0.5) {
    return {
      verdict: 'VERIFIED',
      summary: `Strong warming signal confirmed in pinned ERA5 data: +${stats.slopePerDecade}°C per decade, lifting the recent average (${stats.recentPeriod}) by +${stats.totalChange}°C above ${stats.baselinePeriod}.`,
      expectedDirection,
    };
  }

  if (stats.slopePerDecade >= 0.1) {
    return {
      verdict: 'PARTIALLY_SUPPORTED',
      summary: `A gentle upward trend appears (+${stats.slopePerDecade}°C per decade, R² = ${stats.rSquared}), though natural year-to-year swings still overlap older decades.`,
      expectedDirection,
    };
  }

  if (Math.abs(stats.slopePerDecade) < 0.1) {
    return {
      verdict: 'CHERRY_PICKED',
      summary: `Across the full ${stats.count}-year ERA5 record, the slope is nearly flat (${stats.slopePerDecade >= 0 ? '+' : ''}${stats.slopePerDecade}°C per decade). Dramatic claims likely rely on a short window.`,
      expectedDirection,
    };
  }

  return {
    verdict: 'REFUTED',
    summary: `The pinned ERA5 record does not support warming for this selection (${stats.slopePerDecade}°C per decade).`,
    expectedDirection,
  };
}

export function classifyKpScale(kp: number): {
  scale: 'G0' | 'G1' | 'G2' | 'G3' | 'G4' | 'G5';
  label: string;
} {
  if (kp >= 9) return { scale: 'G5', label: 'Extreme Geomagnetic Storm' };
  if (kp >= 8) return { scale: 'G4', label: 'Severe Geomagnetic Storm' };
  if (kp >= 7) return { scale: 'G3', label: 'Strong Geomagnetic Storm' };
  if (kp >= 6) return { scale: 'G2', label: 'Moderate Geomagnetic Storm' };
  if (kp >= 5) return { scale: 'G1', label: 'Minor Geomagnetic Storm' };
  if (kp >= 4) return { scale: 'G0', label: 'Active (Below Storm Scale)' };
  return { scale: 'G0', label: 'Quiet to Unsettled' };
}

export function computeDecadeBuckets(
  records: Array<{ year: number; maxTemp: number; precip: number }>,
): Array<{ decade: string; avgMaxTemp: number; avgPrecip: number; count: number }> {
  const buckets = new Map<number, { temps: number[]; precips: number[] }>();

  for (const r of records) {
    const decadeStart = Math.floor(r.year / 10) * 10;
    const entry = buckets.get(decadeStart) ?? { temps: [], precips: [] };
    entry.temps.push(r.maxTemp);
    entry.precips.push(r.precip);
    buckets.set(decadeStart, entry);
  }

  return Array.from(buckets.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([decadeStart, data]) => ({
      decade: `${decadeStart}s`,
      avgMaxTemp: roundTo(computeMean(data.temps), 2),
      avgPrecip: roundTo(computeMean(data.precips), 2),
      count: data.temps.length,
    }));
}
