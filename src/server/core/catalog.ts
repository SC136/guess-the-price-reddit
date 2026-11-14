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
const SEEDED = 'catalog:seeded';

/** Loads the starter products the first time the catalog is touched in a subreddit. */
const seedOnce = async (): Promise<void> => {
  if (await redis.get(SEEDED)) return;
  const fields: Record<string, string> = {};
  for (const product of seedProducts) {
    fields[product.id] = JSON.stringify(product);
  }
  // Writing the same starter products twice is harmless, so a rare overlap is fine.
  await redis.hSet(CATALOG, fields);
  await redis.set(SEEDED, '1');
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
