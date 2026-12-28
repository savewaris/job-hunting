/**
 * Reads new Gmail messages once a day, read-only: job alerts become jobs, and the subjects of
 * interview and test emails go to Discord. Safe to run every hour; a finished part waits for tomorrow.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';
import { ingestAlertEmail, type AlertSource } from '../src/domain/jobs/alertEmail';
import { appIsOpen, REPLY_QUERY, runDaily, type SyncState } from '../src/domain/jobs/gmailSync';
import { getDb } from '../src/lib/sql';
import { loadEnv } from './loadEnv';

loadEnv();

const STATE_FILE = path.resolve('.agents/gmail-sync.json');
/** The checkout whose poller posts queued reports to Discord. */
const NOTIFIER = 'C:/.worktrees/intake-runner';
const ALERT_SENDERS: Record<AlertSource, string> = {
  jobsdb: 'noreply@e.jobsdb.com',
  jobtopgun: 'jobs-noreply@jsk.jobtopgun.com',
};
const PER_MESSAGE = 6; // Discord cuts a field at 1024 characters
const OFFLINE = /ENOTFOUND|EAI_AGAIN|ETIMEDOUT|ECONN|ENETUNREACH|EHOSTUNREACH/;

const today = new Date().toLocaleDateString('sv');

function readState(): SyncState {
  try {
    return JSON.parse(readFileSync(STATE_FILE, 'utf8')) as SyncState;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return {};
    throw err;
  }
}

function saveState(state: SyncState): void {
  mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

async function notify(title: string, evidence: string[] = []): Promise<void> {
  const { writeReport } = await import(
    pathToFileURL(`${NOTIFIER}/scripts/work-report/report.mjs`).href
  );
  writeReport(
    { kind: 'waiting', provider: 'Gmail', repo: 'job-hunting', title, evidence },
    `${NOTIFIER}/.agents/state/work-reports`,
  );
}

async function find(mail: ImapFlow, query: string, afterUid: number): Promise<number[]> {
  const gmraw = afterUid ? query : `${query} newer_than:14d`;
  const uids = await mail.search({ gmraw }, { uid: true });
  if (!uids) throw new Error('Gmail search failed');
  return uids.filter((uid) => uid > afterUid);
}

async function sendReplies(mail: ImapFlow, afterUid: number): Promise<void> {
  const uids = await find(mail, REPLY_QUERY, afterUid);
  const lines: string[] = [];
  if (uids.length) {
    for await (const { envelope } of mail.fetch(uids, { envelope: true }, { uid: true })) {
      const from = envelope?.from?.[0];
      const day = envelope?.date ? new Date(envelope.date).toLocaleDateString('sv') : '';
      lines.push(
        `${day} ${(from?.name || from?.address || '').slice(0, 40)}: ${(envelope?.subject ?? '').slice(0, 100)}`,
      );
    }
  }
  for (let i = 0; i < lines.length; i += PER_MESSAGE) {
    await notify('Possible interview or test email: check your Gmail', lines.slice(i, i + PER_MESSAGE));
  }
  console.log(`interview or test emails: ${lines.length}`);
}

async function saveAlerts(mail: ImapFlow, afterUid: number): Promise<void> {
  for (const source of Object.keys(ALERT_SENDERS) as AlertSource[]) {
    const total = { found: 0, created: 0, duplicates: 0, ignored: 0 };
    for (const uid of await find(mail, `from:${ALERT_SENDERS[source]}`, afterUid)) {
      const message = await mail.fetchOne(uid, { source: true }, { uid: true });
      if (!message || !message.source) continue;
      const { html } = await simpleParser(message.source);
      if (!html) continue;
      const counts = await ingestAlertEmail(getDb(), html, source);
      for (const key of Object.keys(total) as (keyof typeof total)[]) total[key] += counts[key];
    }
    console.log(source, JSON.stringify(total));
  }
}

function runningNodeCommands(): string {
  return execFileSync(
    'powershell.exe',
    ['-NoProfile', '-Command', `Get-CimInstance Win32_Process -Filter "Name='node.exe'" | % CommandLine`],
    { encoding: 'utf8', windowsHide: true },
  );
}

async function sync(state: SyncState): Promise<void> {
  if (state.replies?.date === today && state.alerts?.date === today) return;
  const { EMAIL_USER: user, EMAIL_APP_PASSWORD: pass } = process.env;
  if (!user || !pass) throw new Error('EMAIL_USER or EMAIL_APP_PASSWORD is not set');
  const mail = new ImapFlow({
    host: 'imap.gmail.com', port: 993, secure: true, auth: { user, pass }, logger: false,
  });
  await mail.connect();
  try {
    const { uidNext } = await mail.mailboxOpen('INBOX', { readOnly: true });
    const newest = uidNext - 1;
    if (await runDaily(state, 'replies', today, newest, (uid) => sendReplies(mail, uid))) saveState(state);
    if (appIsOpen(runningNodeCommands())) {
      console.log('job-hunting is open, so job alerts wait for the next run');
    } else if (await runDaily(state, 'alerts', today, newest, (uid) => saveAlerts(mail, uid))) {
      saveState(state);
    }
  } finally {
    mail.close();
  }
}

async function main() {
  const state = readState();
  try {
    await sync(state);
  } catch (err) {
    const { code, message, authenticationFailed } = err as Error & { code?: string; authenticationFailed?: boolean };
    // Being offline fixes itself on a later run; anything else would hide interview emails silently.
    if (!OFFLINE.test(`${code} ${message}`) && state.failure?.date !== today) {
      await notify(
        authenticationFailed
          ? 'Gmail check failed: Gmail refused the app password'
          : 'Gmail check failed: interview emails may be missed',
      );
      saveState({ ...state, failure: { date: today, uid: 0 } });
    }
    throw err;
  }
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  },
);
