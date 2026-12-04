# Guess the Price

A daily price-guessing game for Reddit, built on Devvit Web.

Every day at midnight UTC a new post appears with ten real products, split between two games. In **Pick the price**, choose the real price from four options. In **Exact guess**, type what you think it costs. Each game has five products and its own leaderboard; play either or both.

**This is a port.** It is the Reddit version of my own web game, [Guess the Price](https://guess-the-price-can-u.vercel.app) ([source](https://github.com/SC136/guess-the-price)). The scoring, the product catalog and the look come from the original. The daily format, the crowd comparison, streaks, leaderboards, flair and comment sharing are new for Reddit.

## How to play

1. Open the day's post and tap **Guess today's 5**.
2. Choose **Pick the price** or **Exact guess**.
3. In Pick, select one of four prices. In Exact, enter a price in Indian rupees (₹) or US dollars ($); on a computer, use digits, Backspace and Enter. The currency switch is beside the prices.
4. See the answer after each product. Exact guesses also show how you compare with the crowd.
5. After five products, review that game's result. You can then play the other game too.

### Scoring

Pick the price awards 100 points for each correct choice, up to 500. Exact guess awards up to 1,000 points per product, up to 5,000:

| How close | Points |
| --- | --- |
| Exact | 1,000 |
| 10% off | 810 |
| 25% off | about 560 |
| 50% off | 250 |
| Double the price or more | 0 |

**Rupees or dollars.** The catalog holds real Indian prices. Dollar mode converts them at a fixed rate (₹94 to $1, set in `src/shared/format.ts`) and rounds to whole dollars. Exact-guess points depend on how far off you are in percent. Each mode has separate leaderboards. The game opens in rupees for Indian locales and dollars elsewhere, and remembers your choice.

Your Exact guess total gives you a title, from "Price check needed" up to "Retail wizard".

### What makes it a Reddit game

- **Two games per day, the same for everyone.** Each mode has its own five products and leaderboard.
- **The crowd on Exact guess reveals.** See what share of players you beat and the crowd's middle guess for that product.
- **Streaks.** Finish a game on the current day's post to build a streak. It advances at most once per day; older posts stay playable but don't count.
- **Leaderboards.** Each mode has a daily and an all-time leaderboard.
- **Flair.** Finishing Exact guess sets your user flair to your title and streak.
- **Post my score.** Share each game's result once as a comment, with a spoiler-free row of squares.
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
| `src/server/core/daily.ts` | Picks each day's ten products from a date-seeded shuffle and ties posts to dates. |
| `src/server/core/play.ts` | Checks both game modes, stores answers, and keeps crowd stats, leaderboards, streaks and flair. |
| `src/server/core/catalog.ts` | The product catalog in Redis, seeded from `seed.ts`. |
| `src/server/routes` | `/api/*` for the game, `/internal/*` for the scheduler, menu, form and install trigger. |
| `src/client/splash.tsx` | The post as it appears in the feed. |
| `src/client/game.tsx` | The full-screen game. |

The exact price and store link are not sent as separate fields until a product is answered. Pick mode receives four choices, without identifying which one is real. The server validates choices and decides every score; each product belongs to one mode and can be answered once per player.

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
