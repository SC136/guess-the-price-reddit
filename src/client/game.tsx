import './styles.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { productIndex, type InitResponse, type Mode } from '../shared/api';
import { formatPoints, isCurrency, type Currency } from '../shared/format';
import { guessVerdict, ROUNDS_PER_DAY } from '../shared/pricing';
import { Feedback } from './components/Feedback';
import { GuessPad } from './components/GuessPad';
import { ModeChooser } from './components/ModeChooser';
import { PickAnswer } from './components/PickAnswer';
import { ProductCard } from './components/Product';
import { Results } from './components/Results';
import { fetchInit, sendAnswer, toast } from './platform';

const CURRENCY_KEY = 'gtp-currency';

/** The saved choice if there is one; otherwise rupees in India and dollars elsewhere. */
const startingCurrency = (saved: Currency | null): Currency => {
  if (saved) return saved;
  try {
    const local = window.localStorage.getItem(CURRENCY_KEY);
    if (isCurrency(local)) return local;
  } catch {
    // Storage can be blocked inside the post; fall through to the language guess.
  }
  return navigator.language.endsWith('-IN') ? 'INR' : 'USD';
};

const App = () => {
  const [game, setGame] = useState<InitResponse | null>(null);
  const [failed, setFailed] = useState(false);
  // The mode being played, or null while the player is choosing one.
  const [mode, setMode] = useState<Mode | null>(null);
  // True while the answer to the latest round is on screen, before "Next" is pressed.
  const [reviewing, setReviewing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [currency, setCurrency] = useState<Currency>('INR');

  useEffect(() => {
    fetchInit()
      .then((data) => {
        setGame(data);
        setCurrency(startingCurrency(data.me.currency));
      })
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return (
      <p className="center">
        Couldn't load today's game. Try reopening the post.
      </p>
    );
  }
  if (!game) return <p className="center">Setting out today's products…</p>;
  if (game.rounds.length === 0) {
    return (
      <p className="center">No products in the catalog yet. Check back soon.</p>
    );
  }

  const chooseCurrency = (next: Currency) => {
    setCurrency(next);
    try {
      window.localStorage.setItem(CURRENCY_KEY, next);
    } catch {
      // Not being able to remember the choice is fine.
    }
  };

  if (mode === null) {
    return (
      <ModeChooser
        game={game}
        onPick={(picked) => {
          setMode(picked);
          setReviewing(false);
        }}
      />
    );
  }

  const modeReveals = game.reveals[mode];
  const total = ROUNDS_PER_DAY;
  const finished = !reviewing && modeReveals.length >= total;

  if (finished) {
    return (
      <Results
        game={game}
        mode={mode}
        reveals={modeReveals}
        summary={game.summaries[mode]}
        onModes={() => setMode(null)}
      />
    );
  }

  const index = reviewing ? modeReveals.length - 1 : modeReveals.length;
  const round = game.rounds[productIndex(mode, index)];
  if (!round) return null;
  const current = reviewing ? modeReveals[index] : undefined;
  const score = modeReveals.reduce((sum, reveal) => sum + reveal.points, 0);
  const showHint =
    index === 0 && modeReveals.length === 0 && game.me.games === 0;

  const answer = async (guess: number) => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await sendAnswer({ mode, index, guess, currency });
      setGame((previous) => {
        if (!previous) return previous;
        return {
          ...previous,
          me: result.me,
          reveals: {
            ...previous.reveals,
            [mode]: [...previous.reveals[mode], result.reveal],
          },
          summaries: result.summary
            ? { ...previous.summaries, [mode]: result.summary }
            : previous.summaries,
        };
      });
      setReviewing(true);
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="screen">
      <header className="hud">
        <button
          type="button"
          className="btn btn-quiet hud-back"
          onClick={() => setMode(null)}
          disabled={busy || modeReveals.length > 0}
          aria-label="Back to the game choice"
        >
          ‹ Games
        </button>
        <span className="hud-day num">
          {index + 1} of {total}
        </span>
        <div className="steps" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => {
            const done = modeReveals[i];
            const state = done
              ? `is-${mode === 'pick' ? (done.correct ? 'good' : 'bad') : guessVerdict(done.error).tone}`
              : i === index
                ? 'is-now'
                : '';
            return <span key={i} className={`step ${state}`} />;
          })}
        </div>
        <span className="num">{formatPoints(score)} pts</span>
      </header>

      <ProductCard key={round.id} round={round} />

      {current ? (
        <Feedback
          key={`feedback-${round.id}`}
          mode={mode}
          reveal={current}
          isLast={index + 1 >= total}
          onNext={() => setReviewing(false)}
        />
      ) : mode === 'pick' ? (
        <PickAnswer
          key={`pick-${round.id}`}
          options={round.options[currency]}
          currency={currency}
          busy={busy}
          showHint={showHint}
          onCurrency={chooseCurrency}
          onPick={answer}
        />
      ) : (
        <GuessPad
          key={`pad-${round.id}`}
          busy={busy}
          showHint={showHint}
          currency={currency}
          onCurrency={chooseCurrency}
          onGuess={answer}
        />
      )}
    </div>
  );
};

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
