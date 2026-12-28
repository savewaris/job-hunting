/** Search used to find employer interview and test emails; newsletters that talk about interviews are left out. */
export const REPLY_QUERY =
  'subject:(interview OR assessment OR "online test" OR "coding test" OR "technical test" OR assignment OR shortlisted OR สัมภาษณ์ OR แบบทดสอบ OR ทดสอบ OR นัดหมาย)' +
  ' -from:(jobsdb.com OR jobtopgun.com OR linkedin.com OR indeed.com OR beehiiv.com OR substack.com OR leetcode.com OR medium.com' +
  ' OR interviewbit.com OR educative.io OR codemia.io OR coddy.tech OR datacamp.com OR facebookmail.com OR techworld-with-nana.com' +
  ' OR hoyoverse.com OR outlier.ai OR gosoftacademy@gosoft.co.th) -subject:"true next gen"';

export type SyncState = Record<string, { date: string; uid: number } | undefined>;

/**
 * Runs one part of the sync at most once a day. `work` gets the last email id it finished;
 * the state moves on only when it succeeds, so a failed or skipped day is caught up later.
 */
export async function runDaily(
  state: SyncState,
  part: string,
  today: string,
  newestUid: number,
  work: (afterUid: number) => Promise<void>,
): Promise<boolean> {
  if (state[part]?.date === today) return false;
  await work(state[part]?.uid ?? 0);
  state[part] = { date: today, uid: newestUid };
  return true;
}

/** The local database allows one program at a time: true when the app or its MCP server is running. */
export function appIsOpen(commandLines: string): boolean {
  return commandLines
    .split(/\r?\n/)
    .some((line) => /job-hunting/i.test(line) && /[\\/]next[\\/]|src[\\/]mcp[\\/]main/i.test(line));
}

const MONTHS: string[][] = [
  ['jan', 'ม.ค', 'มกรา'], ['feb', 'ก.พ', 'กุมภา'], ['mar', 'มี.ค', 'มีนา'], ['apr', 'เม.ย', 'เมษา'],
  ['may', 'พ.ค', 'พฤษภา'], ['jun', 'มิ.ย', 'มิถุนา'], ['jul', 'ก.ค', 'กรกฎา'], ['aug', 'ส.ค', 'สิงหา'],
  ['sep', 'ก.ย', 'กันยา'], ['oct', 'ต.ค', 'ตุลา'], ['nov', 'พ.ย', 'พฤศจิกา'], ['dec', 'ธ.ค', 'ธันวา'],
];
const MONTH = `(${MONTHS.flat().join('|').replace(/\./g, '\\.')})[a-z\\u0e00-\\u0e7f]*\\.?`;
const YEAR = '(?:,?\\s*(?:พ\\.ศ\\.\\s*)?(\\d{4})(?!\\d))?';
const DAY_FIRST = new RegExp(`(?<!\\d)(\\d{1,2})(?:st|nd|rd|th)?(?:\\s+of)?[\\s-]*${MONTH}[\\s-]*${YEAR}`, 'gi');
const MONTH_FIRST = new RegExp(`(?<![a-z])${MONTH}\\s+(\\d{1,2})(?:st|nd|rd|th)?(?![\\d:])${YEAR}`, 'gi');
const SLASHES = /(?<![\d/])(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})(?![\d/])/g;
const ISO = /(?<!\d)(\d{4})-(\d{2})-(\d{2})(?!\d)/g;
const UNIT = '(\\d{1,2})\\s*(?:(?:working|business)\\s+)?(days?|hours?|hrs?|วัน|ชั่วโมง|ชม)';
const WITHIN = new RegExp(`(?:within|in the next|given|ภายใน)\\s*${UNIT}|${UNIT}\\s*(?:left|remaining)`, 'gi');

/**
 * The next date an email mentions, as YYYY-MM-DD: the earliest one after the day it was sent that is
 * not over on `today`, or else the latest one that is over. Reads English and Thai, including Buddhist years.
 */
export function nextDateIn(text: string, sentDay: string, today: string): string | undefined {
  const dates = new Set<string>();
  const add = (year: number, month: number, day: number) => {
    const y = year > 2400 ? year - 543 : year;
    const date = new Date(Date.UTC(y, month - 1, day));
    if (date.getUTCMonth() === month - 1 && date.getUTCDate() === day) dates.add(date.toISOString().slice(0, 10));
  };
  const addNamed = (day: string, name: string, year?: string) => {
    const month = MONTHS.findIndex((names) => names.includes(name.toLowerCase())) + 1;
    const sentYear = Number(sentDay.slice(0, 4));
    // Without a year, a month well before the email's own month means next year.
    const guess = month < Number(sentDay.slice(5, 7)) - 6 ? sentYear + 1 : sentYear;
    add(year ? Number(year) : guess, month, Number(day));
  };
  for (const m of text.matchAll(DAY_FIRST)) addNamed(m[1], m[2], m[3]);
  for (const m of text.matchAll(MONTH_FIRST)) addNamed(m[2], m[1], m[3]);
  for (const m of text.matchAll(ISO)) add(Number(m[1]), Number(m[2]), Number(m[3]));
  for (const m of text.matchAll(SLASHES)) {
    const [a, b, y] = m.slice(1).map(Number);
    const year = y > 99 ? y : y > 59 ? 2500 + y : 2000 + y;
    if (b > 12) add(year, a, b);
    else add(year, b, a); // Thai order: day first
  }
  for (const m of text.matchAll(WITHIN)) {
    const [count, unit] = m[1] ? [m[1], m[2]] : [m[3], m[4]];
    const days = /^(h|ช)/i.test(unit) ? Math.ceil(Number(count) / 24) : Number(count);
    dates.add(new Date(Date.parse(sentDay) + days * 86_400_000).toISOString().slice(0, 10));
  }
  const limit = new Date(Date.parse(sentDay) + 90 * 86_400_000).toISOString().slice(0, 10);
  const later = Array.from(dates).filter((d) => d > sentDay && d <= limit).sort();
  return later.find((d) => d >= today) ?? later.pop();
}

/** Reminder label for one email, or null when its date is over or it has had a week of reminders without one. */
export function reminderLabel(date: string | undefined, sentDay: string, today: string): string | null {
  const daysTo = (d: string) => Math.round((Date.parse(d) - Date.parse(today)) / 86_400_000);
  if (!date) return daysTo(sentDay) >= -7 ? 'NO DATE FOUND' : null;
  const left = daysTo(date);
  // The day the email is first seen, it is shown even when its date is already over.
  if (left < 0) return daysTo(sentDay) >= -1 ? `${date} IS OVER` : null;
  return `${date} ${left === 0 ? 'TODAY' : left === 1 ? 'TOMORROW' : `in ${left} days`}`;
}
