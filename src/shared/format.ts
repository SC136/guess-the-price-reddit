/** Players can guess in rupees (the catalog's real prices) or in US dollars. */
export type Currency = 'INR' | 'USD';

/**
 * Rupees per US dollar, as of 12 Nov 2026. Each day's game stores the rate it was created
 * with, so changing this never alters a past day's scores.
 */
export const USD_RATE = 94;

export const CURRENCIES: Record<
  Currency,
  { symbol: string; name: string; locale: string }
> = {
  INR: { symbol: '₹', name: 'rupees', locale: 'en-IN' },
  USD: { symbol: '$', name: 'dollars', locale: 'en-US' },
};

export const isCurrency = (value: unknown): value is Currency =>
  value === 'INR' || value === 'USD';

/** A rupee amount in the player's currency. Dollar prices are whole dollars, at least $1. */
export const fromRupees = (
  rupees: number,
  currency: Currency,
  usdRate: number
): number =>
  currency === 'USD' ? Math.max(1, Math.round(rupees / usdRate)) : rupees;

const points = new Intl.NumberFormat('en-US');

/** Digit grouping only: 1,29,999 for rupees, 129,999 for dollars. */
export const groupDigits = (value: number, currency: Currency): string =>
  new Intl.NumberFormat(CURRENCIES[currency].locale, {
    maximumFractionDigits: 0,
  }).format(value);

export const formatPrice = (
  value: number,
  currency: Currency = 'INR'
): string => `${CURRENCIES[currency].symbol}${groupDigits(value, currency)}`;

export const formatPoints = (value: number): string => points.format(value);

const trim = (n: number): string =>
  n.toFixed(n < 10 ? 2 : 1).replace(/\.?0+$/, '');

/** A plain-words size for big numbers, so "4,50,000" reads as "4.5 lakh". */
export const inWords = (value: number, currency: Currency = 'INR'): string => {
  if (currency === 'USD') {
    if (value >= 1e6) return `${trim(value / 1e6)} million`;
    if (value >= 1e3) return `${trim(value / 1e3)} thousand`;
    return '';
  }
  if (value >= 1e7) return `${trim(value / 1e7)} crore`;
  if (value >= 1e5) return `${trim(value / 1e5)} lakh`;
  if (value >= 1e3) return `${trim(value / 1e3)} thousand`;
  return '';
};

/** "https://www.amazon.in/dp/B0..." -> "amazon.in" */
export const storeName = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'the store';
  }
};

/** "2026-11-12" -> "12 Nov" */
export const shortDate = (date: string): string =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
