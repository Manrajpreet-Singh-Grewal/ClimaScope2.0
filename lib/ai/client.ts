import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import type { Language, ReadingLevel, Verdict } from '../schemas';
import { buildDeterministicExplanation } from '../presets';
import { buildExplainerSystemPrompt, buildExplainerUserInput } from './prompts';

const ExplanationSchema = z.object({
  headline: z.string().min(4).max(120),
  body: z.string().min(20).max(900),
  keyTakeaways: z.array(z.string().min(4).max(200)).min(2).max(4),
  caveat: z.string().min(8).max(260),
});

export type ExplanationPayload = z.infer<typeof ExplanationSchema> & {
  mode: 'ai' | 'deterministic';
};

let cachedClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

export async function generateGroundedExplanation(params: {
  claim: string;
  verdict: Verdict;
  readingLevel: ReadingLevel;
  language: Language;
  stats: {
    city: string;
    metricLabel: string;
    unit: string;
    periodLabel: string;
    baselineAvg: number;
    recentAvg: number;
    slopePerDecade: number;
    totalChange: number;
    anomaly: number;
    highestYear: number;
    highestValue: number;
    lowestYear: number;
    lowestValue: number;
    sampleCount: number;
    dataSource: string;
    isFallback: boolean;
  };
}): Promise<ExplanationPayload> {
  const deterministic = buildDeterministicExplanation(params);
  const client = getGeminiClient();

  if (!client) {
    return deterministic;
  }

  // Enforce a strict 15-second timeout so UI always responds reliably
  const timeoutPromise = new Promise<null>((resolve) => {
    setTimeout(() => resolve(null), 15000);
  });

  try {
    const aiCall = client.interactions.create({
      model: 'gemini-helium',
      system_instruction: buildExplainerSystemPrompt(params.readingLevel, params.language),
      input: buildExplainerUserInput({
        claim: params.claim,
        verdict: params.verdict,
        stats: params.stats,
      }),
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            headline: { type: 'string' },
            body: { type: 'string' },
            keyTakeaways: {
              type: 'array',
              items: { type: 'string' },
            },
            caveat: { type: 'string' },
          },
          required: ['headline', 'body', 'keyTakeaways', 'caveat'],
        },
      },
    });

    const interaction = await Promise.race([aiCall, timeoutPromise]);
    if (!interaction || !interaction.output_text) {
      return deterministic;
    }

    const parsedJson = JSON.parse(interaction.output_text.trim());
    const validated = ExplanationSchema.safeParse(parsedJson);
    if (!validated.success) {
      return deterministic;
    }

    return {
      ...validated.data,
      mode: 'ai',
    };
  } catch {
    return deterministic;
  }
}
