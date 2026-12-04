import type { InitResponse, Mode, Reveal } from '../../shared/api';
import { formatPoints } from '../../shared/format';
import { MAX_POINTS, PICK_POINTS, ROUNDS_PER_DAY } from '../../shared/pricing';

type ModeChooserProps = {
  game: InitResponse;
  onPick: (mode: Mode) => void;
};

type Progress = {
  done: number;
  total: number;
  points: number;
  finished: boolean;
};

const progressFor = (reveals: Reveal[], total: number): Progress => ({
  done: reveals.length,
  total,
  points: reveals.reduce((sum, reveal) => sum + reveal.points, 0),
  finished: reveals.length >= total,
});

const statusFor = (
  progress: Progress,
  max: number,
  started: boolean
): string => {
  if (progress.finished)
    return `Done · ${formatPoints(progress.points)} / ${formatPoints(max)}`;
  if (started) return `${progress.done} of ${progress.total} done`;
  return 'Start';
};

const CARDS: {
  mode: Mode;
  title: string;
  blurb: string;
  perRound: number;
}[] = [
  {
    mode: 'pick',
    title: 'Pick the price',
    blurb: 'Four prices, only one is real. 100 points for every right pick.',
    perRound: PICK_POINTS,
  },
  {
    mode: 'exact',
    title: 'Exact guess',
    blurb:
      'Type your own number. The closer you land, the more you score, up to 1,000 a round.',
    perRound: MAX_POINTS,
  },
];

/** The first screen of the game: both ways to play, with progress on each. */
export const ModeChooser = ({ game, onPick }: ModeChooserProps) => {
  const total = ROUNDS_PER_DAY;
  const bothStarted = game.reveals.pick.length + game.reveals.exact.length > 0;

  return (
    <div className="screen">
      <header className="chooser-head">
        <p className="end-kicker">Guess the Price #{game.day.number}</p>
        <h2>Choose how to play</h2>
        <p className="hint">
          {ROUNDS_PER_DAY * 2} real products: {ROUNDS_PER_DAY} for each game.
          Play one or both. Each keeps its own leaderboard.
        </p>
      </header>

      <div className="mode-list">
        {CARDS.map((card) => {
          const reveals = game.reveals[card.mode];
          const progress = progressFor(reveals, total);
          const max = total * card.perRound;
          const started = progress.done > 0;
          const suggested = card.mode === 'pick' && !bothStarted;
          return (
            <button
              key={card.mode}
              type="button"
              className={`mode-card ${progress.finished ? 'is-done' : ''}`}
              onClick={() => onPick(card.mode)}
            >
              <span className="mode-top">
                <span className="mode-title">{card.title}</span>
                {suggested && <span className="mode-tag">Start here</span>}
              </span>
              <span className="mode-blurb">{card.blurb}</span>
              <span className="mode-status num">
                {statusFor(progress, max, started)}
              </span>
              <span className="mode-meta num">
                {formatPoints(game.players[card.mode])} played today
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
