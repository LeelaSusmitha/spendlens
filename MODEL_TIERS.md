# Model Tiers & Deterministic Cost Rules

## 1. Tier Classification Policy

Models in `shared/src/pricingCatalog.ts` are grouped into three capability tiers strictly by vendor role, pricing position, and intended workload class — **without fabricated benchmark scores**:

- **Flagship**: Highest-capability frontier reasoning, multi-step autonomous coding, and deep synthesis models (`gpt-6.3-astra`, `claude-fable-5-2`, `claude-opus-5-5`, `gemini-4-carbon`, `mistral-large-4-0`, `deepseek-v4-pro`).
- **Mid-tier**: Balanced general-purpose models for production software engineering, complex support, and multi-modal workflows (`gpt-6.2-sol`, `gpt-6.1-terra`, `claude-sonnet-5-5`, `gemini-4-neon`, `gemini-4-hydrogen`, `mistral-small-4-0-26-03`, Groq `openai/gpt-oss-120b`; plus contact-sales `llama-3.3-70b-versatile` excluded from recommendations).
- **Small**: High-throughput, low-latency, cost-efficient models for extraction, routing, summarization, classification, and high-volume chat (`gpt-6-luna`, `claude-haiku-5-5`, `gemini-3.8-flash`, `gemini-3.5-flash-lite`, `ministral-3-8b-25-12`, `ministral-3-3b-25-12`, `deepseek-flash`, Groq `openai/gpt-oss-20b`; plus contact-sales `llama-3.1-8b-instant` excluded from recommendations).

## 2. Task-Type Eligibility Mapping

Recommendations never suggest downgrading frontier reasoning workloads to small models automatically:

| Task Type                                                                             | Eligible Candidate Tiers        |
| ------------------------------------------------------------------------------------- | ------------------------------- |
| `research_and_reasoning`, `code_generation`                                           | `flagship`, `mid-tier`          |
| `customer_support`, `content_generation`, `summarization`, `data_extraction`, `other` | `flagship`, `mid-tier`, `small` |

## 3. Deterministic Cost Formula

All calculations in `shared/src/costEngine.ts` use `BigInt` picodollar arithmetic (`1 USD = 10^12 picodollars`) with no IEEE-754 floating-point drift during accumulation:

- `monthlyInputTokens = monthlyRequests * avgInputTokens`
- `monthlyOutputTokens = monthlyRequests * avgOutputTokens`
- `resolvedRates = resolveEffectiveRates(model, avgInputTokens)`
- `monthlyInputCost = monthlyInputTokens * resolvedRates.inputPricePerMillion / 1,000,000`
- `monthlyOutputCost = monthlyOutputTokens * resolvedRates.outputPricePerMillion / 1,000,000`
- `monthlyTotalCost = monthlyInputCost + monthlyOutputCost`
- `annualProjectedCost = monthlyTotalCost * 12`

### Conditional Rate Resolution

To prevent presenting conditional base rates as universally valid:

1. **OpenAI (`>272,000` input tokens)**: Short-context rates apply only up to `272,000` input tokens. Above `272,000` input tokens, `resolveEffectiveRates` applies each model's verified Long-context rate (`$16/$60` for `gpt-6.3-astra`, `$4/$15` for `gpt-6.2-sol`, `$2/$7.50` for `gpt-6.1-terra`, `$0.20/$0.75` for `gpt-6-luna`) to the entire request and records the tier label + warning.
2. **Anthropic `claude-haiku-5-5` (`>100,000` input tokens)**: Base rate (`$0.10/$0.50`) applies only up to `100,000` input tokens; prompts above `100,000` input tokens automatically bill `$0.50` input / `$2.50` output (`$0.05` cache read).
3. **Max Input & Output Limits**: Models also validate `avgInputTokens <= maxInputTokens` (`922,000` on OpenAI models), `avgInputTokens + avgOutputTokens <= contextWindowTokens`, and `avgOutputTokens <= maxOutputTokens` when published.
4. **Non-Universal Condition Warnings**: DeepSeek Peak (`01:00–04:00` & `06:00–10:00 UTC Mon–Fri`) vs Off-Peak hours, Gemini `gemini-3.8-flash` introductory rate expiring `2026-12-31`, Gemini 4 long-decode mode above `65,536` tokens, Mistral unlisted `maxOutputTokens` / `+10%` regional endpoints, and Groq prefix-only caching are surfaced verbatim in `pricingConditions`.

## 4. Recommendation Guardrails

1. Exclude `retired`, `unavailable`, and `contact_sales` models and any entry with `null` input/output pricing.
2. Exclude models whose `contextWindowTokens`, `maxInputTokens`, or `maxOutputTokens` cannot fit the workload.
3. Exclude tiers outside the selected `taskType`'s eligible tiers.
4. Compute candidate cost using `resolveEffectiveRates` at the user's actual `avgInputTokens` (so a cheap short-context tier does not appear falsely cheap on long prompts).
5. Exclude candidates whose effective monthly total cost is `>=` the baseline model's monthly cost.
6. Label all recommendations strictly as **cost-based candidates**, never as guaranteed quality-equivalent replacements.

## 5. Known Pricing Limitations

- **Zero-cache baseline assumption**: Comparisons assume 100% cache-miss standard text tokens (`avgInputTokens`, `avgOutputTokens`); prompt-cache hits, batch APIs, flex/background queues, fast/priority modes, and regional residency surcharges can materially shift actual bills.
- **No multi-modal billing model**: Audio (`gemini-3.1-flash-lite-preview`), image/video token conversions, search/fetch tool calls, and fine-tuning charges are excluded from the text-token formula.
- **DeepSeek time-of-day variance**: Calculations use verified Peak cache-miss rates (`01:00–04:00` and `06:00–10:00 UTC` weekdays); 24/7 blended workloads with off-peak traffic will spend up to 50% less on DeepSeek than Peak estimates show.
- **Mistral unstated output caps**: Official Mistral model cards publish `contextWindowTokens` (`1,000,000` / `262,144`) without a separate `maxOutputTokens` value (`null`), so `avgOutputTokens` is bounded only by total context window.
- **Time-sensitive scheduled changes**: `gemini-3.8-flash` rises from `$0.75/$3.75` to `$1.50/$7.50` on `2027-01-01` (currently surfaced as a scheduled-update warning rather than auto-switched before `2027-01-01`).
