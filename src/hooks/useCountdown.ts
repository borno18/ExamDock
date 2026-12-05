import { useState, useEffect, useCallback, useRef } from 'react';
import { Exam, CountdownResult } from '../types/exam';
import { calculateCountdown, getNextUpcomingExam } from '../lib/dateUtils';

interface UseCountdownReturn {
  nextExam: Exam | null;
  countdown: CountdownResult | null;
  completedCount: number;
  totalCount: number;
  nowMs: number;
}

export function useCountdown(exams: Exam[]): UseCountdownReturn {
  const [nowMs, setNowMs] = useState<number>(Date.now());
  const timerRef = useRef<number | null>(null);

  // Tick function that updates nowMs based on actual clock time (immune to drift)
  const updateTick = useCallback(() => {
    setNowMs(Date.now());
  }, []);

  useEffect(() => {
    // Immediate initial sync
    updateTick();

    // High precision second timer
    const interval = window.setInterval(updateTick, 1000);
    timerRef.current = interval;

    // Handle system sleep/resume or tab visibility change
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        updateTick();
      }
    };

    // Handle OS resume from sleep
    const handleFocus = () => {
      updateTick();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('pageshow', handleFocus);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('pageshow', handleFocus);
    };
  }, [updateTick]);

  const { nextExam, completedCount, totalCount } = getNextUpcomingExam(exams, nowMs);

  const countdown: CountdownResult | null = nextExam
    ? calculateCountdown(nextExam, nowMs)
    : null;

  return {
    nextExam,
    countdown,
    completedCount,
    totalCount,
    nowMs
  };
}
