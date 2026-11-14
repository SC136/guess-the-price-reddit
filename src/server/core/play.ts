import { context, reddit, redis } from '@devvit/web/server';
import type {
  Crowd,
  LeaderboardEntry,
  LeaderboardResponse,
  LeaderboardScope,
  Me,
  Reveal,
  Summary,
} from '../../shared/api';
import {
  formatPoints,
  fromRupees,
  USD_RATE,
  type Currency,
} from '../../shared/format';
import {
  MAX_POINTS,
  rankFor,
  scoreGuess,
  squareFor,
} from '../../shared/pricing';
import { previousDay, todayKey, type Day } from './daily';

/** `guess` is in `currency`. Answers saved before dollar mode have no currency and are rupees. */
type StoredAnswer = {
  guess: number;
  points: number;
  error: number;
  currency?: Currency;
};
type Profile = {
  streak: number;
  bestStreak: number;
  games: number;
  lastDate: string;
  currency?: Currency;
};

const playKey = (date: string, user: string) => `play:${date}:${user}`;
const guessesKey = (date: string, index: number) => `g:${date}:${index}`;
const pointsKey = (date: string, index: number) => `p:${date}:${index}`;
const boardKey = (date: string) => `lb:${date}`;
const ALL_TIME = 'lb:all';
const profileKey = (user: string) => `user:${user}`;
const sharedKey = (date: string, user: string) => `shared:${date}:${user}`;

const EMPTY_PROFILE: Profile = {
  streak: 0,
  bestStreak: 0,
  games: 0,
  lastDate: '',
};

export const loadAnswers = async (
  date: string,
  user: string
): Promise<StoredAnswer[]> => {
  const raw = await redis.get(playKey(date, user));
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

const rateFor = (day: Day): number => day.usdRate ?? USD_RATE;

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
  index: number,
  answer: StoredAnswer,
  crowd: Crowd | null
): Reveal | null => {
  const product = day.rounds[index];
  if (!product) return null;
  const currency = answer.currency ?? 'INR';
  const rate = rateFor(day);
  const actual = fromRupees(product.price, currency, rate);
  return {
    currency,
    guess: answer.guess,
    actual,
    points: answer.points,
    error: answer.error,
    direction: scoreGuess(answer.guess, actual).direction,
    sourceUrl: product.sourceUrl,
    // Crowd guesses are kept in rupees so both currencies share one crowd.
    crowd: crowd && {
      ...crowd,
      median:
        crowd.median === null ? null : fromRupees(crowd.median, currency, rate),
    },
  };
};

export const loadReveals = async (
  day: Day,
  user: string
): Promise<Reveal[]> => {
  const answers = await loadAnswers(day.date, user);
  const reveals = await Promise.all(
    answers.map(async (answer, index) =>
      toReveal(day, index, answer, await crowdFor(day.date, index, user))
    )
  );
  return reveals.filter((reveal) => reveal !== null);
};

export const loadSummary = async (
  day: Day,
  user: string
): Promise<Summary | null> => {
  const key = boardKey(day.date);
  const [total, position, players, shared] = await Promise.all([
    redis.zScore(key, user),
    redis.zRank(key, user),
    redis.zCard(key),
    redis.get(sharedKey(day.date, user)),
  ]);
  if (total === undefined || position === undefined) return null;
  return {
    total,
    max: day.rounds.length * MAX_POINTS,
    rank: players - position,
    players,
    beat: players > 1 ? Math.round((position / (players - 1)) * 100) : null,
    shared: Boolean(shared),
  };
};

/** Saves the player's currency choice so the next visit opens in it. */
const rememberCurrency = async (
  user: string,
  currency: Currency
): Promise<void> => {
  const profile = await loadProfile(user);
  if (profile.currency === currency) return;
  await redis.set(profileKey(user), JSON.stringify({ ...profile, currency }));
};

export const playersOn = (date: string): Promise<number> =>
  redis.zCard(boardKey(date));

/** Records the finished game: leaderboards, streak and the player's flair. */
const finishGame = async (
  day: Day,
  user: string,
  answers: StoredAnswer[]
): Promise<void> => {
  const total = answers.reduce((sum, answer) => sum + answer.points, 0);
  await redis.zAdd(boardKey(day.date), { member: user, score: total });
  await redis.zIncrBy(ALL_TIME, user, total);

  const profile = await loadProfile(user);
  const next: Profile = {
    ...profile,
    games: profile.games + 1,
    currency: answers.at(-1)?.currency ?? profile.currency,
  };
  // Only the current day's post moves the streak; catching up on old posts is just for fun.
  if (day.date === todayKey() && profile.lastDate !== day.date) {
    next.streak =
      profile.lastDate === previousDay(day.date) ? profile.streak + 1 : 1;
    next.bestStreak = Math.max(profile.bestStreak, next.streak);
    next.lastDate = day.date;
  }
  await redis.set(profileKey(user), JSON.stringify(next));

  try {
    const title = rankFor(total / (day.rounds.length * MAX_POINTS));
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

export type AnswerOutcome =
  | { kind: 'ok'; reveal: Reveal; finished: boolean }
  | { kind: 'out-of-turn' }
  | { kind: 'no-round' };

/** Scores one guess for a signed-in player and stores it. Each round can be answered once. */
export const recordAnswer = async (
  day: Day,
  user: string,
  index: number,
  guess: number,
  currency: Currency
): Promise<AnswerOutcome> => {
  const product = day.rounds[index];
  if (!product) return { kind: 'no-round' };
  const answers = await loadAnswers(day.date, user);
  if (index !== answers.length) return { kind: 'out-of-turn' };

  const rate = rateFor(day);
  const { points, error } = scoreGuess(
    guess,
    fromRupees(product.price, currency, rate)
  );
  const answer: StoredAnswer = { guess, points, error, currency };
  const rupees = currency === 'USD' ? guess * rate : guess;
  const updated = [...answers, answer];
  await redis.set(playKey(day.date, user), JSON.stringify(updated));
  await Promise.all([
    redis.zAdd(guessesKey(day.date, index), { member: user, score: rupees }),
    redis.zAdd(pointsKey(day.date, index), { member: user, score: points }),
  ]);

  const finished = updated.length === day.rounds.length;
  if (finished) await finishGame(day, user, updated);
  else await rememberCurrency(user, currency);

  const reveal = toReveal(
    day,
    index,
    answer,
    await crowdFor(day.date, index, user)
  );
  return reveal ? { kind: 'ok', reveal, finished } : { kind: 'no-round' };
};

/** Scores a guess for a logged-out visitor. Nothing is saved, so nothing can be ranked. */
export const scoreOnly = (
  day: Day,
  index: number,
  guess: number,
  currency: Currency
): Reveal | null => {
  const product = day.rounds[index];
  if (!product) return null;
  const { points, error } = scoreGuess(
    guess,
    fromRupees(product.price, currency, rateFor(day))
  );
  return toReveal(day, index, { guess, points, error, currency }, null);
};

export const loadLeaderboard = async (
  scope: LeaderboardScope,
  date: string,
  user: string | undefined
): Promise<LeaderboardResponse> => {
  const key = scope === 'day' ? boardKey(date) : ALL_TIME;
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
  return { scope, top, me, players };
};

/** Posts the player's result as their own comment on the day's post, once per day. */
export const shareResult = async (
  day: Day,
  user: string,
  postId: `t3_${string}`
): Promise<{ ok: boolean; message: string }> => {
  const answers = await loadAnswers(day.date, user);
  if (answers.length < day.rounds.length) {
    return { ok: false, message: 'Finish the game first.' };
  }
  if (await redis.get(sharedKey(day.date, user))) {
    return { ok: true, message: 'Your score is already in the comments.' };
  }

  const total = answers.reduce((sum, answer) => sum + answer.points, 0);
  const max = day.rounds.length * MAX_POINTS;
  const me = await loadMe(user);
  const lines = [
    `**Guess the Price #${day.number}**: ${formatPoints(total)} / ${formatPoints(max)}`,
    answers.map((answer) => squareFor(answer.error)).join(''),
    me.streak > 1
      ? `${rankFor(total / max)} · 🔥 ${me.streak}-day streak`
      : rankFor(total / max),
  ];

  await reddit.submitComment({
    id: postId,
    text: lines.join('\n\n'),
    runAs: 'USER',
  });
  await redis.set(sharedKey(day.date, user), '1');
  return { ok: true, message: 'Posted to the comments.' };
};
