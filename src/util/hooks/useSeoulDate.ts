import { useEffect, useState } from 'react';
import { getSeoulDateKey } from '@/util/date';

const SEOUL_OFFSET_MS = 9 * 60 * 60 * 1000;

function getNextSeoulMidnight(now = new Date()): number {
  const [year, month, day] = getSeoulDateKey(now).split('-').map(Number);
  return Date.UTC(year, month - 1, day + 1) - SEOUL_OFFSET_MS;
}

export function useSeoulDate(): string {
  const [seoulDate, setSeoulDate] = useState(() => getSeoulDateKey());

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    const refreshAndSchedule = () => {
      if (timeoutId !== undefined) clearTimeout(timeoutId);

      const now = new Date();
      const currentDate = getSeoulDateKey(now);
      setSeoulDate(currentDate);

      const delay = Math.max(getNextSeoulMidnight(now) - now.getTime() + 20, 0);
      timeoutId = setTimeout(refreshAndSchedule, delay);
    };

    const handleResume = () => {
      if (document.visibilityState === 'visible') refreshAndSchedule();
    };

    refreshAndSchedule();
    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', handleResume);
    window.addEventListener('pageshow', handleResume);

    return () => {
      if (timeoutId !== undefined) clearTimeout(timeoutId);
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('focus', handleResume);
      window.removeEventListener('pageshow', handleResume);
    };
  }, []);

  return seoulDate;
}
