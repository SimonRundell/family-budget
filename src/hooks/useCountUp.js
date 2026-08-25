import { useEffect, useRef, useState } from 'react';

/**
 * Animates a numeric value counting up from 0 whenever the target changes.
 * @param {number} target
 * @param {number} [durationMs]
 * @returns {number}
 */
export function useCountUp(target, durationMs = 700) {
  const [value, setValue] = useState(0);
  const frameRef = useRef(null);

  useEffect(() => {
    const start = performance.now();
    const to = Number.isFinite(target) ? target : 0;

    function tick(now) {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(to * eased);
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      }
    }

    frameRef.current = requestAnimationFrame(tick);
    // Backstop for backgrounded/throttled tabs where rAF may be paused: guarantees
    // the true value lands even if the animation frames never fire.
    const settleTimer = setTimeout(() => setValue(to), durationMs + 100);

    return () => {
      cancelAnimationFrame(frameRef.current);
      clearTimeout(settleTimer);
    };
  }, [target, durationMs]);

  return value;
}
