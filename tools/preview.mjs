// Local preview: serves the built client with a small in-memory stand-in for the Devvit server,
// so the screens can be checked in a normal browser without uploading to Reddit.
//   npm run build && npm run preview   ->  http://localhost:5179/splash.html
// It is not used on Reddit and keeps no data between restarts.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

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

const seedSource = await readFile(
  join(import.meta.dirname, '..', 'src', 'server', 'core', 'seed.ts'),
  'utf8'
);
// seed.ts holds one array literal; read it as JavaScript so its formatting doesn't matter.
const products = new Function(
  'return ' + seedSource.slice(seedSource.indexOf('= [') + 2).replace(/;\s*$/, '')
)();
const rounds = products.filter((_, i) => [1, 6, 2, 11, 9].includes(i));
const USER = 'preview_player';
const answers = [];
// Pretend other people have played, so the crowd line and leaderboard have something to show.
const others = ['price_hawk', 'lakh_lord', 'window_shopper', 'cart_abandoner', 'mrp_maven', 'haggle_queen'];
const spread = [0.55, 0.8, 0.95, 1.2, 1.6, 2.4];

const score = (guess, actual) => {
  const error = Math.abs(guess - actual) / actual;
  return { error, points: Math.round(1000 * Math.max(0, 1 - error) ** 2) };
};
const otherTotal = (i) =>
  rounds.reduce((sum, r) => sum + score(r.price * spread[i], r.price).points, 0);

const RATE = 94;
const reveal = (index, guess, currency = 'INR') => {
  const real = rounds[index];
  const product = {
    ...real,
    price: currency === 'USD' ? Math.max(1, Math.round(real.price / RATE)) : real.price,
  };
  const mine = score(guess, product.price);
  const beaten = spread.filter((f) => score(product.price * f, product.price).points < mine.points).length;
  return {
    currency,
    guess,
    actual: product.price,
    ...mine,
    direction: guess > product.price ? 'high' : guess < product.price ? 'low' : 'exact',
    sourceUrl: product.sourceUrl,
    crowd: {
      players: others.length + 1,
      beat: Math.round((beaten / others.length) * 100),
      median: Math.round(product.price * 0.95),
    },
  };
};
const board = () => {
  const rows = others.map((username, i) => ({ username, score: otherTotal(i) }));
  if (answers.length === rounds.length) {
    rows.push({ username: USER, score: answers.reduce((s, a) => s + a.points, 0) });
  }
  return rows.sort((a, b) => b.score - a.score).map((row, i) => ({ rank: i + 1, ...row }));
};
const summary = () => {
  if (answers.length < rounds.length) return null;
  const rows = board();
  const me = rows.find((row) => row.username === USER);
  return {
    total: me.score,
    max: rounds.length * 1000,
    rank: me.rank,
    players: rows.length,
    beat: Math.round(((rows.length - me.rank) / (rows.length - 1)) * 100),
    shared: false,
  };
};
const me = () => ({
  username: USER,
  streak: answers.length === rounds.length ? 4 : 3,
  bestStreak: 6,
  games: 0,
  currency: null,
});

const api = async (req, url) => {
  const body = await new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => resolve(raw ? JSON.parse(raw) : {}));
  });
  if (url.pathname === '/api/init') {
    return {
      day: { date: new Date().toISOString().slice(0, 10), number: 12, isToday: true },
      rounds: rounds.map(({ id, name, description, category, imageUrl }) => ({
        id, name, description, category, imageUrl,
      })),
      reveals: answers,
      me: me(),
      playersToday: others.length,
      summary: summary(),
    };
  }
  if (url.pathname === '/api/answer') {
    answers.push(reveal(body.index, body.guess, body.currency));
    return { reveal: answers.at(-1), me: me(), summary: summary() };
  }
  if (url.pathname === '/api/leaderboard') {
    const top = board();
    return {
      scope: url.searchParams.get('scope') ?? 'day',
      top,
      me: top.find((row) => row.username === USER) ?? null,
      players: top.length,
    };
  }
  if (url.pathname === '/api/share') return { ok: true, message: 'Posted to the comments.' };
  if (url.pathname === '/api/reset') return { ok: (answers.length = 0) === 0 };
  return null;
};

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  try {
    if (url.pathname.startsWith('/api/')) {
      const data = await api(req, url);
      res.writeHead(data ? 200 : 404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data ?? { status: 'error', message: 'Not found' }));
      return;
    }
    const path = normalize(url.pathname === '/' ? '/splash.html' : url.pathname);
    const file = await readFile(join(ROOT, path));
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] ?? 'application/octet-stream' });
    res.end(file);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(PORT, () => console.log(`Preview at http://localhost:${PORT}/splash.html`));
