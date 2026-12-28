import { getDb } from '@/lib/sql';
import { fail, ok } from '@/lib/http';
import { ALERT_SOURCES, ingestAlertEmail, type AlertSource } from '@/domain/jobs/alertEmail';

export const dynamic = 'force-dynamic';

const MAX_HTML = 1_000_000;

export async function POST(req: Request) {
  let body: { source?: unknown; html?: unknown } | null;
  try {
    body = await req.json();
  } catch {
    return fail('Invalid JSON body', 400);
  }
  const { source, html } = body ?? {};
  if (!ALERT_SOURCES.includes(source as AlertSource)) {
    return fail(`source must be one of: ${ALERT_SOURCES.join(', ')}`, 400);
  }
  if (typeof html !== 'string' || html.length > MAX_HTML) {
    return fail(`html must be a string of at most ${MAX_HTML} characters`, 400);
  }
  try {
    return ok(await ingestAlertEmail(getDb(), html, source as AlertSource));
  } catch (err) {
    console.error('[jobs:alert-email]', err);
    return fail('Internal error', 500);
  }
}
