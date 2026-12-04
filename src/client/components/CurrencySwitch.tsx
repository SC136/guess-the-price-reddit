import { CURRENCIES, type Currency } from '../../shared/format';

const ORDER: Currency[] = ['INR', 'USD'];

/** The ₹ / $ toggle. It sits beside every price so players always know what they're seeing. */
export const CurrencySwitch = ({
  value,
  disabled,
  onChange,
}: {
  value: Currency;
  disabled: boolean;
  onChange: (currency: Currency) => void;
}) => (
  <div className="currency" role="group" aria-label="Currency">
    {ORDER.map((option) => (
      <button
        key={option}
        type="button"
        className="currency-option"
        aria-pressed={option === value}
        aria-label={`Guess in ${CURRENCIES[option].name}`}
        disabled={disabled}
        onClick={() => onChange(option)}
      >
        {CURRENCIES[option].symbol}
      </button>
    ))}
  </div>
);
