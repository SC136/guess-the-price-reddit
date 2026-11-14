import { Hono } from 'hono';
import { context, reddit } from '@devvit/web/server';
import type {
  AnswerResponse,
  ErrorResponse,
  InitResponse,
  LeaderboardResponse,
  PublicRound,
  ShareResponse,
} from '../../shared/api';
import { isCurrency } from '../../shared/format';
import { validGuess } from '../../shared/pricing';
import { dayForPost, todayKey, type Day } from '../core/daily';
import {
  loadLeaderboard,
  loadMe,
  loadReveals,
  loadSummary,
  playersOn,
  recordAnswer,
  scoreOnly,
  shareResult,
} from '../core/play';

export const api = new Hono();

const fail = (message: string): ErrorResponse => ({ status: 'error', message });

/** Strips the price and store link, which stay on the server until the round is answered. */
const publicRounds = (day: Day): PublicRound[] =>
  day.rounds.map(({ id, name, description, category, imageUrl }) => ({
    id,
    name,
    description,
    category,
    imageUrl,
  }));

api.get('/init', async (c) => {
  const { postId } = context;
  if (!postId) return c.json(fail('This only works inside a post.'), 400);

  const [day, username] = await Promise.all([
    dayForPost(postId),
    reddit.getCurrentUsername(),
  ]);
  const [reveals, summary, me, playersToday] = await Promise.all([
    username ? loadReveals(day, username) : [],
    username ? loadSummary(day, username) : null,
    loadMe(username),
    playersOn(day.date),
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
    playersToday,
    summary,
  });
});

api.post('/answer', async (c) => {
  const { postId } = context;
  if (!postId) return c.json(fail('This only works inside a post.'), 400);

  const body: { index?: unknown; guess?: unknown; currency?: unknown } =
    await c.req.json();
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
    const reveal = scoreOnly(day, index, guess, currency);
    if (!reveal) return c.json(fail('That round does not exist.'), 400);
    return c.json<AnswerResponse>({
      reveal,
      me: await loadMe(undefined),
      summary: null,
    });
  }

  const outcome = await recordAnswer(day, username, index, guess, currency);
  if (outcome.kind === 'no-round') {
    return c.json(fail('That round does not exist.'), 400);
  }
  if (outcome.kind === 'out-of-turn') {
    return c.json(fail('That round was already answered.'), 409);
  }
  const [me, summary] = await Promise.all([
    loadMe(username),
    outcome.finished ? loadSummary(day, username) : null,
  ]);
  return c.json<AnswerResponse>({ reveal: outcome.reveal, me, summary });
});

api.get('/leaderboard', async (c) => {
  const { postId } = context;
  if (!postId) return c.json(fail('This only works inside a post.'), 400);

  const scope = c.req.query('scope') === 'all' ? 'all' : 'day';
  const [day, username] = await Promise.all([
    dayForPost(postId),
    reddit.getCurrentUsername(),
  ]);
  return c.json<LeaderboardResponse>(
    await loadLeaderboard(scope, day.date, username)
  );
});

api.post('/share', async (c) => {
  const { postId } = context;
  if (!postId) return c.json(fail('This only works inside a post.'), 400);

  const username = await reddit.getCurrentUsername();
  if (!username) {
    return c.json<ShareResponse>({
      ok: false,
      message: 'Log in to post your score.',
    });
  }
  try {
    const day = await dayForPost(postId);
    return c.json<ShareResponse>(await shareResult(day, username, postId));
  } catch (error) {
    console.error(`Could not post a score comment: ${error}`);
    return c.json<ShareResponse>({
      ok: false,
      message: 'Could not post the comment.',
    });
  }
});
