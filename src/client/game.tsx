import './styles.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { InitResponse, Reveal, Summary } from '../shared/api';
import { formatPoints, isCurrency, type Currency } from '../shared/format';
import { guessVerdict } from '../shared/pricing';
import { Feedback } from './components/Feedback';
import { GuessPad } from './components/GuessPad';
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
  const [reveals, setReveals] = useState<Reveal[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  // True while the answer to the latest round is on screen, before "Next" is pressed.
  const [reviewing, setReviewing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [currency, setCurrency] = useState<Currency>('INR');

  useEffect(() => {
    fetchInit()
      .then((data) => {
        setGame(data);
        setReveals(data.reveals);
        setSummary(data.summary);
        setCurrency(startingCurrency(data.me.currency));
      })
      .catch(() => setFailed(true));
  }, []);

  const index = reviewing ? reveals.length - 1 : reveals.length;
  const nextImage = game?.rounds[index + 1]?.imageUrl;

  // Warm the next photo so the following round appears instantly.
  useEffect(() => {
    if (nextImage) new Image().src = nextImage;
  }, [nextImage]);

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

  const round = game.rounds[index];
  if (!round) {
    return <Results game={game} reveals={reveals} summary={summary} />;
  }

  const guess = async (price: number) => {
    if (busy) return;
    setBusy(true);
    try {
      const result = await sendAnswer({ index, guess: price, currency });
      setReveals((previous) => [...previous, result.reveal]);
      setGame({ ...game, me: result.me });
      if (result.summary) setSummary(result.summary);
      setReviewing(true);
    } catch (error) {
      toast(error instanceof Error ? error.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  const chooseCurrency = (next: Currency) => {
    setCurrency(next);
    try {
      window.localStorage.setItem(CURRENCY_KEY, next);
    } catch {
      // Not being able to remember the choice is fine.
    }
  };

  const score = reveals.reduce((sum, reveal) => sum + reveal.points, 0);
  const current = reviewing ? reveals[index] : undefined;

  return (
    <div className="screen">
      <header className="hud">
        <span className="hud-day num">
          {index + 1} of {game.rounds.length}
        </span>
        <div className="steps" aria-hidden="true">
          {game.rounds.map((item, i) => {
            const done = reveals[i];
            const state = done
              ? `is-${guessVerdict(done.error).tone}`
              : i === index
                ? 'is-now'
                : '';
            return <span key={item.id} className={`step ${state}`} />;
          })}
        </div>
        <span className="num">{formatPoints(score)} pts</span>
      </header>

      <ProductCard key={round.id} round={round} />

      {current ? (
        <Feedback
          key={`feedback-${round.id}`}
          reveal={current}
          isLast={index + 1 >= game.rounds.length}
          onNext={() => setReviewing(false)}
        />
      ) : (
        <GuessPad
          key={`pad-${round.id}`}
          busy={busy}
          showHint={index === 0 && game.me.games === 0}
          currency={currency}
          onCurrency={chooseCurrency}
          onGuess={guess}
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
