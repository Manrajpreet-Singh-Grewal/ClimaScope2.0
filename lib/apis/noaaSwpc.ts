import { getCached, setCached, TTL_MS } from './cache';
import { safeAllowlistedFetch } from '../security/urlAllowlist';
import type { SpaceWeatherResponse } from '../schemas';
import { classifyKpScale, roundTo } from '../stats';
import fallbackSwpc from '../../data/fallbacks/noaa-swpc-fallback.json';

const KP_URL = 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json';
const WIND_URL = 'https://services.swpc.noaa.gov/products/solar-wind/plasma-1-day.json';
const ALERTS_URL = 'https://services.swpc.noaa.gov/products/alerts.json';

function translateNoaaAlert(rawMessage: string): {
  title: string;
  severity: 'nominal' | 'watch' | 'warning' | 'extreme';
  studentSummary: string;
  impacts: string[];
  rawCode: string;
} {
  const codeMatch = rawMessage.match(/Product:\s*([A-Z0-9\s]+?)(?:\r?\n|$)/i);
  const rawCode = (codeMatch?.[1] ?? 'SWPC').trim().slice(0, 24);

  if (/G4|G5|K-index of [89]/i.test(rawMessage)) {
    return {
      title: 'Severe / Extreme Geomagnetic Storm Alert',
      severity: 'extreme',
      studentSummary:
        'A powerful burst of solar plasma is shaking Earth’s magnetic field strongly. High-latitude auroras can reach unusually far south.',
      impacts: [
        'Strong GPS accuracy drift and satellite drag increases',
        'Possible shortwave (HF) radio blackouts on polar flights',
        'Power-grid operators monitor long transmission lines closely',
      ],
      rawCode,
    };
  }

  if (/G2|G3|K-index of [67]/i.test(rawMessage)) {
    return {
      title: 'Moderate–Strong Geomagnetic Storm',
      severity: 'warning',
      studentSummary:
        'Charged solar wind particles are energizing Earth’s upper atmosphere well above normal background levels.',
      impacts: [
        'Minor navigation drift possible for precision GPS users',
        'Auroras visible across northern Europe, Canada, and occasionally Ladakh sky glow',
        'Satellite orientation control works slightly harder',
      ],
      rawCode,
    };
  }

  if (/K-index of 5|G1|WATCH|WARNING/i.test(rawMessage)) {
    return {
      title: 'Geomagnetic Storm Watch / Active Conditions',
      severity: 'watch',
      studentSummary:
        'Fast solar wind reached Earth’s magnetic shield, pushing geomagnetic activity into watch or minor G1 territory.',
      impacts: [
        'Small upper-atmosphere density bump for low-Earth satellites',
        'Subtle HF radio noise near polar latitudes',
        'Daily life and mobile networks in India stay completely safe',
      ],
      rawCode,
    };
  }

  return {
    title: 'Space Weather Bulletin',
    severity: 'nominal',
    studentSummary:
      'NOAA issued a routine solar-terrestrial monitoring update describing current solar wind or geomagnetic measurements.',
    impacts: [
      'Normal satellite communications across most latitudes',
      'Standard geomagnetic background activity',
    ],
    rawCode,
  };
}

function formatHourLabel(rawTime: string): string {
  const m = rawTime.match(/(\d{2}:\d{2})/);
  return m ? m[1] : rawTime.slice(0, 5);
}

export async function fetchSpaceWeather(): Promise<SpaceWeatherResponse> {
  const cacheKey = 'noaa-swpc:live';
  const cached = getCached<SpaceWeatherResponse>(cacheKey);
  if (cached) return cached;

  try {
    const [kpRes, windRes, alertRes] = await Promise.all([
      safeAllowlistedFetch(KP_URL, 8500),
      safeAllowlistedFetch(WIND_URL, 8500),
      safeAllowlistedFetch(ALERTS_URL, 8500),
    ]);

    if (!kpRes.ok) throw new Error(`NOAA Kp HTTP ${kpRes.status}`);

    const kpRaw = (await kpRes.json()) as Array<Array<string>>;
    const kpRows = Array.isArray(kpRaw) ? kpRaw.slice(1) : [];
    const kpSeries = kpRows
      .map((row) => ({
        time: formatHourLabel(String(row[0] ?? '')),
        kp: roundTo(Number(row[1]), 2),
      }))
      .filter((p) => Number.isFinite(p.kp))
      .slice(-16);

    if (kpSeries.length === 0) throw new Error('Empty Kp array');
    const kpCurrent = kpSeries[kpSeries.length - 1].kp;
    const { scale, label } = classifyKpScale(kpCurrent);

    let solarWindSeries: Array<{ time: string; speed: number; density: number }> = [];
    if (windRes.ok) {
      const windRaw = (await windRes.json()) as Array<Array<string | number | null>>;
      const rows = Array.isArray(windRaw) ? windRaw.slice(1) : [];
      const parsed = rows
        .map((row) => ({
          time: formatHourLabel(String(row[0] ?? '')),
          density: Number(row[1]),
          speed: Number(row[2]),
        }))
        .filter((r) => Number.isFinite(r.speed) && r.speed > 100 && Number.isFinite(r.density));

      // Downsample cleanly to ~20 points for sparkline readability
      const stride = Math.max(1, Math.floor(parsed.length / 20));
      solarWindSeries = parsed
        .filter((_, idx) => idx % stride === 0 || idx === parsed.length - 1)
        .slice(-20)
        .map((p) => ({
          time: p.time,
          speed: Math.round(p.speed),
          density: roundTo(p.density, 1),
        }));
    }

    if (solarWindSeries.length === 0) {
      solarWindSeries = fallbackSwpc.solarWindSeries;
    }

    let alerts: SpaceWeatherResponse['alerts'] = [];
    if (alertRes.ok) {
      const alertRaw = (await alertRes.json()) as Array<{
        product_id?: string;
        issue_datetime?: string;
        message?: string;
      }>;
      if (Array.isArray(alertRaw)) {
        alerts = alertRaw.slice(0, 4).map((item, idx) => {
          const translated = translateNoaaAlert(String(item.message ?? ''));
          return {
            id: `${item.product_id ?? 'alert'}-${idx}`,
            issuedAt: item.issue_datetime ?? new Date().toISOString(),
            ...translated,
          };
        });
      }
    }

    if (alerts.length === 0) {
      alerts = fallbackSwpc.alerts as SpaceWeatherResponse['alerts'];
    }

    const latestWind = solarWindSeries[solarWindSeries.length - 1];
    const result: SpaceWeatherResponse = {
      kpCurrent,
      kpScale: scale,
      kpLabel: label,
      kpSeries,
      solarWindSpeed: latestWind.speed,
      solarWindDensity: latestWind.density,
      solarWindSeries,
      alerts,
      sourceMode: 'live',
      fetchedAt: new Date().toISOString(),
      endpoints: [KP_URL, WIND_URL, ALERTS_URL],
    };

    setCached(cacheKey, result, TTL_MS.NOAA_SWPC);
    return result;
  } catch {
    const { scale, label } = classifyKpScale(fallbackSwpc.kpCurrent);
    return {
      kpCurrent: fallbackSwpc.kpCurrent,
      kpScale: scale,
      kpLabel: label,
      kpSeries: fallbackSwpc.kpSeries,
      solarWindSpeed: fallbackSwpc.solarWindSpeed,
      solarWindDensity: fallbackSwpc.solarWindDensity,
      solarWindSeries: fallbackSwpc.solarWindSeries,
      alerts: fallbackSwpc.alerts as SpaceWeatherResponse['alerts'],
      sourceMode: 'fallback',
      fetchedAt: new Date().toISOString(),
      endpoints: [KP_URL, WIND_URL, ALERTS_URL],
    };
  }
}
