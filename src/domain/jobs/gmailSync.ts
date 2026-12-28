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
