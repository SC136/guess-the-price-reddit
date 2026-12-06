import { useState } from 'react';
import {
  productIndex,
  type InitResponse,
  type Mode,
  type Reveal,
  type Summary,
} from '../../shared/api';
import { formatPoints, formatPrice } from '../../shared/format';
import {
  guessVerdict,
  MAX_POINTS,
  PICK_POINTS,
  rankFor,
  ROUNDS_PER_DAY,
  squareFor,
} from '../../shared/pricing';
import { useCountdown, useCountUp } from '../hooks';
import { openLink, promptLogin, sendShare, toast } from '../platform';
import { Leaderboard } from './Leaderboard';
import { ProductImage } from './Product';

type ResultsProps = {
  game: InitResponse;
  mode: Mode;
  reveals: Reveal[];
  summary: Summary | null;
  /** Back to the mode chooser, to play the other mode. */
  onModes: () => void;
};

const MODE_NAME: Record<Mode, string> = {
  pick: 'Pick the price',
  exact: 'Exact guess',
};

/** The end of one mode: score, how you compare, each product, and the next step. */
export const Results = ({
  game,
  mode,
  reveals,
  summary,
  onModes,
}: ResultsProps) => {
  const total = reveals.reduce((sum, reveal) => sum + reveal.points, 0);
  const perRound = mode === 'pick' ? PICK_POINTS : MAX_POINTS;
  const max = ROUNDS_PER_DAY * perRound;
  const shownTotal = useCountUp(total, 900);
  const countdown = useCountdown();
  const [showBoard, setShowBoard] = useState(false);
  const [shared, setShared] = useState(summary?.shared ?? false);
  const [sharing, setSharing] = useState(false);
  const signedIn = game.me.username !== null;
  const otherMode: Mode = mode === 'pick' ? 'exact' : 'pick';
  const otherDone = game.reveals[otherMode].length >= ROUNDS_PER_DAY;

  const share = async () => {
    setSharing(true);
    try {
      const result = await sendShare(mode);
      toast(result.message);
      if (result.ok) setShared(true);
    } catch {
      toast('Could not post the comment.');
    } finally {
      setSharing(false);
    }
  };

  const squares =
    mode === 'pick'
      ? reveals.map((reveal) => (reveal.correct ? '🟩' : '🟥')).join('')
      : reveals.map((reveal) => squareFor(reveal.error)).join('');

  return (
    <div className="screen">
      <section className="end-card">
        <p className="end-kicker">
          Guess the Price #{game.day.number} · {MODE_NAME[mode]}
        </p>
        <h2>
          {mode === 'pick'
            ? `${reveals.filter((r) => r.correct).length} of ${ROUNDS_PER_DAY} right`
            : rankFor(max ? total / max : 0)}
        </h2>
        <p className="end-score">
          <strong className="num">{formatPoints(shownTotal)}</strong>
          <span className="num"> / {formatPoints(max)}</span>
        </p>
        <p className="squares" aria-hidden="true">
          {squares}
        </p>

        {summary ? (
          <dl className="tiles">
            <div className="stat">
              <dt>Streak</dt>
              <dd className="num">🔥 {game.me.streak}</dd>
            </div>
            <div className="stat">
              <dt>Place</dt>
              <dd className="num">
                #{formatPoints(summary.rank)}
                <small>of {formatPoints(summary.players)}</small>
              </dd>
            </div>
            <div className="stat">
              <dt>Beat</dt>
              <dd className="num">
                {summary.beat === null ? '–' : `${summary.beat}%`}
                <small>of players</small>
              </dd>
            </div>
          </dl>
        ) : (
          !signedIn && (
            <p className="end-note">
              Log in to save your score, keep a streak and join the leaderboard.
            </p>
          )
        )}
      </section>

      <ol className="results-list" aria-label="Your answers">
        {reveals.map((reveal, index) => {
          const round = game.rounds[productIndex(mode, index)];
          if (!round) return null;
          const tone =
            mode === 'pick'
              ? reveal.correct
                ? 'good'
                : 'bad'
              : guessVerdict(reveal.error).tone;
          const content = (
            <>
              <ProductImage
                src={round.imageUrl}
                alt=""
                className="result-thumb"
              />
              <span className="result-text">
                <strong>{round.name}</strong>
                <span className="num">
                  You {formatPrice(reveal.guess, reveal.currency)} · Actual{' '}
                  {formatPrice(reveal.actual, reveal.currency)}
                </span>
              </span>
              <span className="result-points num">
                +{formatPoints(reveal.points)}
              </span>
            </>
          );
          return (
            <li key={round.id}>
              {reveal.sourceUrl ? (
                <button
                  type="button"
                  className={`result is-${tone}`}
                  onClick={() => openLink(reveal.sourceUrl)}
                  aria-label={`${round.name}: open in store`}
                >
                  {content}
                </button>
              ) : (
                <div className={`result is-${tone}`}>{content}</div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="end-actions">
        {signedIn ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={sharing || shared}
            onClick={share}
          >
            {shared
              ? 'Score posted ✓'
              : sharing
                ? 'Posting…'
                : 'Post my score'}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={promptLogin}
          >
            Log in
          </button>
        )}
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setShowBoard(true)}
        >
          Leaderboard
        </button>
      </div>
      <button
        type="button"
        className="btn btn-quiet modes-link"
        onClick={onModes}
      >
        {otherDone ? 'All games' : `Play ${MODE_NAME[otherMode]} too`}
      </button>
      <p className="countdown">
        {game.day.isToday ? (
          <>
            Next products in <span className="num">{countdown}</span>
          </>
        ) : (
          "This is an earlier game. Today's post has fresh products."
        )}
      </p>

      {showBoard && (
        <Leaderboard mode={mode} onClose={() => setShowBoard(false)} />
      )}
    </div>
  );
};
