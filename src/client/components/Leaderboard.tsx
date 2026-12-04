import { useEffect, useState } from 'react';
import type {
  LeaderboardResponse,
  LeaderboardScope,
  Mode,
} from '../../shared/api';
import { formatPoints } from '../../shared/format';
import { fetchLeaderboard } from '../platform';

const SCOPES: { scope: LeaderboardScope; label: string }[] = [
  { scope: 'day', label: 'Today' },
  { scope: 'all', label: 'All time' },
];

const MODES: { mode: Mode; label: string }[] = [
  { mode: 'pick', label: 'Pick the price' },
  { mode: 'exact', label: 'Exact guess' },
];

type Loaded = {
  key: string;
  data: LeaderboardResponse | null;
};

export const Leaderboard = ({
  mode: initialMode,
  onClose,
}: {
  mode: Mode;
  onClose: () => void;
}) => {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [scope, setScope] = useState<LeaderboardScope>('day');
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const key = `${scope}:${mode}`;

  useEffect(() => {
    let current = true;
    fetchLeaderboard(scope, mode)
      .then((data) => current && setLoaded({ key, data }))
      .catch(() => current && setLoaded({ key, data: null }));
    return () => {
      current = false;
    };
  }, [scope, mode, key]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const ready = loaded?.key === key ? loaded : null;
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
        <div className="tabs" role="tablist" aria-label="Game">
          {MODES.map((option) => (
            <button
              key={option.mode}
              type="button"
              role="tab"
              className="tab"
              aria-selected={mode === option.mode}
              onClick={() => setMode(option.mode)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="tabs tabs-small" role="tablist" aria-label="Period">
          {SCOPES.map((option) => (
            <button
              key={option.scope}
              type="button"
              role="tab"
              className="tab"
              aria-selected={scope === option.scope}
              onClick={() => setScope(option.scope)}
            >
              {option.label}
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
