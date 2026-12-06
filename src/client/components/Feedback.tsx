import { useEffect, useRef } from 'react';
import type { Mode, Reveal } from '../../shared/api';
import { formatPoints, formatPrice, storeName } from '../../shared/format';
import { guessVerdict } from '../../shared/pricing';
import { useCountUp } from '../hooks';
import { openLink } from '../platform';

/** A number line showing where the guess, the real price and the crowd's middle guess sit. */
const Scale = ({ reveal }: { reveal: Reveal }) => {
  const { guess, actual } = reveal;
  const median = reveal.crowd?.median ?? null;
  const max = Math.max(guess, actual) * 1.15;
  const pos = (value: number) => Math.min(97, Math.max(3, (value / max) * 100));
  const left = Math.min(pos(guess), pos(actual));
  const right = Math.max(pos(guess), pos(actual));

  return (
    <div className="scale" aria-hidden="true">
      <div className="scale-track" />
      <div
        className="scale-gap"
        style={{ left: `${left}%`, width: `${right - left}%` }}
      />
      {median !== null && (
        <div className="pin pin-crowd" style={{ left: `${pos(median)}%` }} />
      )}
      <div className="pin pin-actual" style={{ left: `${pos(actual)}%` }}>
        <span className="pin-label">Actual</span>
      </div>
      <div className="pin pin-guess" style={{ left: `${pos(guess)}%` }}>
        <span className="pin-label">You</span>
      </div>
    </div>
  );
};

const offBy = (reveal: Reveal): string => {
  if (reveal.direction === 'exact') return 'Exactly right';
  const percent = Math.round(reveal.error * 100);
  const amount =
    reveal.error < 0.01
      ? 'under 1%'
      : percent > 999
        ? 'over 999%'
        : `${percent}%`;
  return `${amount} too ${reveal.direction}`;
};

const CrowdLine = ({ reveal }: { reveal: Reveal }) => {
  const crowd = reveal.crowd;
  if (!crowd) return null;
  if (crowd.beat === null || crowd.median === null) {
    return (
      <p className="crowd-line">
        You're the first to guess this one today. Set the bar.
      </p>
    );
  }
  return (
    <p className="crowd-line">
      Closer than <b>{crowd.beat}%</b> of {formatPoints(crowd.players - 1)}{' '}
      {crowd.players === 2 ? 'other player' : 'other players'}. The crowd's
      middle guess:{' '}
      <b className="num">{formatPrice(crowd.median, reveal.currency)}</b>
    </p>
  );
};

type FeedbackProps = {
  mode: Mode;
  reveal: Reveal;
  isLast: boolean;
  onNext: () => void;
};

export const Feedback = ({ mode, reveal, isLast, onNext }: FeedbackProps) => {
  const shownPoints = useCountUp(reveal.points);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Focus "Next" so Enter or Space continues without reaching for the mouse.
  useEffect(() => {
    nextRef.current?.focus({ preventScroll: true });
  }, []);

  const pick = mode === 'pick';
  const { title, tone } = pick
    ? {
        title: reveal.correct ? 'Correct!' : 'Not this one',
        tone: reveal.correct ? ('good' as const) : ('bad' as const),
      }
    : guessVerdict(reveal.error);

  return (
    <section className={`feedback is-${tone}`} aria-live="polite">
      <div className="feedback-head">
        <h3 className="feedback-title">{title}</h3>
        <span className="points-badge num">+{formatPoints(shownPoints)}</span>
      </div>

      <dl className="price-row">
        <div className="stat">
          <dt>Actual price</dt>
          <dd className="num">{formatPrice(reveal.actual, reveal.currency)}</dd>
        </div>
        <div className="stat">
          <dt>{pick ? 'Your pick' : 'Your guess'}</dt>
          <dd className="num">
            {formatPrice(reveal.guess, reveal.currency)}
            {!pick && <small>{offBy(reveal)}</small>}
          </dd>
        </div>
      </dl>

      {!pick && (
        <>
          <Scale reveal={reveal} />
          <CrowdLine reveal={reveal} />
        </>
      )}

      <div
        className={`feedback-actions${reveal.sourceUrl ? '' : ' is-single'}`}
      >
        {reveal.sourceUrl && (
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => openLink(reveal.sourceUrl)}
          >
            {storeName(reveal.sourceUrl)} ↗
          </button>
        )}
        <button
          type="button"
          className="btn btn-primary"
          onClick={onNext}
          ref={nextRef}
        >
          {isLast ? 'See my result' : 'Next product'}
        </button>
      </div>
    </section>
  );
};
