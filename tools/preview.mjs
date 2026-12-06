// Local preview: serves the built client with a small in-memory stand-in for the Devvit server,
// so the screens can be checked in a normal browser without uploading to Reddit.
//   npm run build && npm run preview   ->  http://localhost:5179/splash.html
// It is not used on Reddit and keeps no data between restarts.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { seedProducts } from '../src/server/core/seed.ts';
import { fromRupees, isCurrency, USD_RATE } from '../src/shared/format.ts';
import { generateOptions } from '../src/shared/options.ts';
import {
  MAX_POINTS,
  PICK_CHOICES,
  PICK_POINTS,
  PRODUCTS_PER_DAY,
  ROUNDS_PER_DAY,
  scoreGuess,
  validGuess,
} from '../src/shared/pricing.ts';
import { seededRandom, shuffle } from '../src/shared/random.ts';

const ROOT = join(import.meta.dirname, '..', 'dist', 'client');
const PORT = Number(process.env.PORT ?? 5179);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

const today = new Date().toISOString().slice(0, 10);
const rounds = shuffle(seedProducts, seededRandom(today)).slice(
  0,
  PRODUCTS_PER_DAY
);

const optionsFor = (index, currency) => {
  const product = rounds[index];
  if (!product) return [];
  const actual = fromRupees(product.price, currency, USD_RATE);
  return generateOptions(
    actual,
    PICK_CHOICES,
    seededRandom(`${today}:${index}:${currency}`)
  );
};

const publicRounds = rounds.map(
  ({ id, name, description, category, imageUrl }, index) => ({
    id,
    name,
    description,
    category,
    imageUrl,
    options: {
      INR: optionsFor(index, 'INR'),
      USD: optionsFor(index, 'USD'),
    },
  })
);

const USER = 'preview_player';
const answers = { pick: [], exact: [] };
const shared = { pick: false, exact: false };

// Pretend other people have played, so the crowd line and leaderboard have something to show.
const others = [
  'price_hawk',
  'lakh_lord',
  'window_shopper',
  'cart_abandoner',
  'mrp_maven',
  'haggle_queen',
];
const spread = [0.55, 0.8, 0.95, 1.2, 1.6, 2.4];
const pickCounts = [3, 4, 2, 5, 1, 3];

const isMode = (value) => value === 'pick' || value === 'exact';
const productIndex = (mode, index) =>
  mode === 'pick' ? index : index + ROUNDS_PER_DAY;

const otherDayScore = (mode, i) => {
  if (mode === 'pick') return (pickCounts[i] ?? 0) * PICK_POINTS;
  return rounds
    .slice(ROUNDS_PER_DAY)
    .reduce(
      (sum, round) =>
        sum + scoreGuess(round.price * (spread[i] ?? 1), round.price).points,
      0
    );
};

const board = (mode, scope = 'day') => {
  const factor = scope === 'all' ? 4 : 1;
  const rows = others.map((username, i) => ({
    username,
    score: otherDayScore(mode, i) * factor,
  }));
  const mine = answers[mode];
  if (mine.length === ROUNDS_PER_DAY) {
    const myDayScore = mine.reduce((sum, reveal) => sum + reveal.points, 0);
    rows.push({
      username: USER,
      score: myDayScore + (scope === 'all' ? myDayScore * 2 : 0),
    });
  }
  return rows
    .sort((a, b) => b.score - a.score)
    .map((row, i) => ({ rank: i + 1, ...row }));
};

const summary = (mode) => {
  if (answers[mode].length < ROUNDS_PER_DAY) return null;
  const rows = board(mode, 'day');
  const meRow = rows.find((row) => row.username === USER);
  if (!meRow) return null;
  return {
    total: meRow.score,
    max: ROUNDS_PER_DAY * (mode === 'pick' ? PICK_POINTS : MAX_POINTS),
    rank: meRow.rank,
    players: rows.length,
    beat:
      rows.length > 1
        ? Math.round(((rows.length - meRow.rank) / (rows.length - 1)) * 100)
        : null,
    shared: shared[mode],
  };
};

const me = () => {
  const games =
    Number(answers.pick.length === ROUNDS_PER_DAY) +
    Number(answers.exact.length === ROUNDS_PER_DAY);
  return {
    username: USER,
    streak: games > 0 ? 4 : 3,
    bestStreak: 6,
    games,
    currency: null,
  };
};

const makeReveal = (mode, index, guess, currency) => {
  const product = rounds[productIndex(mode, index)];
  const actual = fromRupees(product.price, currency, USD_RATE);
  if (mode === 'pick') {
    const { direction } = scoreGuess(guess, actual);
    const correct = guess === actual;
    return {
      currency,
      guess,
      actual,
      points: correct ? PICK_POINTS : 0,
      error: Math.abs(guess - actual) / actual,
      direction,
      correct,
      sourceUrl: product.sourceUrl,
      crowd: null,
    };
  }
  const scored = scoreGuess(guess, actual);
  const beaten = spread.filter(
    (factor) => scoreGuess(actual * factor, actual).points < scored.points
  ).length;
  return {
    currency,
    guess,
    actual,
    ...scored,
    correct: guess === actual,
    sourceUrl: product.sourceUrl,
    crowd: {
      players: others.length + 1,
      beat: Math.round((beaten / others.length) * 100),
      median: Math.max(1, Math.round(actual * 0.95)),
    },
  };
};

const fail = (status, message) => ({ status, body: { status: 'error', message } });
const ok = (body) => ({ status: 200, body });

const readBody = (req) =>
  new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });

const api = async (req, url) => {
  const body = await readBody(req);

  if (url.pathname === '/api/init') {
    return ok({
      day: { date: today, number: 12, isToday: true },
      rounds: publicRounds,
      reveals: answers,
      me: me(),
      players: {
        pick: others.length + (answers.pick.length === ROUNDS_PER_DAY ? 1 : 0),
        exact: others.length + (answers.exact.length === ROUNDS_PER_DAY ? 1 : 0),
      },
      summaries: {
        pick: summary('pick'),
        exact: summary('exact'),
      },
    });
  }

  if (url.pathname === '/api/answer') {
    if (!isMode(body.mode)) return fail(400, 'Unknown game mode.');
    const mode = body.mode;
    const currency = isCurrency(body.currency) ? body.currency : 'INR';
    const guess = validGuess(body.guess);
    const index = typeof body.index === 'number' ? body.index : -1;
    if (guess === null || !Number.isInteger(index) || index < 0) {
      return fail(400, 'Enter a whole price above zero.');
    }
    const target = productIndex(mode, index);
    if (index >= ROUNDS_PER_DAY || !rounds[target]) {
      return fail(400, 'That round does not exist.');
    }
    if (index !== answers[mode].length) {
      return fail(409, 'That round was already answered.');
    }
    if (mode === 'pick' && !publicRounds[target].options[currency].includes(guess)) {
      return fail(400, 'Pick one of the four prices.');
    }
    const reveal = makeReveal(mode, index, guess, currency);
    answers[mode].push(reveal);
    return ok({ reveal, me: me(), summary: summary(mode) });
  }

  if (url.pathname === '/api/leaderboard') {
    const scope = url.searchParams.get('scope') === 'all' ? 'all' : 'day';
    const requested = url.searchParams.get('mode');
    const mode = isMode(requested) ? requested : 'exact';
    const top = board(mode, scope);
    return ok({
      scope,
      mode,
      top,
      me: top.find((row) => row.username === USER) ?? null,
      players: top.length,
    });
  }

  if (url.pathname === '/api/share') {
    if (!isMode(body.mode)) return fail(400, 'Unknown game mode.');
    shared[body.mode] = true;
    return ok({ ok: true, message: 'Posted to the comments.' });
  }

  if (url.pathname === '/api/reset') {
    answers.pick.length = 0;
    answers.exact.length = 0;
    shared.pick = false;
    shared.exact = false;
    return ok({ ok: true });
  }

  return fail(404, 'Not found');
};

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  try {
    if (url.pathname.startsWith('/api/')) {
      const { status, body } = await api(req, url);
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
      return;
    }
    const path = normalize(url.pathname === '/' ? '/splash.html' : url.pathname);
    const file = await readFile(join(ROOT, path));
    res.writeHead(200, {
      'Content-Type': TYPES[extname(path)] ?? 'application/octet-stream',
    });
    res.end(file);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(PORT, () =>
  console.log(`Preview at http://localhost:${PORT}/splash.html`)
);
