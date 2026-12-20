import type { Request, Response, NextFunction } from 'express';

export function applySecurityHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-XSS-Protection', '0');

  // Note: AI Studio preview runs inside an iframe on the platform host, so we keep CSP strict
  // against unsafe-eval and unknown external origins while permitting self, Google Fonts, and data/blob canvas exports.
  const isProd = process.env.NODE_ENV === 'production';
  const connectSrc = isProd ? "connect-src 'self'" : "connect-src 'self' ws://localhost:*";

  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    connectSrc,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');

  res.setHeader('Content-Security-Policy', csp);
  next();
}
