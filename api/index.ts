import { createApiApp } from '../lib/apiApp';

/**
 * Vercel Serverless Function entrypoint handling all /api/* requests.
 * Wired via vercel.json rewrites so Vercel runs the real ClimaScope backend
 * (ERA5, NASA POWER, NOAA SWPC, NASA EONET, deterministic stats, and optional Gemini explanations).
 */
const app = createApiApp();

export default app;
