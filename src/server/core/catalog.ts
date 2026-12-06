import { redis } from '@devvit/web/server';
import { seedProducts } from './seed';

/** A product as stored on the server. It holds the price, so it never goes to the client whole. */
export type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  imageUrl: string;
  sourceUrl: string;
};

const CATALOG = 'catalog';
const SEED_VERSION = 'catalog:seedVersion';

/**
 * Ensures all starter products exist in Redis without overwriting already-stored entries
 * or moderator-added products. Re-syncs whenever the starter product IDs change.
 */
const seedOnce = async (): Promise<void> => {
  const version = seedProducts.map((product) => product.id).join(',');
  if ((await redis.get(SEED_VERSION)) === version) return;

  const existing = await redis.hGetAll(CATALOG);
  const missing: Record<string, string> = {};
  for (const product of seedProducts) {
    if (!existing[product.id]) {
      missing[product.id] = JSON.stringify(product);
    }
  }
  if (Object.keys(missing).length > 0) {
    await redis.hSet(CATALOG, missing);
  }
  await redis.set(SEED_VERSION, version);
};

export const listProducts = async (): Promise<Product[]> => {
  await seedOnce();
  const all = await redis.hGetAll(CATALOG);
  const products: Product[] = Object.values(all).map((raw) => JSON.parse(raw));
  // A stable order, so the daily pick is the same whoever triggers it.
  return products.sort((a, b) => a.id.localeCompare(b.id));
};

export const addProduct = async (
  input: Omit<Product, 'id'>
): Promise<number> => {
  await seedOnce();
  const id = `p-${Date.now().toString(36)}`;
  const product: Product = { id, ...input };
  await redis.hSet(CATALOG, { [id]: JSON.stringify(product) });
  return Object.keys(await redis.hGetAll(CATALOG)).length;
};
