import { describe, expect, it } from 'vitest';
import { appIsOpen, nextDateIn, reminderLabel, runDaily, type SyncState } from '@/domain/jobs/gmailSync';

describe('runDaily', () => {
  it('runs once a day and continues after the last finished email', async () => {
    const state: SyncState = {};
    const seen: number[] = [];
    const work = async (uid: number) => void seen.push(uid);
    expect(await runDaily(state, 'alerts', '2026-12-29', 50, work)).toBe(true);
    expect(await runDaily(state, 'alerts', '2026-12-29', 60, work)).toBe(false);
    expect(await runDaily(state, 'alerts', '2026-12-30', 70, work)).toBe(true);
    expect(seen).toEqual([0, 50]);
  });

  it('keeps the old position when the work fails', async () => {
    const state: SyncState = { alerts: { date: '2026-12-28', uid: 50 } };
    const fail = async () => { throw new Error('offline'); };
    await expect(runDaily(state, 'alerts', '2026-12-29', 60, fail)).rejects.toThrow('offline');
    expect(state.alerts).toEqual({ date: '2026-12-28', uid: 50 });
  });
});

describe('appIsOpen', () => {
  it('sees this app and its MCP server, not other projects or this script', () => {
    const root = 'node C:\\save\\Projects\\';
    expect(appIsOpen(`${root}job-hunting\\node_modules\\next\\dist\\bin\\next dev`)).toBe(true);
    expect(appIsOpen(`${root}job-hunting\\node_modules\\tsx\\dist\\cli.mjs src/mcp/main.ts`)).toBe(true);
    expect(appIsOpen(`${root}finance-tracker\\node_modules\\next\\dist\\bin\\next start`)).toBe(false);
    expect(appIsOpen(`${root}job-hunting\\node_modules\\tsx\\dist\\cli.mjs scripts/gmail-sync.ts`)).toBe(false);
  });
});

describe('nextDateIn', () => {
  const sent = '2026-08-28';
  it.each([
    ['กรุณาทำแบบทดสอบภายใน 4 กันยายน 2569', '2026-09-04'],
    ['สัมภาษณ์งานในวันที่ 07/09/2569 เวลา 14.00 น.', '2026-09-07'],
    ['นัดวันที่ 1 ก.ย. 2569', '2026-09-01'],
    ['Invitation: Interview @ Thu Sep 3, 2026 2:30pm - 3pm', '2026-09-03'],
    ['Submit by 2nd September', '2026-09-02'],
    ['You are given 5 days (starting from today)', '2026-09-02'],
    ['Complete the assessment (2 days left)', '2026-08-30'],
    ['Please reply within 48 hours', '2026-08-30'],
    ['On Fri, 28 Aug 2026 HR wrote: hello', undefined],
    ['Copyright 2026, call 02-123-4567, posted 25/05/2017, 31/02/2026', undefined],
  ])('%s', (text, expected) => {
    expect(nextDateIn(text, sent, sent)).toBe(expected);
  });

  it('reads a date without a year across New Year', () => {
    expect(nextDateIn('Submit by 5 January', '2026-12-29', '2026-12-29')).toBe('2027-01-05');
  });

  it('moves on to the next date once the first is over', () => {
    const text = 'Test by 1 September 2026, interview on 8 September 2026';
    expect(nextDateIn(text, sent, '2026-09-01')).toBe('2026-09-01');
    expect(nextDateIn(text, sent, '2026-09-02')).toBe('2026-09-08');
    expect(nextDateIn(text, sent, '2026-09-09')).toBe('2026-09-08');
  });
});

describe('reminderLabel', () => {
  it('counts down, then stops after the date', () => {
    const at = (today: string) => reminderLabel('2026-09-04', '2026-08-28', today);
    expect(at('2026-08-30')).toBe('2026-09-04 in 5 days');
    expect(at('2026-09-03')).toBe('2026-09-04 TOMORROW');
    expect(at('2026-09-04')).toBe('2026-09-04 TODAY');
    expect(at('2026-09-05')).toBeNull();
  });

  it('repeats an email without a date for a week', () => {
    expect(reminderLabel(undefined, '2026-08-28', '2026-09-04')).toBe('NO DATE FOUND');
    expect(reminderLabel(undefined, '2026-08-28', '2026-09-05')).toBeNull();
  });
});
