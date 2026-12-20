import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAllowlistedUrl } from '../lib/security/urlAllowlist';

test('allows all verified zero-key scientific API hosts over HTTPS', () => {
  const allowed = [
    'https://geocoding-api.open-meteo.com/v1/search?name=Ludhiana',
    'https://archive-api.open-meteo.com/v1/archive?models=era5',
    'https://power.larc.nasa.gov/api/temporal/daily/point?format=JSON',
    'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json',
    'https://eonet.gsfc.nasa.gov/api/v3/events',
  ];

  for (const url of allowed) {
    assert.ok(validateAllowlistedUrl(url) instanceof URL);
  }
});

test('blocks non-HTTPS, localhost, metadata IP, private IPs, and arbitrary domains', () => {
  const blocked = [
    'http://archive-api.open-meteo.com/v1/archive',
    'file:///etc/passwd',
    'https://localhost:3000/api/health',
    'https://127.0.0.1/secret',
    'https://169.254.169.254/latest/meta-data/',
    'https://10.0.0.5/internal',
    'https://192.168.1.1/admin',
    'https://evil.example.com/data',
    'https://user:pass@archive-api.open-meteo.com/v1/archive',
  ];

  for (const url of blocked) {
    assert.throws(() => validateAllowlistedUrl(url), /BLOCKED_URL/);
  }
});
