/**
 * Strict SSRF hostname allowlist for ClimaScope external zero-key scientific APIs.
 * Never fetches arbitrary or LLM-generated URLs.
 */
export const ALLOWED_API_HOSTS = new Set<string>([
  'geocoding-api.open-meteo.com',
  'archive-api.open-meteo.com',
  'power.larc.nasa.gov',
  'services.swpc.noaa.gov',
  'eonet.gsfc.nasa.gov',
]);

const PRIVATE_HOST_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^192\.168\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^0\./,
  /^\[?::1\]?$/,
  /^\[?fc/i,
  /^\[?fd/i,
  /^\[?fe80:/i,
];

export function validateAllowlistedUrl(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('BLOCKED_URL: Invalid URL syntax.');
  }

  if (parsed.protocol !== 'https:') {
    throw new Error(`BLOCKED_URL: Only HTTPS is permitted (got ${parsed.protocol}).`);
  }

  if (parsed.username || parsed.password) {
    throw new Error('BLOCKED_URL: Credentials in URLs are prohibited.');
  }

  const hostname = parsed.hostname.toLowerCase();

  for (const pattern of PRIVATE_HOST_PATTERNS) {
    if (pattern.test(hostname)) {
      throw new Error(`BLOCKED_URL: Private/loopback host rejected (${hostname}).`);
    }
  }

  if (!ALLOWED_API_HOSTS.has(hostname)) {
    throw new Error(`BLOCKED_URL: Host is not on the scientific API allowlist (${hostname}).`);
  }

  return parsed;
}

export async function safeAllowlistedFetch(
  rawUrl: string,
  timeoutMs = 9000,
): Promise<Response> {
  const safeUrl = validateAllowlistedUrl(rawUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(safeUrl.toString(), {
      method: 'GET',
      signal: controller.signal,
      redirect: 'error',
      headers: {
        Accept: 'application/json',
        'User-Agent': 'ClimaScope-Edu/1.0 (Open Science Student Explorer)',
      },
    });
    return response;
  } finally {
    clearTimeout(timer);
  }
}
