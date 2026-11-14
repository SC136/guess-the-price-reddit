import { reddit, redis } from '@devvit/web/server';
import { shortDate } from '../../shared/format';
import { bindPost, ensureDay, todayKey } from './daily';

type DailyPost = { id: string; created: boolean };

/** Creates today's post, or returns the one that already exists. */
export const createDailyPost = async (): Promise<DailyPost> => {
  const date = todayKey();
  const marker = `posted:${date}`;
  const existing = await redis.get(marker);
  if (existing) return { id: existing, created: false };

  const day = await ensureDay(date);
  const post = await reddit.submitCustomPost({
    title: `Guess the Price #${day.number} · ${shortDate(date)}`,
    textFallback: {
      text: `Today's Guess the Price has ${day.rounds.length} real products. Open this post in the Reddit app or on new Reddit to play.`,
    },
  });
  await bindPost(post.id, date);
  await redis.set(marker, post.id);
  return { id: post.id, created: true };
};
