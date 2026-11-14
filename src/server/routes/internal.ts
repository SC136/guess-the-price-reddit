import { Hono } from 'hono';
import { context } from '@devvit/web/server';
import type { TriggerResponse, UiResponse } from '@devvit/web/shared';
import { addProduct } from '../core/catalog';
import { createDailyPost } from '../core/post';

export const internal = new Hono();

const postUrl = (id: string): string =>
  `https://reddit.com/r/${context.subredditName}/comments/${id.replace(/^t3_/, '')}`;

// ---------- Daily post: on install, every midnight UTC, and on demand ----------

internal.post('/triggers/on-app-install', async (c) => {
  try {
    await createDailyPost();
  } catch (error) {
    console.error(`Could not create the first post: ${error}`);
  }
  return c.json<TriggerResponse>({}, 200);
});

internal.post('/scheduler/daily-post', async (c) => {
  try {
    await createDailyPost();
    return c.json({ status: 'ok' }, 200);
  } catch (error) {
    console.error(`Could not create the daily post: ${error}`);
    return c.json({ status: 'error' }, 500);
  }
});

internal.post('/menu/post-create', async (c) => {
  try {
    const post = await createDailyPost();
    return c.json<UiResponse>(
      post.created
        ? { navigateTo: postUrl(post.id) }
        : {
            showToast: "Today's game is already posted.",
            navigateTo: postUrl(post.id),
          },
      200
    );
  } catch (error) {
    console.error(`Could not create the post: ${error}`);
    return c.json<UiResponse>({ showToast: 'Could not create the post.' }, 200);
  }
});

// ---------- Catalog: moderators add real products from the subreddit menu ----------

internal.post('/menu/product-add', (c) =>
  c.json<UiResponse>(
    {
      showForm: {
        name: 'addProduct',
        form: {
          title: 'Add a product',
          description:
            'Use the real, current price in rupees. Players never see it until they have guessed.',
          acceptLabel: 'Add to catalog',
          fields: [
            {
              type: 'string',
              name: 'name',
              label: 'Product name',
              required: true,
            },
            {
              type: 'number',
              name: 'price',
              label: 'Price in ₹ (whole rupees)',
              required: true,
            },
            {
              type: 'string',
              name: 'category',
              label: 'Category',
              placeholder: 'Electronics, Camera Gear, Vehicles…',
              required: true,
            },
            {
              type: 'paragraph',
              name: 'description',
              label: 'Hint for players',
              helpText: 'Specs or size. Never the price.',
            },
            { type: 'image', name: 'image', label: 'Photo', required: true },
            {
              type: 'string',
              name: 'sourceUrl',
              label: 'Store link',
              placeholder: 'https://…',
              required: true,
            },
          ],
        },
      },
    },
    200
  )
);

type ProductForm = {
  name?: string;
  price?: number;
  category?: string;
  description?: string;
  image?: string;
  sourceUrl?: string;
};

const isHttpsUrl = (value: string): boolean => {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

internal.post('/form/product-add', async (c) => {
  const form = await c.req.json<ProductForm>();
  const name = form.name?.trim() ?? '';
  const category = form.category?.trim() ?? '';
  const sourceUrl = form.sourceUrl?.trim() ?? '';
  const image = form.image ?? '';
  const price = Math.round(form.price ?? 0);

  let problem = '';
  if (!name || !category) problem = 'A name and a category are required.';
  else if (!(price >= 1 && price <= 999_999_999))
    problem = 'Enter a price above zero.';
  else if (!isHttpsUrl(sourceUrl))
    problem = 'The store link must start with https://';
  else if (!image) problem = 'Add a photo.';
  if (problem) return c.json<UiResponse>({ showToast: problem }, 200);

  try {
    const count = await addProduct({
      name: name.slice(0, 120),
      category: category.slice(0, 40),
      description: (form.description ?? '').trim().slice(0, 300),
      price,
      imageUrl: image,
      sourceUrl,
    });
    return c.json<UiResponse>(
      {
        showToast: {
          text: `Added. ${count} products in the catalog.`,
          appearance: 'success',
        },
      },
      200
    );
  } catch (error) {
    console.error(`Could not add the product: ${error}`);
    return c.json<UiResponse>(
      { showToast: 'Could not save the product.' },
      200
    );
  }
});
