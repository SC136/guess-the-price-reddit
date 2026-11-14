import { useState } from 'react';
import type { InitResponse, Reveal, Summary } from '../../shared/api';
import { formatPoints, formatPrice } from '../../shared/format';
import {
  guessVerdict,
  MAX_POINTS,
  rankFor,
  squareFor,
} from '../../shared/pricing';
import { useCountdown, useCountUp } from '../hooks';
import { openLink, promptLogin, sendShare, toast } from '../platform';
import { Leaderboard } from './Leaderboard';
import { ProductImage } from './Product';

type ResultsProps = {
  game: InitResponse;
  reveals: Reveal[];
  summary: Summary | null;
};

/** The single end screen: score, how you compare, each product, and one next step. */
export const Results = ({ game, reveals, summary }: ResultsProps) => {
  const total = reveals.reduce((sum, reveal) => sum + reveal.points, 0);
  const max = reveals.length * MAX_POINTS;
  const shownTotal = useCountUp(total, 900);
  const countdown = useCountdown();
  const [showBoard, setShowBoard] = useState(false);
  const [shared, setShared] = useState(summary?.shared ?? false);
  const [sharing, setSharing] = useState(false);
  const signedIn = game.me.username !== null;

  const share = async () => {
    setSharing(true);
    try {
      const result = await sendShare();
      toast(result.message);
      if (result.ok) setShared(true);
    } catch {
      toast('Could not post the comment.');
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="screen">
      <section className="end-card">
        <p className="end-kicker">Guess the Price #{game.day.number}</p>
        <h2>{rankFor(max ? total / max : 0)}</h2>
        <p className="end-score">
          <strong className="num">{formatPoints(shownTotal)}</strong>
          <span className="num"> / {formatPoints(max)}</span>
        </p>
        <p
          className="squares"
          aria-label={`${reveals.filter((r) => r.error <= 0.1).length} of ${reveals.length} within 10%`}
        >
          {reveals.map((reveal) => squareFor(reveal.error)).join('')}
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

      <ol className="results-list" aria-label="Your guesses">
        {reveals.map((reveal, index) => {
          const round = game.rounds[index];
          if (!round) return null;
          return (
            <li key={round.id}>
              <button
                type="button"
                className={`result is-${guessVerdict(reveal.error).tone}`}
                onClick={() => openLink(reveal.sourceUrl)}
                aria-label={`${round.name}: open in store`}
              >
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
              </button>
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
            {shared ? 'Score posted ✓' : sharing ? 'Posting…' : 'Post my score'}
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
      <p className="countdown">
        {game.day.isToday ? (
          <>
            Next products in <span className="num">{countdown}</span>
          </>
        ) : (
          "This is an earlier game. Today's post has fresh products."
        )}
      </p>

      {showBoard && <Leaderboard onClose={() => setShowBoard(false)} />}
    </div>
  );
};
