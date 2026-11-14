import { useCallback, useEffect, useState } from 'react';
import {
  CURRENCIES,
  groupDigits,
  inWords,
  type Currency,
} from '../../shared/format';

const MAX_DIGITS = 9;
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '00', '0', 'back'];
const CURRENCY_ORDER: Currency[] = ['INR', 'USD'];

type GuessPadProps = {
  busy: boolean;
  /** Shown on the very first round only, in place of a tutorial. */
  showHint: boolean;
  currency: Currency;
  onCurrency: (currency: Currency) => void;
  onGuess: (price: number) => void;
};

/**
 * An on-screen number pad. It keeps the phone keyboard closed, so the product stays in view,
 * and it also listens to a real keyboard on desktop.
 */
export const GuessPad = ({
  busy,
  showHint,
  currency,
  onCurrency,
  onGuess,
}: GuessPadProps) => {
  const [digits, setDigits] = useState('');
  const value = digits ? Number(digits) : 0;

  const press = useCallback((key: string) => {
    setDigits((current) => {
      if (key === 'back') return current.slice(0, -1);
      const next = (current + key).replace(/^0+/, '');
      return next.length > MAX_DIGITS ? current : next;
    });
  }, []);

  const submit = useCallback(() => {
    if (!busy && value > 0) onGuess(value);
  }, [busy, value, onGuess]);

  // A number typed in rupees means something else in dollars, so switching starts over.
  const switchTo = (next: Currency) => {
    if (next === currency) return;
    setDigits('');
    onCurrency(next);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (/^\d$/.test(event.key)) press(event.key);
      else if (event.key === 'Backspace') press('back');
      else if (event.key === 'Enter') submit();
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press, submit]);

  const words = inWords(value, currency);

  return (
    <div className="pad">
      {showHint && (
        <p className="hint">
          Guess in rupees or dollars. The closer you are, the more you score.
        </p>
      )}
      <div className="readout">
        <div className="currency" role="group" aria-label="Currency">
          {CURRENCY_ORDER.map((option) => (
            <button
              key={option}
              type="button"
              className="currency-option"
              aria-pressed={option === currency}
              aria-label={`Guess in ${CURRENCIES[option].name}`}
              disabled={busy}
              onClick={() => switchTo(option)}
            >
              {CURRENCIES[option].symbol}
            </button>
          ))}
        </div>
        <div className="readout-text" aria-live="polite">
          {digits ? (
            <>
              <span className="readout-value num">
                {groupDigits(value, currency)}
              </span>
              {words && <span className="readout-words">{words}</span>}
            </>
          ) : (
            <span className="readout-value is-empty">
              Price in {CURRENCIES[currency].name}?
            </span>
          )}
        </div>
      </div>
      <div className="keys">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            className={`key num ${key === 'back' || key === '00' ? 'key-soft' : ''}`}
            disabled={busy}
            aria-label={key === 'back' ? 'Delete last digit' : key}
            onClick={() => press(key)}
          >
            {key === 'back' ? '⌫' : key}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="btn btn-primary"
        disabled={busy || value === 0}
        onClick={submit}
      >
        {busy ? 'Checking…' : 'Lock it in'}
      </button>
    </div>
  );
};
