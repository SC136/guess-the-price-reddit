import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  formatPrice,
  fromRupees,
  inWords,
  isCurrency,
} from '../src/shared/format.ts';
import { generateOptions } from '../src/shared/options.ts';
import {
  guessVerdict,
  rankFor,
  scoreGuess,
  squareFor,
  validGuess,
} from '../src/shared/pricing.ts';

test('a perfect guess scores the maximum', () => {
  assert.deepEqual(scoreGuess(1080, 1080), {
    points: 1000,
    error: 0,
    direction: 'exact',
  });
});

test('score falls off steeply and bottoms out at zero', () => {
  assert.equal(scoreGuess(1100, 1000).points, 810);
  assert.equal(scoreGuess(500, 1000).points, 250);
  assert.equal(scoreGuess(2000, 1000).points, 0);
  assert.equal(scoreGuess(9000, 1000).points, 0);
  assert.equal(scoreGuess(900, 1000).direction, 'low');
  assert.equal(scoreGuess(1100, 1000).direction, 'high');
});

test('verdicts, squares and ranks follow the error', () => {
  assert.equal(guessVerdict(0.01).title, 'Spot on!');
  assert.equal(guessVerdict(0.9).tone, 'bad');
  assert.equal(squareFor(0.05), '🟩');
  assert.equal(squareFor(0.3), '🟨');
  assert.equal(squareFor(0.8), '🟥');
  assert.equal(rankFor(0.8), 'Retail wizard');
  assert.equal(rankFor(0), 'Price check needed');
});

test('only whole positive rupee amounts are valid guesses', () => {
  assert.equal(validGuess(1299), 1299);
  assert.equal(validGuess(0), null);
  assert.equal(validGuess(12.5), null);
  assert.equal(validGuess('1299'), null);
  assert.equal(validGuess(1e12), null);
});

test('prices use Indian grouping and plain-word sizes', () => {
  assert.equal(formatPrice(129999), '₹1,29,999');
  assert.equal(inWords(450000), '4.5 lakh');
  assert.equal(inWords(5089000), '50.9 lakh');
  assert.equal(inWords(12500), '12.5 thousand');
  assert.equal(inWords(20000000), '2 crore');
  assert.equal(inWords(999), '');
});

test('dollar mode converts, formats and scores on the same scale', () => {
  assert.equal(fromRupees(449900, 'USD', 94), 4786);
  assert.equal(fromRupees(449900, 'INR', 94), 449900);
  assert.equal(fromRupees(40, 'USD', 94), 1);
  assert.equal(formatPrice(4786, 'USD'), '$4,786');
  assert.equal(inWords(54138, 'USD'), '54.1 thousand');
  assert.equal(inWords(2500000, 'USD'), '2.5 million');
  assert.equal(isCurrency('USD'), true);
  assert.equal(isCurrency('EUR'), false);
  // Being 10% over earns the same points whichever currency you guess in.
  const dollars = fromRupees(449900, 'USD', 94);
  assert.equal(
    scoreGuess(Math.round(dollars * 1.1), dollars).points,
    scoreGuess(494890, 449900).points
  );
});

test('pick-the-price choices: four distinct prices including the real one, same every time', () => {
  const again = (seed: number) => {
    let s = seed;
    return () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
  };
  for (const actual of [1080, 2099, 49999, 449900, 4786, 11]) {
    const options = generateOptions(actual, 4, again(7));
    assert.equal(options.length, 4);
    assert.ok(
      options.includes(actual),
      `${actual} should be among the choices`
    );
    assert.equal(new Set(options).size, 4);
    assert.deepEqual(generateOptions(actual, 4, again(7)), options);
  }
});

test("pick-the-price choices keep the real price's style", () => {
  const options = generateOptions(449900, 4, () => 0.5);
  // A price ending in 900 should not stand out: every choice ends in 900 or 0.
  for (const option of options) {
    assert.ok(
      option % 100 === 0 || option % 100 === 900 || option % 10 === 0,
      `${option}`
    );
  }
});
