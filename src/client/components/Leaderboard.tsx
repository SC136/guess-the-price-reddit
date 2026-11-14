import { useEffect, useState } from 'react';
import type { LeaderboardResponse, LeaderboardScope } from '../../shared/api';
import { formatPoints } from '../../shared/format';
import { fetchLeaderboard } from '../platform';

const TABS: { scope: LeaderboardScope; label: string }[] = [
  { scope: 'day', label: 'This game' },
  { scope: 'all', label: 'All time' },
];

type Loaded = { scope: LeaderboardScope; data: LeaderboardResponse | null };

export const Leaderboard = ({ onClose }: { onClose: () => void }) => {
  const [scope, setScope] = useState<LeaderboardScope>('day');
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    let current = true;
    fetchLeaderboard(scope)
      .then((data) => current && setLoaded({ scope, data }))
      .catch(() => current && setLoaded({ scope, data: null }));
    return () => {
      current = false;
    };
  }, [scope]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const ready = loaded?.scope === scope ? loaded : null;
  const board = ready?.data ?? null;
  const meInTop = board?.top.some((row) => row.username === board.me?.username);

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Leaderboard"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sheet-head">
          <h2>Leaderboard</h2>
          <button type="button" className="btn btn-quiet" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="tabs" role="tablist">
          {TABS.map((tab) => (
            <button
              key={tab.scope}
              type="button"
              role="tab"
              className="tab"
              aria-selected={scope === tab.scope}
              onClick={() => setScope(tab.scope)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {!ready ? (
          <p className="board-empty">Loading…</p>
        ) : !board ? (
          <p className="board-empty">Couldn't load the leaderboard.</p>
        ) : board.top.length === 0 ? (
          <p className="board-empty">No scores yet. Be the first.</p>
        ) : (
          <ol className="board">
            {board.top.map((row) => (
              <li
                key={row.username}
                className={row.username === board.me?.username ? 'is-me' : ''}
              >
                <span className="place num">{row.rank}</span>
                <span className="name">u/{row.username}</span>
                <span className="num">{formatPoints(row.score)}</span>
              </li>
            ))}
            {board.me && !meInTop && (
              <li className="is-me">
                <span className="place num">{board.me.rank}</span>
                <span className="name">u/{board.me.username}</span>
                <span className="num">{formatPoints(board.me.score)}</span>
              </li>
            )}
          </ol>
        )}
      </div>
    </div>
  );
};
