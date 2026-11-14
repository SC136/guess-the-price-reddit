import './styles.css';

import { StrictMode, useCallback, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { InitResponse } from '../shared/api';
import { formatPoints, shortDate } from '../shared/format';
import { fetchInit, openGame } from './platform';

const callToAction = (game: InitResponse): string => {
  const answered = game.reveals.length;
  if (answered >= game.rounds.length) return 'See my result';
  if (answered > 0)
    return `Continue (${answered} of ${game.rounds.length} done)`;
  return `Guess today's ${game.rounds.length}`;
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

  const total =
    game?.reveals.reduce((sum, reveal) => sum + reveal.points, 0) ?? 0;
  const finished = game ? game.reveals.length >= game.rounds.length : false;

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
          : 'Real products. Real prices. One guess each.'}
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
            {game.playersToday === 0
              ? 'Be the first to play'
              : `${formatPoints(game.playersToday)} played`}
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
