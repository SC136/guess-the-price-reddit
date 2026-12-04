import { redis } from '@devvit/web/server';
import { USD_RATE } from '../../shared/format';
import { PRODUCTS_PER_DAY } from '../../shared/pricing';
import { seededRandom, shuffle } from '../../shared/random';
import { listProducts, type Product } from './catalog';

/** One day's game: the products are copied in, so later catalog edits never change a past day. */
export type Day = {
  date: string;
  number: number;
  /** Rupees per dollar on the day the game was made. Missing on games made before dollar mode. */
  usdRate?: number;
  rounds: Product[];
};

const DAY_MS = 86_400_000;
const RECENT = 'catalog:recent';
const EPOCH = 'day:epoch';

/** Days roll over at midnight UTC, the same moment for every player. */
export const todayKey = (): string => new Date().toISOString().slice(0, 10);

export const previousDay = (date: string): string =>
  new Date(Date.parse(date) - DAY_MS).toISOString().slice(0, 10);

/**
 * Picks the day's products, preferring ones that haven't appeared recently. With a small
 * catalog the oldest repeats come back first.
 */
const pickRounds = async (date: string): Promise<Product[]> => {
  const products = await listProducts();
  const recentRaw = await redis.get(RECENT);
  const recent: string[] = recentRaw ? JSON.parse(recentRaw) : [];
  const random = seededRandom(date);

  const fresh = shuffle(
    products.filter((product) => !recent.includes(product.id)),
    random
  );
  const byId = new Map(products.map((product) => [product.id, product]));
  const stale = recent.flatMap((id) => {
    const product = byId.get(id);
    return product ? [product] : [];
  });
  const rounds = [...fresh, ...stale].slice(0, PRODUCTS_PER_DAY);

  const picked = rounds.map((product) => product.id);
  const keep = Math.max(0, products.length - PRODUCTS_PER_DAY);
  const merged = [...recent.filter((id) => !picked.includes(id)), ...picked];
  await redis.set(
    RECENT,
    JSON.stringify(keep === 0 ? [] : merged.slice(-keep))
  );

  return shuffle(rounds, random);
};

/** Returns the game for a date, creating it on first request. */
export const ensureDay = async (date: string): Promise<Day> => {
  // v2: a day now holds ten products (two sets of five). Older records are ignored.
  const key = `day:v2:${date}`;
  const existing = await redis.get(key);
  if (existing) return JSON.parse(existing);

  await redis.set(EPOCH, date, { nx: true });
  const epoch = (await redis.get(EPOCH)) ?? date;
  const number =
    Math.max(0, Math.round((Date.parse(date) - Date.parse(epoch)) / DAY_MS)) +
    1;

  const day: Day = {
    date,
    number,
    usdRate: USD_RATE,
    rounds: await pickRounds(date),
  };
  // Two players can arrive at once; whoever writes first wins and both read that copy.
  await redis.set(key, JSON.stringify(day), { nx: true });
  const stored = await redis.get(key);
  return stored ? JSON.parse(stored) : day;
};

/** Every post is tied to one date, fixed the first time the post is opened or created. */
export const dayForPost = async (postId: string): Promise<Day> => {
  const key = `post:${postId}`;
  await redis.set(key, todayKey(), { nx: true });
  const date = (await redis.get(key)) ?? todayKey();
  return ensureDay(date);
};

export const bindPost = async (postId: string, date: string): Promise<void> => {
  await redis.set(`post:${postId}`, date);
};
