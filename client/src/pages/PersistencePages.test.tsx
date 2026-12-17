import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { analyzeWorkload, type WorkloadCostInput } from '../data/modelCatalog';
import type { SavedAnalysisRecord } from '../services/workloadApi';
import { ResultsPage, type ResultsNavigationState } from './ResultsPage';
import { SavedAnalysesPage } from './SavedAnalysesPage';
import { SavedAnalysisDetailPage } from './SavedAnalysisDetailPage';
import { SharedAnalysisPage } from './SharedAnalysisPage';

afterEach(() => {
  vi.restoreAllMocks();
  sessionStorage.clear();
});

const SAMPLE_WORKLOAD: WorkloadCostInput = {
  providerId: 'openai',
  modelId: 'gpt-6.2-sol',
  taskType: 'customer_support',
  monthlyRequests: 100_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 500,
};

const SAMPLE_ANALYSIS = analyzeWorkload(SAMPLE_WORKLOAD);

const SAMPLE_NAV_STATE: ResultsNavigationState = {
  workload: SAMPLE_WORKLOAD,
  analysis: SAMPLE_ANALYSIS,
  formValues: {
    providerId: 'openai',
    modelId: 'gpt-6.2-sol',
    taskType: 'customer_support',
    monthlyRequests: '100000',
    avgInputTokens: '1000',
    avgOutputTokens: '500',
    description: '',
  },
};

function makeSavedRecord(overrides: Partial<SavedAnalysisRecord> = {}): SavedAnalysisRecord {
  return {
    id: '550e8400-e29b-41d4-a716-446655440000',
    createdAt: '2026-12-15T14:30:00.000Z',
    updatedAt: '2026-12-15T14:30:00.000Z',
    title: 'OpenAI GPT-6.2 Sol Analysis',
    workload: SAMPLE_WORKLOAD,
    results: SAMPLE_ANALYSIS,
    shareToken: null,
    isPublic: false,
    ...overrides,
  };
}

describe('Frontend persistence, sharing, and lead capture', () => {
  it('saves an analysis privately without generating a share link, and displays share link when public', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ analysis: makeSavedRecord({ isPublic: false, shareToken: null }) }),
          {
            status: 201,
            headers: { 'Content-Type': 'application/json' },
          }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            analysis: makeSavedRecord({
              isPublic: true,
              shareToken: '990e8400-e29b-41d4-a716-446655440123',
            }),
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } }
        )
      );

    render(
      <MemoryRouter initialEntries={[{ pathname: '/analyzer/results', state: SAMPLE_NAV_STATE }]}>
        <Routes>
          <Route path="/analyzer/results" element={<ResultsPage />} />
        </Routes>
      </MemoryRouter>
    );

    // Save privately (default unchecked)
    await user.click(screen.getByRole('button', { name: /^save analysis$/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/saved privately\. public sharing is disabled for this analysis/i)
      ).toBeInTheDocument();
    });
    expect(screen.queryByLabelText(/public share link/i)).not.toBeInTheDocument();
    expect(JSON.parse(String(fetchSpy.mock.calls[0]?.[1]?.body))).toMatchObject({
      isPublic: false,
      workload: SAMPLE_WORKLOAD,
    });

    // Save publicly
    await user.click(
      screen.getByRole('checkbox', { name: /make this analysis publicly shareable/i })
    );
    await user.click(screen.getByRole('button', { name: /^save analysis$/i }));

    const shareUrlInput = await screen.findByLabelText(/public share link/i);
    expect(shareUrlInput).toHaveValue(
      `${window.location.origin}/shared/990e8400-e29b-41d4-a716-446655440123`
    );
    expect(screen.getByRole('link', { name: /open public shared view/i })).toHaveAttribute(
      'href',
      '/shared/990e8400-e29b-41d4-a716-446655440123'
    );
  });

  it('shows error banner when saving an analysis fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({ error: 'DATABASE_ERROR', message: 'Unable to save analysis.' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      )
    );

    render(
      <MemoryRouter initialEntries={[{ pathname: '/analyzer/results', state: SAMPLE_NAV_STATE }]}>
        <Routes>
          <Route path="/analyzer/results" element={<ResultsPage />} />
        </Routes>
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /^save analysis$/i }));

    expect(await screen.findByText(/failed to save analysis/i)).toBeInTheDocument();
    expect(screen.getByText(/unable to save analysis\./i)).toBeInTheDocument();
  });

  it('lists saved analyses, handles empty/error states, and opens individual saved analysis via GET /api/analyses/:id', async () => {
    const user = userEvent.setup();
    const record = makeSavedRecord({
      id: '550e8400-e29b-41d4-a716-446655440099',
      title: 'Support Bot Cost Audit',
      isPublic: true,
      shareToken: 'share_token_999',
    });

    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ analyses: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ analyses: [record] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ analysis: record }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

    render(
      <MemoryRouter initialEntries={['/saved']}>
        <Routes>
          <Route path="/saved" element={<SavedAnalysesPage />} />
          <Route path="/saved/:id" element={<SavedAnalysisDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { name: /no saved analyses yet/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /refresh/i }));
    expect(
      await screen.findByRole('heading', { name: /support bot cost audit/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /open analysis/i }));

    expect(
      await screen.findByRole('heading', { level: 1, name: /support bot cost audit/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText('$700.00').length).toBeGreaterThanOrEqual(1);
  });

  it('renders public shared analysis and handles unavailable/private share links', async () => {
    const publicRecord = makeSavedRecord({
      title: 'Shared Support Report',
      isPublic: true,
      shareToken: 'public_token_1234',
    });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ analysis: publicRecord }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    const { unmount } = render(
      <MemoryRouter initialEntries={['/shared/public_token_1234']}>
        <Routes>
          <Route path="/shared/:shareToken" element={<SharedAnalysisPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText(/public shared analysis/i)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: /shared support report/i })
    ).toBeInTheDocument();

    unmount();

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          error: 'NOT_FOUND',
          message: 'Shared analysis not found or is not public.',
        }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      )
    );

    render(
      <MemoryRouter initialEntries={['/shared/private_or_missing_token']}>
        <Routes>
          <Route path="/shared/:shareToken" element={<SharedAnalysisPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('heading', { name: /shared analysis unavailable/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/this share link does not exist or the analysis is marked private/i)
    ).toBeInTheDocument();
  });

  it('validates and submits lead capture form to POST /api/leads', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          lead: {
            id: '770e8400-e29b-41d4-a716-446655440000',
            createdAt: '2026-12-15T14:40:00.000Z',
            name: 'Priya Nair',
            email: 'priya@acme.ai',
            company: 'Acme AI',
            role: 'CTO',
            monthlyAiSpend: '$8,000',
            message: 'Interested in evaluation guidance.',
          },
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } }
      )
    );

    render(
      <MemoryRouter initialEntries={[{ pathname: '/analyzer/results', state: SAMPLE_NAV_STATE }]}>
        <Routes>
          <Route path="/analyzer/results" element={<ResultsPage />} />
        </Routes>
      </MemoryRouter>
    );

    // Invalid submit shows client validation messages without calling fetch
    await user.click(screen.getByRole('button', { name: /submit request/i }));
    expect(screen.getByText('Name must be at least 2 characters.')).toBeInTheDocument();
    expect(screen.getByText('Please enter a valid email address.')).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();

    // Valid submit
    await user.type(screen.getByLabelText(/full name/i), 'Priya Nair');
    await user.type(screen.getByLabelText(/work email/i), 'priya@acme.ai');
    await user.type(screen.getByLabelText(/company/i), 'Acme AI');
    await user.type(screen.getByLabelText(/role/i), 'CTO');
    await user.type(screen.getByLabelText(/monthly ai spend/i), '$8,000');
    await user.type(screen.getByLabelText(/project notes/i), 'Interested in evaluation guidance.');

    await user.click(screen.getByRole('button', { name: /submit request/i }));

    expect(await screen.findByText(/request submitted/i)).toBeInTheDocument();
    expect(screen.getByText('priya@acme.ai')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
