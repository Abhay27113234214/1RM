import { useEffect, useState } from 'react';
import { fmtClock } from '../utils/workoutMetadata';

/**
 * Live workout elapsed-time hook.
 * Computes elapsed time from `startedAt` on a 1s interval so tab throttling
 * never drifts the clock.
 */
export function useWorkoutTimer(startedAt) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, [startedAt]);

  const elapsedMs = Math.max(0, now - (startedAt || now));
  return {
    elapsedMs,
    formattedTime: fmtClock(elapsedMs),
  };
}
