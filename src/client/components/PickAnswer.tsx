import { useEffect } from 'react';
import { formatPrice, type Currency } from '../../shared/format';
import { CurrencySwitch } from './CurrencySwitch';

type PickAnswerProps = {
  options: number[];
  currency: Currency;
  busy: boolean;
  /** Shown on the very first round only. */
  showHint: boolean;
  onCurrency: (currency: Currency) => void;
  onPick: (price: number) => void;
};

/** "Pick the price": four choices, one is real. Keys 1 to 4 choose, like the original. */
export const PickAnswer = ({
  options,
  currency,
  busy,
  showHint,
  onCurrency,
  onPick,
}: PickAnswerProps) => {
  useEffect(() => {
    if (busy) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const choice = options[Number(event.key) - 1];
      if (choice === undefined) return;
      event.preventDefault();
      onPick(choice);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, options, onPick]);

  return (
    <div className="pad">
      {showHint && (
        <p className="hint">
          One of these four is the real price. Right pick: 100 points.
        </p>
      )}
      <div className="pick-head">
        <span className="pick-question">What does it cost?</span>
        <CurrencySwitch
          value={currency}
          disabled={busy}
          onChange={onCurrency}
        />
      </div>
      <div className="choices" role="group" aria-label="Price options">
        {options.map((price, i) => (
          <button
            key={`${currency}-${price}`}
            type="button"
            className="choice num"
            disabled={busy}
            onClick={() => onPick(price)}
          >
            <kbd aria-hidden="true">{i + 1}</kbd>
            <span>{formatPrice(price, currency)}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
