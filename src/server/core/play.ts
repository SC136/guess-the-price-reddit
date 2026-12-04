import { context, reddit, redis } from '@devvit/web/server';
import type {
  Crowd,
  LeaderboardEntry,
  LeaderboardResponse,
  LeaderboardScope,
  Me,
  Mode,
  Reveal,
  Summary,
} from '../../shared/api';
import {
  formatPoints,
  fromRupees,
  USD_RATE,
  type Currency,
} from '../../shared/format';
import { productIndex } from '../../shared/api';
import { generateOptions } from '../../shared/options';
import {
  MAX_POINTS,
  PICK_CHOICES,
  PICK_POINTS,
  rankFor,
  ROUNDS_PER_DAY,
  scoreGuess,
  squareFor,
} from '../../shared/pricing';
import { seededRandom } from '../../shared/random';
import { previousDay, todayKey, type Day } from './daily';

/** `guess` is in `currency`. Answers saved before dollar mode have no currency and are rupees. */
type StoredAnswer = {
  guess: number;
  points: number;
  error: number;
  correct: boolean;
  currency: Currency;
};
type Profile = {
  streak: number;
  bestStreak: number;
  games: number;
  lastDate: string;
  currency?: Currency;
};

const playKey = (date: string, mode: Mode, user: string) =>
  `play:${date}:${mode}:${user}`;
// The crowd only exists for the exact-guess mode.
const guessesKey = (date: string, index: number) => `g:${date}:${index}`;
const pointsKey = (date: string, index: number) => `p:${date}:${index}`;
const boardKey = (date: string, mode: Mode) => `lb:${date}:${mode}`;
const allTimeKey = (mode: Mode) => `lb:all:${mode}`;
const profileKey = (user: string) => `user:${user}`;
const sharedKey = (date: string, mode: Mode, user: string) =>
  `shared:${date}:${mode}:${user}`;

const EMPTY_PROFILE: Profile = {
  streak: 0,
  bestStreak: 0,
  games: 0,
  lastDate: '',
};

/** The most points a player can earn in one day's game in a mode. */
export const maxFor = (mode: Mode, rounds: number): number =>
  rounds * (mode === 'pick' ? PICK_POINTS : MAX_POINTS);

const rateFor = (day: Day): number => day.usdRate ?? USD_RATE;

/**
 * The four choices for a round, in a currency. They're rebuilt from the date every time, so
 * the server can check an answer without storing the options anywhere.
 */
export const optionsFor = (
  day: Day,
  index: number,
  currency: Currency
): number[] => {
  const product = day.rounds[index];
  if (!product) return [];
  const actual = fromRupees(product.price, currency, rateFor(day));
  return generateOptions(
    actual,
    PICK_CHOICES,
    seededRandom(`${day.date}:${index}:${currency}`)
  );
};

const loadAnswers = async (
  date: string,
  mode: Mode,
  user: string
): Promise<StoredAnswer[]> => {
  const raw = await redis.get(playKey(date, mode, user));
  return raw ? JSON.parse(raw) : [];
};

const loadProfile = async (user: string): Promise<Profile> => {
  const raw = await redis.get(profileKey(user));
  return raw ? { ...EMPTY_PROFILE, ...JSON.parse(raw) } : EMPTY_PROFILE;
};

export const loadMe = async (username: string | undefined): Promise<Me> => {
  if (!username) {
    return {
      username: null,
      streak: 0,
      bestStreak: 0,
      games: 0,
      currency: null,
    };
  }
  const profile = await loadProfile(username);
  // A streak only still counts if the last game was today or yesterday.
  const today = todayKey();
  const alive =
    profile.lastDate === today || profile.lastDate === previousDay(today);
  return {
    username,
    streak: alive ? profile.streak : 0,
    bestStreak: profile.bestStreak,
    games: profile.games,
    currency: profile.currency ?? null,
  };
};

const crowdFor = async (
  date: string,
  index: number,
  user: string
): Promise<Crowd> => {
  const [players, position] = await Promise.all([
    redis.zCard(pointsKey(date, index)),
    redis.zRank(pointsKey(date, index), user),
  ]);
  const middle = await redis.zRange(
    guessesKey(date, index),
    Math.floor((players - 1) / 2),
    Math.floor((players - 1) / 2),
    { by: 'rank' }
  );
  return {
    players,
    beat:
      players > 1 && position !== undefined
        ? Math.round((position / (players - 1)) * 100)
        : null,
    median: players > 1 ? (middle[0]?.score ?? null) : null,
  };
};

const toReveal = (
  day: Day,
  mode: Mode,
  index: number,
  answer: StoredAnswer,
  crowd: Crowd | null
): Reveal | null => {
  const product = day.rounds[productIndex(mode, index)];
  if (!product) return null;
  const { currency } = answer;
  const rate = rateFor(day);
  const actual = fromRupees(product.price, currency, rate);
  return {
    currency,
    guess: answer.guess,
    actual,
    points: answer.points,
    error: answer.error,
    direction: scoreGuess(answer.guess, actual).direction,
    correct: answer.correct,
    sourceUrl: product.sourceUrl,
    // Crowd guesses are kept in rupees so both currencies share one crowd.
    crowd: crowd && {
      ...crowd,
      median:
        crowd.median === null ? null : fromRupees(crowd.median, currency, rate),
    },
  };
};

/** Everything a player has answered in one mode, in round order. */
const loadRevealsFor = async (
  day: Day,
  mode: Mode,
  user: string
): Promise<Reveal[]> => {
  const answers = await loadAnswers(day.date, mode, user);
  const reveals = await Promise.all(
    answers.map(async (answer, index) =>
      toReveal(
        day,
        mode,
        index,
        answer,
        mode === 'exact' ? await crowdFor(day.date, index, user) : null
      )
    )
  );
  return reveals.filter((reveal) => reveal !== null);
};

export const loadAllReveals = async (
  day: Day,
  user: string
): Promise<Record<Mode, Reveal[]>> => ({
  pick: await loadRevealsFor(day, 'pick', user),
  exact: await loadRevealsFor(day, 'exact', user),
});

export const loadSummary = async (
  day: Day,
  mode: Mode,
  user: string
): Promise<Summary | null> => {
  const key = boardKey(day.date, mode);
  const [total, position, players, shared] = await Promise.all([
    redis.zScore(key, user),
    redis.zRank(key, user),
    redis.zCard(key),
    redis.get(sharedKey(day.date, mode, user)),
  ]);
  if (total === undefined || position === undefined) return null;
  return {
    total,
    max: maxFor(mode, ROUNDS_PER_DAY),
    rank: players - position,
    players,
    beat: players > 1 ? Math.round((position / (players - 1)) * 100) : null,
    shared: Boolean(shared),
  };
};

export const loadAllSummaries = async (
  day: Day,
  user: string
): Promise<Record<Mode, Summary | null>> => ({
  pick: await loadSummary(day, 'pick', user),
  exact: await loadSummary(day, 'exact', user),
});

/** Saves the player's currency choice so the next visit opens in it. */
const rememberCurrency = async (
  user: string,
  currency: Currency
): Promise<void> => {
  const profile = await loadProfile(user);
  if (profile.currency === currency) return;
  await redis.set(profileKey(user), JSON.stringify({ ...profile, currency }));
};

export const playersPerMode = async (
  date: string
): Promise<Record<Mode, number>> => ({
  pick: await redis.zCard(boardKey(date, 'pick')),
  exact: await redis.zCard(boardKey(date, 'exact')),
});

/** Records a finished mode: its leaderboards, the streak and, for exact guessing, flair. */
const finishGame = async (
  day: Day,
  user: string,
  mode: Mode,
  answers: StoredAnswer[]
): Promise<void> => {
  const total = answers.reduce((sum, answer) => sum + answer.points, 0);
  await redis.zAdd(boardKey(day.date, mode), { member: user, score: total });
  await redis.zIncrBy(allTimeKey(mode), user, total);

  const profile = await loadProfile(user);
  const next: Profile = {
    ...profile,
    games: profile.games + 1,
    currency: answers.at(-1)?.currency ?? profile.currency,
  };
  // Either mode counts toward the streak, once per day, and only for the current day's post.
  if (day.date === todayKey() && profile.lastDate !== day.date) {
    next.streak =
      profile.lastDate === previousDay(day.date) ? profile.streak + 1 : 1;
    next.bestStreak = Math.max(profile.bestStreak, next.streak);
    next.lastDate = day.date;
  }
  await redis.set(profileKey(user), JSON.stringify(next));

  if (mode !== 'exact') return;
  try {
    const title = rankFor(total / maxFor(mode, ROUNDS_PER_DAY));
    await reddit.setUserFlair({
      subredditName: context.subredditName,
      username: user,
      text: next.streak > 1 ? `${title} · 🔥${next.streak}` : title,
    });
  } catch (error) {
    // Flair is a nice extra; a subreddit with flair turned off must not break the game.
    console.warn(`Could not set flair for ${user}: ${error}`);
  }
};

type Evaluation =
  | { kind: 'ok'; answer: StoredAnswer }
  | { kind: 'not-an-option' }
  | { kind: 'no-round' };

/** Scores a guess without saving it. Pick the price must be one of the round's four choices. */
const evaluate = (
  day: Day,
  mode: Mode,
  index: number,
  guess: number,
  currency: Currency
): Evaluation => {
  const product = day.rounds[productIndex(mode, index)];
  if (!product) return { kind: 'no-round' };
  const actual = fromRupees(product.price, currency, rateFor(day));
  const { points, error } = scoreGuess(guess, actual);

  if (mode === 'pick') {
    if (!optionsFor(day, index, currency).includes(guess)) {
      return { kind: 'not-an-option' };
    }
    const correct = guess === actual;
    return {
      kind: 'ok',
      answer: {
        guess,
        points: correct ? PICK_POINTS : 0,
        error,
        correct,
        currency,
      },
    };
  }
  return {
    kind: 'ok',
    answer: { guess, points, error, correct: error <= 0.1, currency },
  };
};

export type AnswerOutcome =
  | { kind: 'ok'; reveal: Reveal; finished: boolean }
  | { kind: 'out-of-turn' }
  | { kind: 'not-an-option' }
  | { kind: 'no-round' };

/** Scores one answer for a signed-in player and stores it. Each round can be answered once. */
export const recordAnswer = async (
  day: Day,
  user: string,
  mode: Mode,
  index: number,
  guess: number,
  currency: Currency
): Promise<AnswerOutcome> => {
  const answers = await loadAnswers(day.date, mode, user);
  if (index !== answers.length) return { kind: 'out-of-turn' };

  const evaluation = evaluate(day, mode, index, guess, currency);
  if (evaluation.kind !== 'ok') return evaluation;
  const { answer } = evaluation;

  const updated = [...answers, answer];
  await redis.set(playKey(day.date, mode, user), JSON.stringify(updated));
  if (mode === 'exact') {
    // The crowd compares rupee amounts, so a dollar guess is converted first.
    const rupees = currency === 'USD' ? guess * rateFor(day) : guess;
    await Promise.all([
      redis.zAdd(guessesKey(day.date, index), { member: user, score: rupees }),
      redis.zAdd(pointsKey(day.date, index), {
        member: user,
        score: answer.points,
      }),
    ]);
  }

  const finished = updated.length === ROUNDS_PER_DAY;
  if (finished) await finishGame(day, user, mode, updated);
  else await rememberCurrency(user, currency);

  const crowd = mode === 'exact' ? await crowdFor(day.date, index, user) : null;
  const reveal = toReveal(day, mode, index, answer, crowd);
  return reveal ? { kind: 'ok', reveal, finished } : { kind: 'no-round' };
};

/** Scores an answer for a logged-out visitor. Nothing is saved, so nothing can be ranked. */
export const scoreOnly = (
  day: Day,
  mode: Mode,
  index: number,
  guess: number,
  currency: Currency
): AnswerOutcome => {
  const evaluation = evaluate(day, mode, index, guess, currency);
  if (evaluation.kind !== 'ok') return evaluation;
  const reveal = toReveal(day, mode, index, evaluation.answer, null);
  return reveal
    ? { kind: 'ok', reveal, finished: false }
    : { kind: 'no-round' };
};

export const loadLeaderboard = async (
  scope: LeaderboardScope,
  mode: Mode,
  date: string,
  user: string | undefined
): Promise<LeaderboardResponse> => {
  const key = scope === 'day' ? boardKey(date, mode) : allTimeKey(mode);
  const [rows, players] = await Promise.all([
    redis.zRange(key, 0, 9, { by: 'rank', reverse: true }),
    redis.zCard(key),
  ]);
  const top: LeaderboardEntry[] = rows.map((row, index) => ({
    rank: index + 1,
    username: row.member,
    score: row.score,
  }));

  let me: LeaderboardEntry | null = null;
  if (user) {
    const [score, position] = await Promise.all([
      redis.zScore(key, user),
      redis.zRank(key, user),
    ]);
    if (score !== undefined && position !== undefined) {
      me = { rank: players - position, username: user, score };
    }
  }
  return { scope, mode, top, me, players };
};

/** Posts the player's results as their own comment on the day's post, once per day. */
export const shareResult = async (
  day: Day,
  mode: Mode,
  user: string,
  postId: `t3_${string}`
): Promise<{ ok: boolean; message: string }> => {
  const rounds = ROUNDS_PER_DAY;
  const answers = await loadAnswers(day.date, mode, user);
  if (answers.length < rounds) {
    return { ok: false, message: 'Finish a game first.' };
  }
  if (await redis.get(sharedKey(day.date, mode, user))) {
    return { ok: true, message: 'Your score is already in the comments.' };
  }

  const lines = [`**Guess the Price #${day.number}**`];
  if (mode === 'pick') {
    const total = answers.reduce((sum, answer) => sum + answer.points, 0);
    const squares = answers.map((answer) => (answer.correct ? '🟩' : '🟥'));
    lines.push(
      `Pick the price: ${formatPoints(total)} / ${formatPoints(maxFor('pick', rounds))} ${squares.join('')}`
    );
  } else {
    const total = answers.reduce((sum, answer) => sum + answer.points, 0);
    const max = maxFor('exact', rounds);
    const squares = answers.map((answer) => squareFor(answer.error));
    lines.push(
      `Exact guess: ${formatPoints(total)} / ${formatPoints(max)} ${squares.join('')}`
    );
    const me = await loadMe(user);
    lines.push(
      me.streak > 1
        ? `${rankFor(total / max)} · 🔥 ${me.streak}-day streak`
        : rankFor(total / max)
    );
  }

  await reddit.submitComment({
    id: postId,
    text: lines.join('\n\n'),
    runAs: 'USER',
  });
  await redis.set(sharedKey(day.date, mode, user), '1');
  return { ok: true, message: 'Posted to the comments.' };
};
