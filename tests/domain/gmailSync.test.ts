import { describe, expect, it } from 'vitest';
import { appIsOpen, runDaily, type SyncState } from '@/domain/jobs/gmailSync';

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
