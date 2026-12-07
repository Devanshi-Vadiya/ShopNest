export interface DateRange {
  start: Date;
  end: Date;
}

export function getTodayRange(now = new Date()): DateRange {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return { start, end: now };
}

export function getYesterdayRange(now = new Date()): DateRange {
  const end = new Date(now);
  end.setHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setDate(start.getDate() - 1);
  return { start, end };
}

export function getThisWeekRange(now = new Date()): DateRange {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  // Monday as start of week (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
  const day = start.getDay();
  const diffToMonday = day === 0 ? 6 : day - 1;
  start.setDate(start.getDate() - diffToMonday);
  return { start, end: now };
}

export function getLastWeekRange(now = new Date()): DateRange {
  const thisWeek = getThisWeekRange(now);
  const end = new Date(thisWeek.start);
  const start = new Date(end);
  start.setDate(start.getDate() - 7);
  return { start, end };
}
