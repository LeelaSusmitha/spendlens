import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AnalyzerPage } from './AnalyzerPage';
import { ResultsPage } from './ResultsPage';

afterEach(() => {
  vi.restoreAllMocks();
  sessionStorage.clear();
});

function renderAnalyzerWithResults() {
  return render(
    <MemoryRouter initialEntries={['/analyzer']}>
      <Routes>
        <Route path="/analyzer" element={<AnalyzerPage />} />
        <Route path="/analyzer/results" element={<ResultsPage />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('AnalyzerPage & Results flow', () => {
  it('allows selecting among all six providers and updates summary', async () => {
    const user = userEvent.setup();
    renderAnalyzerWithResults();

    const providerGroup = screen.getByRole('radiogroup', { name: /^provider/i });
    const providers = ['OpenAI', 'Anthropic', 'Google Gemini', 'Mistral', 'DeepSeek', 'Groq'];

    for (const providerName of providers) {
      expect(
        within(providerGroup).getByRole('radio', { name: new RegExp(providerName, 'i') })
      ).toBeInTheDocument();
    }

    const anthropicRadio = within(providerGroup).getByRole('radio', { name: /anthropic/i });
    await user.click(anthropicRadio);

    expect(anthropicRadio).toHaveAttribute('aria-checked', 'true');
    const summaryAside = screen.getByRole('complementary', { name: /workload summary/i });
    expect(within(summaryAside).getByText('Anthropic')).toBeInTheDocument();
  });

  it('displays provider-specific models with verified pricing and resets model on provider switch', async () => {
    const user = userEvent.setup();
    renderAnalyzerWithResults();

    expect(
      screen.getByText(/select a provider above to view its configured models/i)
    ).toBeInTheDocument();

    const providerGroup = screen.getByRole('radiogroup', { name: /^provider/i });
    await user.click(within(providerGroup).getByRole('radio', { name: /openai/i }));

    const modelGroup = screen.getByRole('radiogroup', { name: /^model/i });
    const lunaRadio = within(modelGroup).getByRole('radio', { name: /gpt-6 luna/i });
    await user.click(lunaRadio);
    expect(lunaRadio).toHaveAttribute('aria-checked', 'true');

    const summaryAside = screen.getByRole('complementary', { name: /workload summary/i });
    expect(within(summaryAside).getByText('GPT-6 Luna')).toBeInTheDocument();

    await user.click(within(providerGroup).getByRole('radio', { name: /^groq/i }));
    const groqModelGroup = screen.getByRole('radiogroup', { name: /^model/i });
    expect(
      within(groqModelGroup).getByRole('radio', { name: /openai gpt-oss 120b/i })
    ).toBeInTheDocument();
    expect(within(summaryAside).queryByText('GPT-6 Luna')).not.toBeInTheDocument();
    expect(within(summaryAside).getAllByText('Not selected')).toHaveLength(2);
  });

  it('shows required field validation errors when submitted empty', async () => {
    const user = userEvent.setup();
    renderAnalyzerWithResults();

    await user.click(screen.getByRole('button', { name: /analyze my workload/i }));

    expect(screen.getByText('Please select a provider.')).toBeInTheDocument();
    expect(screen.getByText('Please select a model.')).toBeInTheDocument();
    expect(screen.getByText('Please select a task type.')).toBeInTheDocument();
    expect(screen.getByText('Monthly request volume is required.')).toBeInTheDocument();
    expect(screen.getByText('Average input tokens is required.')).toBeInTheDocument();
    expect(screen.getByText('Average output tokens is required.')).toBeInTheDocument();
  });

  it('validates numeric constraints for requests and token counts', async () => {
    const user = userEvent.setup();
    renderAnalyzerWithResults();

    const providerGroup = screen.getByRole('radiogroup', { name: /^provider/i });
    await user.click(within(providerGroup).getByRole('radio', { name: /openai/i }));
    const modelGroup = screen.getByRole('radiogroup', { name: /^model/i });
    await user.click(within(modelGroup).getByRole('radio', { name: /gpt-6 luna/i }));
    await user.selectOptions(screen.getByLabelText(/task type/i), 'customer_support');

    await user.type(screen.getByLabelText(/monthly request volume/i), '0');
    await user.type(screen.getByLabelText(/avg input tokens/i), '-5');
    await user.type(screen.getByLabelText(/avg output tokens/i), '12.5');

    await user.click(screen.getByRole('button', { name: /analyze my workload/i }));

    expect(
      screen.getByText('Monthly request volume must be a positive integer (at least 1).')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Average input tokens must be a non-negative integer (0 or greater).')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Average output tokens must be a whole number without decimals or symbols.')
    ).toBeInTheDocument();
  });

  it('navigates to results dashboard on submit, renders deterministic cost breakdown and candidates, and allows editing', async () => {
    const user = userEvent.setup();
    renderAnalyzerWithResults();

    const providerGroup = screen.getByRole('radiogroup', { name: /^provider/i });
    await user.click(within(providerGroup).getByRole('radio', { name: /openai/i }));
    const modelGroup = screen.getByRole('radiogroup', { name: /^model/i });
    await user.click(within(modelGroup).getByRole('radio', { name: /gpt-6\.2 sol/i }));
    await user.selectOptions(screen.getByLabelText(/task type/i), 'customer_support');
    await user.type(screen.getByLabelText(/monthly request volume/i), '100000');
    await user.type(screen.getByLabelText(/avg input tokens/i), '1000');
    await user.type(screen.getByLabelText(/avg output tokens/i), '500');

    const summaryAside = screen.getByRole('complementary', { name: /workload summary/i });
    expect(within(summaryAside).getByText('OpenAI')).toBeInTheDocument();
    expect(within(summaryAside).getByText('GPT-6.2 Sol')).toBeInTheDocument();
    expect(within(summaryAside).getByText('100,000')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /analyze my workload/i }));

    expect(
      screen.getByRole('heading', { level: 1, name: /openai gpt-6\.2 sol/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText('$700.00').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('$8,400.00').length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByRole('heading', { name: /input \/ output cost breakdown/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /recommended lower-cost candidates/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /pricing source & verification/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /edit workload/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: /configure & validate your llm workload/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/monthly request volume/i)).toHaveValue('100000');
  });

  it('shows unavailable pricing message when a Contact Sales Groq model is analyzed', async () => {
    const user = userEvent.setup();
    renderAnalyzerWithResults();

    const providerGroup = screen.getByRole('radiogroup', { name: /^provider/i });
    await user.click(within(providerGroup).getByRole('radio', { name: /^groq/i }));
    const modelGroup = screen.getByRole('radiogroup', { name: /^model/i });
    await user.click(within(modelGroup).getByRole('radio', { name: /llama 3\.3 70b versatile/i }));
    await user.selectOptions(screen.getByLabelText(/task type/i), 'customer_support');
    await user.type(screen.getByLabelText(/monthly request volume/i), '10000');
    await user.type(screen.getByLabelText(/avg input tokens/i), '500');
    await user.type(screen.getByLabelText(/avg output tokens/i), '200');

    await user.click(screen.getByRole('button', { name: /analyze my workload/i }));

    expect(
      screen.getByRole('heading', {
        name: /standard token pricing unavailable for selected model/i,
      })
    ).toBeInTheDocument();
  });

  it('shows configuration error when backend GROQ_API_KEY is missing', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          error: 'AI_EXTRACTION_UNAVAILABLE',
          message:
            'GROQ_API_KEY is not configured on the server. Add GROQ_API_KEY to server/.env to enable AI workload extraction, or complete the form manually.',
        }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      )
    );

    renderAnalyzerWithResults();

    await user.click(screen.getByRole('button', { name: /load example/i }));
    await user.click(screen.getByRole('button', { name: /extract workload details/i }));

    expect(screen.getByText('Backend AI extraction is not configured')).toBeInTheDocument();
    expect(screen.getByText(/GROQ_API_KEY is not configured on the server/i)).toBeInTheDocument();
  });

  it('populates workload form from AI intake response and lists missing fields', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          extracted: {
            providerId: null,
            modelId: null,
            taskType: 'customer_support',
            monthlyRequests: 100000,
            avgInputTokens: 1500,
            avgOutputTokens: 500,
            summary: 'Customer support chatbot workload',
          },
          missingFields: ['providerId', 'modelId'],
          ambiguousFields: [],
          notes: ['Provider and model were not specified in the prompt.'],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    renderAnalyzerWithResults();

    await user.click(screen.getByRole('button', { name: /load example/i }));
    await user.click(screen.getByRole('button', { name: /extract workload details/i }));

    expect(
      screen.getByText(/extracted details applied to the configuration form below/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/^Provider, Model$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/monthly request volume/i)).toHaveValue('100000');
    expect(screen.getByLabelText(/avg input tokens/i)).toHaveValue('1500');
    expect(screen.getByLabelText(/avg output tokens/i)).toHaveValue('500');
    expect(screen.getByLabelText(/task type/i)).toHaveValue('customer_support');
  });
});
