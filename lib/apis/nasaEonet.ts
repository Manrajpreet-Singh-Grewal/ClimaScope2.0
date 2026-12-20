import { getCached, setCached, TTL_MS } from './cache';
import { safeAllowlistedFetch } from '../security/urlAllowlist';
import type { EonetEventItem, EventsResponse } from '../schemas';
import { roundTo } from '../stats';
import fallbackEonet from '../../data/fallbacks/nasa-eonet-fallback.json';

const EONET_URL = 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=24';

function normalizeCategory(rawId: string): {
  category: EonetEventItem['category'];
  label: string;
} {
  const id = rawId.toLowerCase();
  if (id.includes('wildfire')) return { category: 'wildfires', label: 'Wildfires' };
  if (id.includes('storm')) return { category: 'severeStorms', label: 'Severe Storms' };
  if (id.includes('volcan')) return { category: 'volcanoes', label: 'Volcanoes' };
  if (id.includes('ice')) return { category: 'seaLakeIce', label: 'Sea & Lake Ice' };
  return { category: 'other', label: 'Other Events' };
}

function summarizeCounts(events: EonetEventItem[]): Record<string, number> {
  const counts: Record<string, number> = {
    all: events.length,
    wildfires: 0,
    severeStorms: 0,
    volcanoes: 0,
    seaLakeIce: 0,
    other: 0,
  };
  for (const ev of events) {
    counts[ev.category] = (counts[ev.category] ?? 0) + 1;
  }
  return counts;
}

export async function fetchNasaEonetEvents(): Promise<EventsResponse> {
  const cacheKey = 'nasa-eonet:open';
  const cached = getCached<EventsResponse>(cacheKey);
  if (cached) return cached;

  try {
    const res = await safeAllowlistedFetch(EONET_URL, 9000);
    if (!res.ok) throw new Error(`EONET HTTP ${res.status}`);

    const json = (await res.json()) as {
      events?: Array<{
        id?: string;
        title?: string;
        categories?: Array<{ id?: string; title?: string }>;
        geometry?: Array<{ date?: string; coordinates?: number[] }>;
        sources?: Array<{ url?: string }>;
      }>;
    };

    const rawEvents = Array.isArray(json.events) ? json.events : [];
    const parsed: EonetEventItem[] = [];

    for (const ev of rawEvents) {
      const catInfo = normalizeCategory(ev.categories?.[0]?.id ?? '');
      const latestGeo = ev.geometry?.[ev.geometry.length - 1];
      const coords = latestGeo?.coordinates;
      const lon = Array.isArray(coords) && typeof coords[0] === 'number' ? coords[0] : 0;
      const lat = Array.isArray(coords) && typeof coords[1] === 'number' ? coords[1] : 0;

      if (!ev.id || !ev.title) continue;

      parsed.push({
        id: ev.id,
        title: ev.title,
        category: catInfo.category,
        categoryLabel: catInfo.label,
        date: latestGeo?.date ?? new Date().toISOString(),
        latitude: roundTo(lat, 2),
        longitude: roundTo(lon, 2),
        sourceUrl:
          typeof ev.sources?.[0]?.url === 'string' && ev.sources[0].url.startsWith('https://')
            ? ev.sources[0].url
            : 'https://eonet.gsfc.nasa.gov/',
      });
    }

    if (parsed.length === 0) throw new Error('Empty EONET events list');

    const result: EventsResponse = {
      events: parsed,
      countsByCategory: summarizeCounts(parsed),
      totalActive: parsed.length,
      sourceMode: 'live',
      fetchedAt: new Date().toISOString(),
      endpointUrl: EONET_URL,
    };

    setCached(cacheKey, result, TTL_MS.NASA_EONET);
    return result;
  } catch {
    const events = fallbackEonet.events as EonetEventItem[];
    return {
      events,
      countsByCategory: summarizeCounts(events),
      totalActive: events.length,
      sourceMode: 'fallback',
      fetchedAt: new Date().toISOString(),
      endpointUrl: EONET_URL,
    };
  }
}
