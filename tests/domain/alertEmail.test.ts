import { readFileSync } from 'fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '@/app/api/jobs/alert-email/route';
import { createApplication } from '@/domain/applications/repo';
import { listOpenInbox } from '@/domain/inbox/repo';
import { ingestAlertEmail, parseJobAlertEmail } from '@/domain/jobs/alertEmail';
import { prepareApplicationDraftsStep } from '@/domain/runs/steps';
import { getSettings } from '@/domain/settings/repo';
import { setDb, type Sql } from '@/lib/sql';
import { createTestDb } from '../helpers/testDb';

const jobsdb = readFileSync('tests/fixtures/alerts/jobsdb-1.html', 'utf8');
const jobtopgun = readFileSync('tests/fixtures/alerts/jobtopgun-1.html', 'utf8');

let sql: Sql;
const fetchSpy = vi.fn(async () => new Response('', { status: 404 }));

beforeEach(async () => {
  sql = await createTestDb();
  setDb(sql);
  fetchSpy.mockClear();
  vi.stubGlobal('fetch', fetchSpy);
});

afterEach(() => {
  setDb(null);
  vi.unstubAllGlobals();
});

describe('parseJobAlertEmail', () => {
  it('reads every JobsDB card, skipping the badge and footer links', () => {
    const roles = parseJobAlertEmail(jobsdb, 'jobsdb');
    expect(roles).toHaveLength(12);
    expect(roles[0]).toMatchObject({
      jobTitle: 'Junior Full-Stack Developer (TypeScript / 3D Web)',
      companyName: 'Osseolabs Co., Ltd.',
      location: 'ทุ่งครุ กรุงเทพมหานคร (ไฮบริด)',
      source: 'jobsdb_alert',
      contactMethod: { type: 'portal' },
    });
    expect(roles[10]).toMatchObject({ companyName: 'Hash X', salaryRange: '฿40,000 – ฿60,000 per month' });
  });

  it('reads all 20 JOBTOPGUN cards (the subject says 25, the email shows 20)', () => {
    const roles = parseJobAlertEmail(jobtopgun, 'jobtopgun');
    expect(roles).toHaveLength(20);
    expect(roles[1]).toMatchObject({
      jobTitle: 'Full Stack Developer',
      companyName: 'Metro Machinery Co.,Ltd.',
      location: 'Bangkok',
    });
  });

  it('returns nothing for an empty email or links to another site', () => {
    expect(parseJobAlertEmail('<html></html>', 'jobsdb')).toEqual([]);
    expect(
      parseJobAlertEmail(jobsdb.replaceAll('url.jobsdb.com', 'jobsdb.com.evil.test'), 'jobsdb'),
    ).toEqual([]);
  });
});

describe('ingestAlertEmail', () => {
  it('saves matching jobs once and never touches the network', async () => {
    const first = await ingestAlertEmail(sql, jobsdb, 'jobsdb');
    expect(first.created).toBeGreaterThan(0);
    expect(first.created + first.duplicates + first.ignored).toBe(first.found);
    const second = await ingestAlertEmail(sql, jobsdb, 'jobsdb');
    expect(second).toMatchObject({ created: 0, duplicates: first.created + first.duplicates });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('counts a job already saved from a company page as a duplicate', async () => {
    await createApplication(sql, {
      companyName: 'OSSEOLABS Co., Ltd.',
      jobTitle: 'Junior Full-Stack Developer (TypeScript / 3D Web)',
    });
    expect((await ingestAlertEmail(sql, jobsdb, 'jobsdb')).duplicates).toBe(1);
  });

  it('drafts a letter for a portal job without opening the job board', async () => {
    await createApplication(sql, {
      companyName: 'Portal Co',
      jobTitle: 'Web Developer',
      jobUrl: 'https://url.jobsdb.com/link/1',
      location: 'Bangkok',
      status: 'wishlist',
      contactMethod: { type: 'portal', value: 'https://url.jobsdb.com/link/1' },
    });
    const settings = await getSettings(sql);
    await prepareApplicationDraftsStep.run({ sql, resumed: [], settings, now: new Date() });
    const item = (await listOpenInbox(sql)).find((i) => i.companyName === 'Portal Co');
    expect(item?.kind).toBe('approval');
    expect(item?.payload?.recipientEmail).toBeUndefined();
    expect(fetchSpy.mock.calls.filter((c: unknown[]) => String(c[0]).includes('jobsdb'))).toEqual([]);
  });
});

describe('POST /api/jobs/alert-email', () => {
  const post = (body: unknown) =>
    POST(new Request('http://localhost/api/jobs/alert-email', { method: 'POST', body: JSON.stringify(body) }));

  it('imports a valid email', async () => {
    const res = await post({ source: 'jobtopgun', html: jobtopgun });
    expect(res.status).toBe(200);
    expect(JSON.stringify(await res.json())).toContain('"found":20');
  });

  it.each([
    { source: 'linkedin', html: '' },
    { source: 'jobsdb', html: 5 },
    { source: 'jobsdb', html: 'x'.repeat(1_000_001) },
    null,
  ])('rejects bad input %#', async (body) => {
    expect((await post(body)).status).toBe(400);
  });
});
