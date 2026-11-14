import { useEffect, useState } from 'react';

const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Eases a number up from 0 to `target`. Skipped when the player prefers reduced motion. */
export const useCountUp = (target: number, durationMs = 700): number => {
  const [value, setValue] = useState(() =>
    prefersReducedMotion() ? target : 0
  );

  useEffect(() => {
    if (target === 0 || prefersReducedMotion()) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return value;
};

const pad = (n: number): string => String(n).padStart(2, '0');

/** Time left until the next game, which unlocks at midnight UTC. */
export const useCountdown = (): string => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = Math.max(0, 86_400_000 - (now % 86_400_000));
  const seconds = Math.floor(left / 1000);
  return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
};
