import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('SpendLens landing page', () => {
  it('renders semantic landmarks and hero content', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /right-size your ai stack before token bills compound/i,
      })
    ).toBeInTheDocument();
  });

  it('renders all core landing sections', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', {
        name: /built to turn opaque token usage into clear model decisions/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /three structured steps from prompt description to savings clarity/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: /designed with clean boundaries and verifiable numbers/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /common questions about spendlens/i })
    ).toBeInTheDocument();
  });

  it('toggles FAQ accordion items accessibly', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    const firstTrigger = screen.getByRole('button', {
      name: /how does spendlens analyze my llm workload/i,
    });
    const secondTrigger = screen.getByRole('button', {
      name: /are api keys or workload prompts exposed in the browser/i,
    });

    expect(firstTrigger).toHaveAttribute('aria-expanded', 'true');
    expect(secondTrigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(secondTrigger);

    expect(firstTrigger).toHaveAttribute('aria-expanded', 'false');
    expect(secondTrigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('toggles mobile navigation menu', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );

    const menuButton = screen.getByRole('button', { name: /open navigation menu/i });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    await user.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', { name: /mobile navigation/i })).toBeInTheDocument();
  });

  it('navigates to the analyzer page from the primary CTA', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );

    const ctaLink = screen.getByRole('link', { name: /open cost analyzer/i });
    await user.click(ctaLink);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /configure & validate your llm workload/i,
      })
    ).toBeInTheDocument();
  });
});
