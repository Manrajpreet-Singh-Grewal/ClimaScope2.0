import { createApiApp } from './apiApp';

/**
 * Vercel Serverless Function entrypoint source.
 * Bundled by esbuild into api/index.js (self-contained ESM with all
 * fallback JSON datasets inlined) so Vercel never hits extensionless
 * relative import errors or JSON import-attribute crashes.
 */
const app = createApiApp();

export default app;
