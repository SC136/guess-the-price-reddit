import { Hono } from 'hono';
import { context, reddit } from '@devvit/web/server';
import type {
  AnswerResponse,
  ErrorResponse,
  InitResponse,
  LeaderboardResponse,
  Mode,
  PublicRound,
  Reveal,
  ShareResponse,
  Summary,
} from '../../shared/api';
import { isMode } from '../../shared/api';
import { isCurrency } from '../../shared/format';
import { validGuess } from '../../shared/pricing';
import { dayForPost, todayKey, type Day } from '../core/daily';
import {
  loadAllReveals,
  loadAllSummaries,
  loadLeaderboard,
  loadMe,
  optionsFor,
  playersPerMode,
  recordAnswer,
  scoreOnly,
  shareResult,
} from '../core/play';

export const api = new Hono();

const fail = (message: string): ErrorResponse => ({ status: 'error', message });

const NO_REVEALS: Record<Mode, Reveal[]> = { pick: [], exact: [] };
const NO_SUMMARIES: Record<Mode, Summary | null> = { pick: null, exact: null };

/**
 * Strips the price and store link, which stay on the server until the round is answered.
 * The pick-the-price choices are included in both currencies, so switching is instant.
 */
const publicRounds = (day: Day): PublicRound[] =>
  day.rounds.map(({ id, name, description, category, imageUrl }, index) => ({
    id,
    name,
    description,
    category,
    imageUrl,
    options: {
      INR: optionsFor(day, index, 'INR'),
      USD: optionsFor(day, index, 'USD'),
    },
  }));

api.get('/init', async (c) => {
  const { postId } = context;
  if (!postId) return c.json(fail('This only works inside a post.'), 400);

  const [day, username] = await Promise.all([
    dayForPost(postId),
    reddit.getCurrentUsername(),
  ]);
  const [reveals, summaries, me, players] = await Promise.all([
    username ? loadAllReveals(day, username) : NO_REVEALS,
    username ? loadAllSummaries(day, username) : NO_SUMMARIES,
    loadMe(username),
    playersPerMode(day.date),
  ]);

  return c.json<InitResponse>({
    day: {
      date: day.date,
      number: day.number,
      isToday: day.date === todayKey(),
    },
    rounds: publicRounds(day),
    reveals,
    me,
    players,
    summaries,
  });
});

api.post('/answer', async (c) => {
  const { postId } = context;
  if (!postId) return c.json(fail('This only works inside a post.'), 400);

  const body: {
    mode?: unknown;
    index?: unknown;
    guess?: unknown;
    currency?: unknown;
  } = await c.req.json();
  if (!isMode(body.mode)) return c.json(fail('Unknown game mode.'), 400);
  const mode = body.mode;
  const currency = isCurrency(body.currency) ? body.currency : 'INR';
  const guess = validGuess(body.guess);
  const index = typeof body.index === 'number' ? body.index : -1;
  if (guess === null || !Number.isInteger(index) || index < 0) {
    return c.json(fail('Enter a whole price above zero.'), 400);
  }

  const [day, username] = await Promise.all([
    dayForPost(postId),
    reddit.getCurrentUsername(),
  ]);

  if (!username) {
    const outcome = scoreOnly(day, mode, index, guess, currency);
    if (outcome.kind === 'ok') {
      return c.json<AnswerResponse>({
        reveal: outcome.reveal,
        me: await loadMe(undefined),
        summary: null,
      });
    }
    if (outcome.kind === 'not-an-option') {
      return c.json(fail('Pick one of the four prices.'), 400);
    }
    return c.json(fail('That round does not exist.'), 400);
  }

  const outcome = await recordAnswer(
    day,
    username,
    mode,
    index,
    guess,
    currency
  );
  if (outcome.kind === 'no-round') {
    return c.json(fail('That round does not exist.'), 400);
  }
  if (outcome.kind === 'not-an-option') {
    return c.json(fail('Pick one of the four prices.'), 400);
  }
  if (outcome.kind === 'out-of-turn') {
    return c.json(fail('That round was already answered.'), 409);
  }
  const [me, summary] = await Promise.all([
    loadMe(username),
    outcome.finished
      ? loadAllSummaries(day, username).then((all) => all[mode])
      : null,
  ]);
  return c.json<AnswerResponse>({ reveal: outcome.reveal, me, summary });
});

api.get('/leaderboard', async (c) => {
  const { postId } = context;
  if (!postId) return c.json(fail('This only works inside a post.'), 400);

  const scope = c.req.query('scope') === 'all' ? 'all' : 'day';
  const requested = c.req.query('mode');
  const mode: Mode = isMode(requested) ? requested : 'exact';
  const [day, username] = await Promise.all([
    dayForPost(postId),
    reddit.getCurrentUsername(),
  ]);
  return c.json<LeaderboardResponse>(
    await loadLeaderboard(scope, mode, day.date, username)
  );
});

api.post('/share', async (c) => {
  const { postId } = context;
  if (!postId) return c.json(fail('This only works inside a post.'), 400);

  const body: { mode?: unknown } = await c.req.json();
  if (!isMode(body.mode)) return c.json(fail('Unknown game mode.'), 400);

  const username = await reddit.getCurrentUsername();
  if (!username) {
    return c.json<ShareResponse>({
      ok: false,
      message: 'Log in to post your score.',
    });
  }
  try {
    const day = await dayForPost(postId);
    return c.json<ShareResponse>(
      await shareResult(day, body.mode, username, postId)
    );
  } catch (error) {
    console.error(`Could not post a score comment: ${error}`);
    return c.json<ShareResponse>({
      ok: false,
      message: 'Could not post the comment.',
    });
  }
});
