// Pure scoring logic shared by the server (which decides scores) and the client (which
// only uses it to word and colour results).

/** Rounds in each mode. */
export const ROUNDS_PER_DAY = 5;
/** Each mode gets its own products, so playing one never reveals the other's answers. */
export const PRODUCTS_PER_DAY = ROUNDS_PER_DAY * 2;
export const MAX_POINTS = 1000;
/** "Pick the price": a flat reward for the right choice. */
export const PICK_POINTS = 100;
export const PICK_CHOICES = 4;
export const MAX_GUESS = 999_999_999;

export type Direction = 'high' | 'low' | 'exact';
export type Tone = 'good' | 'ok' | 'bad';

/**
 * Closer guesses are rewarded steeply: within 10% is ~810 points, 25% off ~560,
 * 50% off 250, 100% or more off scores nothing.
 */
export const scoreGuess = (
  guess: number,
  actual: number
): { points: number; error: number; direction: Direction } => {
  const error = Math.abs(guess - actual) / actual;
  const points = Math.round(MAX_POINTS * Math.max(0, 1 - error) ** 2);
  const direction = guess > actual ? 'high' : guess < actual ? 'low' : 'exact';
  return { points, error, direction };
};

export const guessVerdict = (error: number): { title: string; tone: Tone } => {
  if (error <= 0.02) return { title: 'Spot on!', tone: 'good' };
  if (error <= 0.1) return { title: 'So close!', tone: 'good' };
  if (error <= 0.25) return { title: 'Nice guess', tone: 'ok' };
  if (error <= 0.5) return { title: 'Not quite', tone: 'ok' };
  return { title: 'Way off', tone: 'bad' };
};

/** One square per round, for the shareable result line. */
export const squareFor = (error: number): string =>
  error <= 0.1 ? '🟩' : error <= 0.5 ? '🟨' : '🟥';

const RANKS = [
  { title: 'Retail wizard', min: 0.75 },
  { title: 'Savvy shopper', min: 0.55 },
  { title: 'Bargain hunter', min: 0.35 },
  { title: 'Window shopper', min: 0.15 },
  { title: 'Price check needed', min: 0 },
];

/** Rank title for a share of the maximum score (0 to 1). */
export const rankFor = (fraction: number): string =>
  RANKS.find((rank) => fraction >= rank.min)?.title ?? 'Price check needed';

/** Whole rupees only, 1 to MAX_GUESS. Returns null for anything else. */
export const validGuess = (value: unknown): number | null =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  value >= 1 &&
  value <= MAX_GUESS
    ? value
    : null;
