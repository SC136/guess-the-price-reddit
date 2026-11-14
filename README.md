# Guess the Price

A daily price-guessing game for Reddit, built on Devvit Web.

Every day at midnight UTC a new post appears with five real products. You see a photo and a short description, type what you think it costs, and lock it in. The closer you are, the more you score. After each guess you see the real price, how far off you were, and how your guess compares with everyone else who played.

**This is a port.** It is the Reddit version of my own web game, [Guess the Price](https://guess-the-price-can-u.vercel.app) ([source](https://github.com/SC136/guess-the-price)). The scoring, the product catalog and the look come from the original. The daily format, the crowd comparison, streaks, leaderboards, flair and comment sharing are new for Reddit.

## How to play

1. Open the day's post and tap **Guess today's 5**.
2. Look at the product, then type a price on the number pad, in Indian rupees (₹) or US dollars ($). The switch is next to the number. On a computer you can use the keyboard: digits, Backspace, Enter.
3. Tap **Lock it in**. You get one guess per product.
4. Read the reveal: the actual price, how far off you were, where you sit on the number line, and the crowd's middle guess.
5. After five products you get your result card.

### Scoring

Each product is worth up to 1,000 points, so a perfect day is 5,000.

| How close | Points |
| --- | --- |
| Exact | 1,000 |
| 10% off | 810 |
| 25% off | about 560 |
| 50% off | 250 |
| Double the price or more | 0 |

**Rupees or dollars.** The catalog holds real Indian prices. Dollar mode converts them at a fixed rate (₹94 to $1, set in `src/shared/format.ts`) and rounds to whole dollars. Points depend only on how far off you are in percent, so both currencies compete on the same leaderboard. The game opens in rupees for Indian locales and dollars elsewhere, and remembers your choice.

Your total gives you a title, from "Price check needed" up to "Retail wizard".

### What makes it a Reddit game

- **One game per day, the same for everyone.** Scores are comparable, so the comments are worth reading.
- **The crowd on every reveal.** You see what share of players you beat and the crowd's middle guess for that product.
- **Streaks.** Play the current day's post on consecutive days to build one. Older posts stay playable but don't count toward it.
- **Leaderboards.** One for each day's post and one all-time.
- **Flair.** Finishing a game sets your user flair to your title and streak.
- **Post my score.** One tap leaves your result as a comment, with a spoiler-free row of squares (🟩 within 10%, 🟨 within 50%, 🟥 further off).
- **Store links.** After guessing, you can open the product's real store page.

Logged-out visitors can play, but nothing is saved until they log in.

## For moderators

The subreddit menu has two items:

- **Guess the Price: post today's game** creates today's post if the scheduler hasn't already.
- **Guess the Price: add a product** opens a form: name, price in ₹, category, a hint, a photo and the store link. New products go into the rotation automatically.

The game avoids repeating products for as long as the catalog allows, so a bigger catalog means more variety. It starts with 12 products.

## How it works

| Path | What it does |
| --- | --- |
| `src/shared/pricing.ts` | Scoring, verdicts and titles. Used by both sides. |
| `src/server/core/daily.ts` | Picks each day's five products from a date-seeded shuffle and ties posts to dates. |
| `src/server/core/play.ts` | Checks guesses, stores them, and keeps crowd stats, leaderboards, streaks and flair. |
| `src/server/core/catalog.ts` | The product catalog in Redis, seeded from `seed.ts`. |
| `src/server/routes` | `/api/*` for the game, `/internal/*` for the scheduler, menu, form and install trigger. |
| `src/client/splash.tsx` | The post as it appears in the feed. |
| `src/client/game.tsx` | The full-screen game. |

Prices and store links never reach the browser until that product has been answered. The server decides every score, and each product can be answered once per player per day.

## Development

Needs Node 24.

```bash
npm install
npm run login        # sign in to Reddit once
npm run dev          # playtest in your test subreddit
```

Other commands:

```bash
npm run test:types   # type-check
npm run test:unit    # scoring and formatting tests
npm run build && npm run preview   # look at the screens locally with stand-in data
npm run deploy       # checks, then uploads to Reddit
```

The local preview at `http://localhost:5179/splash.html` uses a small in-memory stand-in for the server. It is only for checking the UI.
