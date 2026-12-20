/**
 * 시간대가 명시되어있지 않은 ISO datetime 문자열을 UTC Date 객체로 파싱합니다.
 * 'Z', '+09:00' 같은 offset이 명시되어있는 datetime은 기존 시각을 유지합니다.
 */
export function parseUtcDate(value: string): Date {
  const normalizedValue = value.trim();
  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalizedValue);

  return new Date(hasTimezone ? normalizedValue : `${normalizedValue}Z`);
}

export function parseIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const [, year, month, day] = match;
  const date = new Date(0);
  date.setFullYear(Number(year), Number(month) - 1, Number(day));
  date.setHours(12, 0, 0, 0);
  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() !== Number(month) - 1 ||
    date.getDate() !== Number(day)
  ) {
    return null;
  }
  return date;
}

export function formatIsoDateForLocale(value: string, locale: string): string {
  const date = parseIsoDate(value);
  return date ? new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(date) : value;
}

export function getSeoulDateKey(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const partByType = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
  return `${partByType.year.padStart(4, '0')}-${partByType.month}-${partByType.day}`;
}

export function isIsoDatePast(value: string, currentSeoulDate = getSeoulDateKey()): boolean {
  return Boolean(parseIsoDate(value)) && value < currentSeoulDate;
}
