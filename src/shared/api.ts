import type { Currency } from './format';
import { ROUNDS_PER_DAY, type Direction } from './pricing';

/** The two ways to play a day's products. */
export type Mode = 'pick' | 'exact';
export const MODES: readonly Mode[] = ['pick', 'exact'];
export const isMode = (value: unknown): value is Mode =>
  value === 'pick' || value === 'exact';

/**
 * Where a mode's round sits in the day's product list. Pick the price uses the first
 * ROUNDS_PER_DAY products and exact guess the rest, so the two modes never share a product.
 */
export const productIndex = (mode: Mode, index: number): number =>
  mode === 'pick' ? index : index + ROUNDS_PER_DAY;

/** What a player may see before answering: no price, no store link. */
export type PublicRound = {
  id: string;
  name: string;
  description: string;
  category: string;
  imageUrl: string;
  /** The four choices for "Pick the price", ready for each currency. */
  options: Record<Currency, number[]>;
};

/** How everyone else did on the same product (exact guess only). */
export type Crowd = {
  players: number;
  /** Share of other players this guess beat, 0 to 100. Null when you're the only one. */
  beat: number | null;
  /** The middle guess of everyone who has played this product. */
  median: number | null;
};

/** Sent only after the player has answered a round. */
export type Reveal = {
  /** The currency this round was played in. Guess, actual and median all use it. */
  currency: Currency;
  guess: number;
  actual: number;
  points: number;
  error: number;
  direction: Direction;
  /** Pick the price: whether the player picked the real price. */
  correct: boolean;
  sourceUrl: string;
  crowd: Crowd | null;
};

export type DayInfo = {
  /** UTC date, YYYY-MM-DD. */
  date: string;
  number: number;
  /** False when this post is from an earlier day (still playable, no streak). */
  isToday: boolean;
};

export type Me = {
  username: string | null;
  streak: number;
  bestStreak: number;
  games: number;
  /** The currency this player last played in, if they have played before. */
  currency: Currency | null;
};

export type Summary = {
  total: number;
  max: number;
  /** 1 is first place. */
  rank: number;
  players: number;
  beat: number | null;
  shared: boolean;
};

export type InitResponse = {
  day: DayInfo;
  rounds: PublicRound[];
  /** Each mode's answers so far, in round order. */
  reveals: Record<Mode, Reveal[]>;
  me: Me;
  /** Players on each mode's leaderboard today. */
  players: Record<Mode, number>;
  summaries: Record<Mode, Summary | null>;
};

export type AnswerRequest = {
  mode: Mode;
  index: number;
  /** Exact guess: the typed price. Pick the price: the chosen option. Both in `currency`. */
  guess: number;
  currency: Currency;
};

export type AnswerResponse = {
  reveal: Reveal;
  me: Me;
  summary: Summary | null;
};

export type LeaderboardScope = 'day' | 'all';

export type LeaderboardEntry = {
  rank: number;
  username: string;
  score: number;
};

export type LeaderboardResponse = {
  scope: LeaderboardScope;
  mode: Mode;
  top: LeaderboardEntry[];
  me: LeaderboardEntry | null;
  players: number;
};

export type ShareResponse = { ok: boolean; message: string };

export type ErrorResponse = { status: 'error'; message: string };
