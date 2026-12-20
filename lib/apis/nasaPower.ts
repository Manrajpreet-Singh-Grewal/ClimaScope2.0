import { getCached, setCached, TTL_MS } from './cache';
import { safeAllowlistedFetch } from '../security/urlAllowlist';
import type { NasaPowerResponse } from '../schemas';
import type { ResolvedLocation } from './openMeteo';
import { computeMean, roundTo } from '../stats';
import fallbackPower from '../../data/fallbacks/nasa-power-fallback.json';

function toCompactDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function fromCompactDate(compact: string): string {
  if (compact.length !== 8) return compact;
  return `${compact.slice(0, 4)}-${compact.slice(4, 6)}-${compact.slice(6, 8)}`;
}

function cleanPowerValue(val: unknown): number | null {
  if (typeof val !== 'number' || !Number.isFinite(val)) return null;
  // NASA POWER uses -999 (or <= -900) for unpublished / missing values
  if (val <= -900) return null;
  return roundTo(val, 2);
}

export async function fetchNasaPowerSnapshot(location: ResolvedLocation): Promise<NasaPowerResponse> {
  const cacheKey = `nasa-power:${location.latitude}:${location.longitude}`;
  const cached = getCached<NasaPowerResponse>(cacheKey);
  if (cached) return cached;

  const end = new Date();
  const start = new Date(end.getTime() - 29 * 24 * 60 * 60 * 1000);
  const startStr = toCompactDate(start);
  const endStr = toCompactDate(end);

  const endpointUrl =
    `https://power.larc.nasa.gov/api/temporal/daily/point` +
    `?parameters=ALLSKY_SFC_SW_DWN,T2M,PRECTOTCORR` +
    `&community=AG` +
    `&longitude=${location.longitude}` +
    `&latitude=${location.latitude}` +
    `&start=${startStr}` +
    `&end=${endStr}` +
    `&format=JSON`;

  try {
    const res = await safeAllowlistedFetch(endpointUrl, 9000);
    if (!res.ok) throw new Error(`NASA POWER HTTP ${res.status}`);
    const json = (await res.json()) as {
      properties?: {
        parameter?: {
          ALLSKY_SFC_SW_DWN?: Record<string, number>;
          T2M?: Record<string, number>;
          PRECTOTCORR?: Record<string, number>;
        };
      };
    };

    const param = json.properties?.parameter;
    const radMap = param?.ALLSKY_SFC_SW_DWN;
    if (!radMap) throw new Error('Missing NASA POWER parameter map');

    const dates = Object.keys(radMap).sort();
    const rawSeries = dates.map((d) => ({
      date: fromCompactDate(d),
      irradiance: cleanPowerValue(radMap[d]),
      temp: cleanPowerValue(param?.T2M?.[d]),
      precip: cleanPowerValue(param?.PRECTOTCORR?.[d]),
    }));

    // Strip unpublished trailing null/-999 days transparently
    let trailingNullDaysStripped = 0;
    const trimmed = [...rawSeries];
    while (
      trimmed.length > 0 &&
      trimmed[trimmed.length - 1].irradiance === null &&
      trimmed[trimmed.length - 1].temp === null
    ) {
      trimmed.pop();
      trailingNullDaysStripped += 1;
    }

    const validIrr = trimmed.map((d) => d.irradiance).filter((v): v is number => v !== null);
    const validTemp = trimmed.map((d) => d.temp).filter((v): v is number => v !== null);
    const validPrecip = trimmed.map((d) => d.precip).filter((v): v is number => v !== null);

    if (validIrr.length === 0) throw new Error('No valid NASA POWER points returned');

    const result: NasaPowerResponse = {
      city: location,
      trailingNullDaysStripped,
      validDayCount: trimmed.length,
      avgIrradiance: roundTo(computeMean(validIrr), 2),
      avgTemp: roundTo(computeMean(validTemp), 2),
      totalPrecip: roundTo(validPrecip.reduce((s, n) => s + n, 0), 2),
      latestValidDate: trimmed[trimmed.length - 1]?.date ?? '',
      series: trimmed,
      sourceMode: 'live',
      fetchedAt: new Date().toISOString(),
      endpointUrl,
    };

    setCached(cacheKey, result, TTL_MS.NASA_POWER);
    return result;
  } catch {
    const rawSeries = fallbackPower.rawDays.map((d) => ({
      date: d.date,
      irradiance: cleanPowerValue(d.ALLSKY_SFC_SW_DWN),
      temp: cleanPowerValue(d.T2M),
      precip: cleanPowerValue(d.PRECTOTCORR),
    }));

    let trailingNullDaysStripped = 0;
    const trimmed = [...rawSeries];
    while (
      trimmed.length > 0 &&
      trimmed[trimmed.length - 1].irradiance === null &&
      trimmed[trimmed.length - 1].temp === null
    ) {
      trimmed.pop();
      trailingNullDaysStripped += 1;
    }

    const validIrr = trimmed.map((d) => d.irradiance).filter((v): v is number => v !== null);
    const validTemp = trimmed.map((d) => d.temp).filter((v): v is number => v !== null);
    const validPrecip = trimmed.map((d) => d.precip).filter((v): v is number => v !== null);

    return {
      city: location,
      trailingNullDaysStripped,
      validDayCount: trimmed.length,
      avgIrradiance: roundTo(computeMean(validIrr), 2),
      avgTemp: roundTo(computeMean(validTemp), 2),
      totalPrecip: roundTo(validPrecip.reduce((s, n) => s + n, 0), 2),
      latestValidDate: trimmed[trimmed.length - 1]?.date ?? '',
      series: trimmed,
      sourceMode: 'fallback',
      fetchedAt: new Date().toISOString(),
      endpointUrl,
    };
  }
}
