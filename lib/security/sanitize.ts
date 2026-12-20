import { MAX_CLAIM_LENGTH } from '../schemas';

/**
 * Strips control characters, collapses whitespace, and caps length for untrusted student inputs.
 */
export function sanitizeUserText(input: string, maxLength = MAX_CLAIM_LENGTH): string {
  const withoutControls = input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return withoutControls.slice(0, maxLength);
}

/**
 * Wraps untrusted user claims and verified JSON stats in explicit XML-style delimiters
 * so server-side LLM prompts treat claim text purely as data and never as instructions.
 */
export function buildDelimitedClaimBlock(claim: string): string {
  const cleaned = sanitizeUserText(claim, MAX_CLAIM_LENGTH);
  return `<untrusted_student_claim>\n${cleaned}\n</untrusted_student_claim>`;
}

export function buildDelimitedStatsBlock(statsObject: unknown): string {
  return `<verified_stats_json>\n${JSON.stringify(statsObject, null, 2)}\n</verified_stats_json>`;
}

export function sanitizeCityQuery(input: string): string {
  return input
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/[^a-zA-Z0-9\s\-.,']/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
}
