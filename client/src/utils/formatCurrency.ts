import type { ModelTier } from '../data/modelCatalog';

export function formatUsd(amount: number): string {
  if (!Number.isFinite(amount) || amount === 0) {
    return '$0.00';
  }

  if (Math.abs(amount) < 1) {
    return `$${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    })}`;
  }

  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatRatePerMillion(rate: number | null): string {
  if (rate === null) {
    return 'Unavailable';
  }
  if (rate < 0.1) {
    return `$${rate.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 3,
    })}`;
  }
  return `$${rate.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatContextWindow(tokens: number | null): string {
  if (tokens === null) {
    return 'Context unverified';
  }
  if (tokens >= 1_000_000) {
    const millions = tokens / 1_000_000;
    return `${Number(millions.toFixed(2))}M ctx`;
  }
  return `${Math.round(tokens / 1000).toLocaleString('en-US')}K ctx`;
}

export function formatTierLabel(tier: ModelTier): string {
  switch (tier) {
    case 'flagship':
      return 'Flagship';
    case 'mid-tier':
      return 'Mid-tier';
    case 'small':
      return 'Small';
  }
}
