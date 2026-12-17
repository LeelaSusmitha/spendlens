import Groq from 'groq-sdk';
import {
  aiExtractionPayloadSchema,
  type AiExtractionPayload,
  type WorkloadExtractionResult,
} from '../schemas/workloadExtraction.js';

export class MissingGroqConfigError extends Error {
  constructor() {
    super('GROQ_API_KEY is not configured on the server.');
    this.name = 'MissingGroqConfigError';
  }
}

export class InvalidAiResponseError extends Error {
  constructor(message = 'The AI extractor returned an invalid structured response.') {
    super(message);
    this.name = 'InvalidAiResponseError';
  }
}

export class UpstreamAiError extends Error {
  constructor(message = 'Unable to reach the AI extraction service right now.') {
    super(message);
    this.name = 'UpstreamAiError';
  }
}

export interface GroqCompletionClient {
  extractJson(description: string): Promise<string>;
}

const EXTRACTION_SYSTEM_PROMPT = `You extract structured LLM workload details from plain-English descriptions.
Return ONLY valid JSON matching this exact shape:
{
  "providerId": "openai" | "anthropic" | "google-gemini" | "mistral" | "deepseek" | "groq" | null,
  "modelId": string | null,
  "taskType": "customer_support" | "code_generation" | "content_generation" | "summarization" | "data_extraction" | "research_and_reasoning" | "other" | null,
  "monthlyRequests": integer > 0 | null,
  "avgInputTokens": integer >= 0 | null,
  "avgOutputTokens": integer >= 0 | null,
  "summary": string | null,
  "ambiguousFields": string[],
  "notes": string[]
}

Rules:
- Never invent or estimate missing numbers, providers, or models.
- If a value is not explicitly stated or is ambiguous (for example, daily traffic without confirming days, or a vague token estimate), set that field to null and add the field name to "ambiguousFields" and a short clarification in "notes".
- Only set "providerId" when one of the six supported providers is clearly named or unambiguously implied by a named model.
- Only set "modelId" to a concise model name or ID if a specific model was mentioned; otherwise null.
- Never include markdown fences or extra keys.`;

export function createGroqCompletionClient(
  apiKey: string,
  model = 'llama-3.3-70b-versatile'
): GroqCompletionClient {
  const groq = new Groq({ apiKey });

  return {
    async extractJson(description: string): Promise<string> {
      try {
        const completion = await groq.chat.completions.create({
          model,
          temperature: 0,
          max_tokens: 512,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: EXTRACTION_SYSTEM_PROMPT },
            { role: 'user', content: description },
          ],
        });

        const content = completion.choices[0]?.message?.content;
        if (!content || typeof content !== 'string') {
          throw new InvalidAiResponseError('Empty response from AI extractor.');
        }

        return content;
      } catch (error) {
        if (error instanceof InvalidAiResponseError) {
          throw error;
        }
        throw new UpstreamAiError();
      }
    },
  };
}

function computeMissingFields(extracted: AiExtractionPayload): string[] {
  const missing: string[] = [];

  if (!extracted.providerId) missing.push('providerId');
  if (!extracted.modelId) missing.push('modelId');
  if (!extracted.taskType) missing.push('taskType');
  if (extracted.monthlyRequests === null) missing.push('monthlyRequests');
  if (extracted.avgInputTokens === null) missing.push('avgInputTokens');
  if (extracted.avgOutputTokens === null) missing.push('avgOutputTokens');

  return missing;
}

export function parseAndValidateAiJson(rawContent: string): WorkloadExtractionResult {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawContent);
  } catch {
    throw new InvalidAiResponseError('AI response was not valid JSON.');
  }

  const validated = aiExtractionPayloadSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new InvalidAiResponseError('AI response failed schema validation.');
  }

  const data = validated.data;
  const missingFields = computeMissingFields(data);

  return {
    extracted: {
      providerId: data.providerId,
      modelId: data.modelId,
      taskType: data.taskType,
      monthlyRequests: data.monthlyRequests,
      avgInputTokens: data.avgInputTokens,
      avgOutputTokens: data.avgOutputTokens,
      summary: data.summary ?? null,
    },
    missingFields,
    ambiguousFields: data.ambiguousFields,
    notes: data.notes,
  };
}

export type WorkloadExtractor = (description: string) => Promise<WorkloadExtractionResult>;

export function createWorkloadExtractor(options: {
  groqApiKey?: string;
  client?: GroqCompletionClient;
}): WorkloadExtractor {
  return async (description: string): Promise<WorkloadExtractionResult> => {
    const client =
      options.client ??
      (options.groqApiKey ? createGroqCompletionClient(options.groqApiKey) : null);

    if (!client) {
      throw new MissingGroqConfigError();
    }

    const rawContent = await client.extractJson(description);
    return parseAndValidateAiJson(rawContent);
  };
}
