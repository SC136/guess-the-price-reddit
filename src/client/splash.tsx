import './styles.css';

import { StrictMode, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { InitResponse } from '../shared/api';
import { ROUNDS_PER_DAY } from '../shared/pricing';
import { formatPoints, shortDate } from '../shared/format';
import { fetchInit, openGame } from './platform';

const callToAction = (game: InitResponse): string => {
  const total = ROUNDS_PER_DAY;
  const done =
    game.reveals.pick.length >= total && game.reveals.exact.length >= total;
  const started = game.reveals.pick.length + game.reveals.exact.length;
  if (done) return 'See my results';
  if (started > 0) return 'Continue';
  return `Play today's ${total}`;
};

/** The post as it appears in the feed: what this is, today's line-up, and one button. */
const Splash = () => {
  const [game, setGame] = useState<InitResponse | null>(null);

  const load = useCallback(() => {
    fetchInit()
      .then(setGame)
      .catch(() => undefined);
  }, []);

  // Refresh when the player comes back from the full-screen game.
  useEffect(() => {
    load();
    window.addEventListener('focus', load);
    return () => window.removeEventListener('focus', load);
  }, [load]);

  const total = game
    ? game.reveals.pick
        .concat(game.reveals.exact)
        .reduce((sum, reveal) => sum + reveal.points, 0)
    : 0;
  const playersToday = game
    ? Math.max(game.players.pick, game.players.exact)
    : 0;
  const finished =
    game !== null &&
    game.reveals.pick.length >= ROUNDS_PER_DAY &&
    game.reveals.exact.length >= ROUNDS_PER_DAY;

  return (
    <main className="screen splash">
      <span className="coin" aria-hidden="true">
        ₹
      </span>
      <h1>Guess the Price</h1>
      {game && (
        <span className="splash-day num">
          #{game.day.number} · {shortDate(game.day.date)}
        </span>
      )}
      <p className="splash-tag">
        {finished
          ? `You scored ${formatPoints(total)} points on this one.`
          : 'Real products. Real prices. Pick the price or guess it exactly.'}
      </p>

      <div className="lineup" aria-hidden="true">
        {game?.rounds.map((round) => (
          <span key={round.id} className="lineup-card">
            {round.imageUrl && <img src={round.imageUrl} alt="" />}
          </span>
        ))}
      </div>

      <button
        type="button"
        className="btn btn-primary"
        onClick={(event) => openGame(event.nativeEvent)}
      >
        {game ? callToAction(game) : 'Play'}
      </button>

      {game && (
        <p className="splash-meta num">
          <span>
            {playersToday === 0
              ? 'Be the first to play'
              : `${formatPoints(playersToday)} played`}
          </span>
          {game.me.streak > 0 && <span>🔥 {game.me.streak}-day streak</span>}
        </p>
      )}
    </main>
  );
};

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <Splash />
    </StrictMode>
  );
}
