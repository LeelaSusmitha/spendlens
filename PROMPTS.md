# Prompts

## Workload Intake Extraction (`POST /api/workloads/extract`)

Implemented in [workloadExtractor.ts](file:///C:/Users/dilee/OneDrive/Desktop/spendlens/server/src/services/workloadExtractor.ts) using the backend Groq SDK (`llama-3.3-70b-versatile`, `temperature: 0`, `response_format: { type: 'json_object' }`).

### Rules Enforced

- Extract only explicitly stated or unambiguously implied fields (`providerId`, `modelId`, `taskType`, `monthlyRequests`, `avgInputTokens`, `avgOutputTokens`, `summary`).
- Never invent or estimate missing numbers, providers, or models; return `null` and report field names in `ambiguousFields` / `missingFields`.
- All AI JSON output is strictly parsed and validated with Zod (`aiExtractionPayloadSchema`) before being returned to the client.
