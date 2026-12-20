# ClimaScope — Contemporaneous AI & Engineering Log

This log documents key engineering decisions, real-world scientific data traps caught during development, security safeguards, and verification checks.

## Engineering Log Entries

### 1. Open-Meteo `best_match` 2017 Model-Seam Trap Caught & Pinned
- **Issue**: Open-Meteo's Historical Weather API defaults to `models=best_match`, which switches underlying reanalysis/forecast models on `2017-01-01`. Over multi-decade Indian city records, that seam introduces an artificial ~0.8–1.0°C step jump.
- **Fix**: Strictly pinned `&models=era5` in every archive request inside `lib/apis/openMeteo.ts`.
- **Educational Feature**: Turned this exact real-world trap into the third sabotage toggle inside `ChartLieDetector.tsx` (**"Unpin Model Seam (2017 Jump)"**) so students can see firsthand why dataset homogeneity matters.

### 2. NASA POWER Trailing `-999` Days & `AG` Community Unit Catch
- **Issue 1**: NASA LaRC POWER daily point responses return `-999` placeholders for the most recent 2–5 unpublished days. Including those values directly corrupts 30-day averages and collapses sparklines.
- **Issue 2 (Caught in Live Browser Test)**: NASA POWER's `community=AG` returns `ALLSKY_SFC_SW_DWN` in **MJ/m²/day** (~10.26 in winter Ludhiana), not `kWh/m²/day` (divide by 3.6 → ~2.85 kWh/m²/day).
- **Fix**: `lib/apis/nasaPower.ts` cleans values `<= -900` to `null` and strips unpublished trailing days (`trailingNullDaysStripped`). `LiveMissionControl.tsx` labels `MJ/m²/day` accurately alongside the converted `kWh/m²/day` equivalent.

### 3. Zero-Key Live Space Weather Architecture
- **Issue**: Commercial space-weather APIs require user keys, breaking instant zero-login access for classrooms.
- **Fix**: Wired keyless CORS-enabled NOAA SWPC feeds (`noaa-planetary-k-index.json`, `solar-wind/plasma-1-day.json`, `alerts.json`) and NASA EONET v3 open events (`events?status=open`), paired with TTL caching and bundled fallback JSON snapshots under `data/fallbacks/`.

### 4. Zero-Hallucination Deterministic Math Boundary
- **Decision**: No LLM computes means, OLS slopes, anomalies, or percentiles. All calculations run purely in TypeScript (`lib/stats.ts`) and are unit-tested with `node:test`.
- **Prompt Hardening**: Optional server-side Gemini explanations (`lib/ai/client.ts`) wrap untrusted student claims in `<untrusted_student_claim>` tags and verified JSON inside `<verified_stats_json>`, falling back gracefully to deterministic EN/HI/PA explanations when no API key is set.

### 5. Security & Input Validation Controls
- Strict HTTPS SSRF allowlist (`lib/security/urlAllowlist.ts`) permitting only the 5 verified scientific hostnames and blocking `localhost`, private IPs, and metadata addresses (`169.254.169.254`).
- Per-IP sliding-window rate limiting on `/api/claim`, `/api/timemachine`, and `/api/explain` (HTTP 429 + `Retry-After`).
- Automatic future-date clamping (`clampDateRange`) accounting for ERA5's ~5-day publication lag.
- CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `Permissions-Policy` headers applied across Express responses.

## Verification Checklist
- [x] `npm test` — unit tests for stats math, SSRF allowlist, schema validation & future-date clamping
- [x] `npm run lint` (`tsc --noEmit`) — strict TypeScript check
- [x] `npm run build` — production Vite + esbuild server bundle
- [x] Browser check via Playwright CLI across `/`, `/studio` (Hypothesis Gate, Lie Detector toggles, Reading Level + EN/HI/PA, Time Machine fake city, Earth × Space Live)
