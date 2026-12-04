// "Pick the price" choices: the real price plus three plausible decoys, all in the same style
// (…99, …990, round numbers) so the real one can't be spotted by how it looks.
// Ported from the original Guess the Price web game.

/** Fisher-Yates with the given random source, returning a new array. */
const shuffle = <T>(items: readonly T[], random: () => number): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const a = copy[i];
    const b = copy[j];
    if (a !== undefined && b !== undefined) {
      copy[i] = b;
      copy[j] = a;
    }
  }
  return copy;
};

const MIN_OPTION_GAP = 0.12;
const FACTOR_RANGE = [Math.log(0.4), Math.log(2.5)] as const;
const STEPS = [
  100000, 50000, 25000, 10000, 5000, 2500, 1000, 500, 250, 100, 50, 25, 10, 5,
  1, 0.5, 0.25, 0.1, 0.05, 0.01,
];
const CHARM_OFFSETS = [1, 10, 100];
const CHARM_UNITS = [100000, 10000, 1000, 100, 10];

const toCents = (n: number) => Math.round(n * 100);
const roundCents = (n: number) => Math.round(n * 100) / 100;

/** Snaps a raw number to the same price style as `actual`. */
const priceSnapper = (actual: number): ((value: number) => number) => {
  if (toCents(actual) % 100 === 99) {
    return (v) => roundCents(Math.max(1, Math.round(v)) - 0.01);
  }
  if (Number.isInteger(actual)) {
    for (const offset of CHARM_OFFSETS) {
      const unit = CHARM_UNITS.find(
        (u) => u > offset && u <= actual / 2 && (actual + offset) % u === 0
      );
      if (unit) {
        return (v) => Math.max(unit, Math.round(v / unit) * unit) - offset;
      }
    }
  }
  const smallest = Number.isInteger(actual) ? 1 : 0.01;
  const divides = (step: number) =>
    Math.abs(actual / step - Math.round(actual / step)) < 1e-9;
  const step =
    STEPS.find((s) => s >= smallest && s <= actual / 10 && divides(s)) ??
    smallest;
  return (v) => roundCents(Math.max(step, Math.round(v / step) * step));
};

/** The real price shuffled in with plausible but clearly different decoys. */
export const generateOptions = (
  actual: number,
  count: number,
  random: () => number
): number[] => {
  const snap = priceSnapper(actual);
  const options = [actual];
  const isDistinct = (v: number) =>
    v > 0 &&
    options.every((o) => Math.abs(v - o) / Math.min(v, o) >= MIN_OPTION_GAP);

  for (let tries = 0; options.length < count && tries < 500; tries++) {
    const factor = Math.exp(
      FACTOR_RANGE[0] + random() * (FACTOR_RANGE[1] - FACTOR_RANGE[0])
    );
    const candidate = snap(actual * factor);
    if (isDistinct(candidate)) options.push(candidate);
  }
  // Safety net for odd inputs: march upwards until there are enough choices.
  for (let factor = 2; options.length < count; factor *= 1.5) {
    const candidate = snap(actual * factor);
    if (isDistinct(candidate)) options.push(candidate);
  }
  return shuffle(options, random);
};
