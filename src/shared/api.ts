import type { Currency } from './format';
import type { Direction } from './pricing';

/** What a player may see before answering: no price, no store link. */
export type PublicRound = {
  id: string;
  name: string;
  description: string;
  category: string;
  imageUrl: string;
};

/** How everyone else did on the same product. */
export type Crowd = {
  players: number;
  /** Share of other players this guess beat, 0 to 100. Null when you're the only one. */
  beat: number | null;
  /** The middle guess of everyone who has played this product. */
  median: number | null;
};

/** Sent only after the player has answered a round. */
export type Reveal = {
  /** The currency this round was guessed in. Guess, actual and median all use it. */
  currency: Currency;
  guess: number;
  actual: number;
  points: number;
  error: number;
  direction: Direction;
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
  /** The currency this player last guessed in, if they have played before. */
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
  reveals: Reveal[];
  me: Me;
  playersToday: number;
  summary: Summary | null;
};

export type AnswerRequest = {
  index: number;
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
  top: LeaderboardEntry[];
  me: LeaderboardEntry | null;
  players: number;
};

export type ShareResponse = { ok: boolean; message: string };

export type ErrorResponse = { status: 'error'; message: string };
