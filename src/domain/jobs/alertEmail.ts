import { createHash } from 'crypto';
import * as cheerio from 'cheerio';
import type { Sql } from '@/lib/sql';
import {
  classifyRoleStatus,
  saveDiscoveredRole,
  type DiscoveredRole,
} from '@/domain/companies/discover';
import { locationTier } from '@/domain/scoring/fit';

export const ALERT_SOURCES = ['jobsdb', 'jobtopgun'] as const;
export type AlertSource = (typeof ALERT_SOURCES)[number];

const LINK_HOST: Record<AlertSource, string> = {
  jobsdb: 'jobsdb.com',
  jobtopgun: 'jobtopgun.com',
};

/** JobsDB's "strong applicant" badge, which sits between the company and the location. */
const BADGE_RE = /^โอกาสได้งานสูง/;

function isBoardLink(href: string, source: AlertSource): boolean {
  try {
    const { protocol, hostname } = new URL(href);
    return (
      protocol === 'https:' &&
      (hostname === LINK_HOST[source] || hostname.endsWith(`.${LINK_HOST[source]}`))
    );
  } catch {
    return false;
  }
}

/** Reads the jobs out of an alert email. Never opens a link: the boards forbid scraping. */
export function parseJobAlertEmail(html: string, source: AlertSource): DiscoveredRole[] {
  const $ = cheerio.load(html);
  $('style, script').remove();
  const roles: DiscoveredRole[] = [];

  $('a[href]').each((_, a) => {
    const jobUrl = $(a).attr('href') ?? '';
    if (!isBoardLink(jobUrl, source)) return;
    // JobsDB wraps the whole card in the link; JOBTOPGUN links the title inside a small table.
    const card = source === 'jobsdb' ? $(a) : $(a).closest('table');
    if (source === 'jobtopgun' && card.find('a').length !== 1) return;
    const [jobTitle, companyName, location, ...rest] = card
      .find('*')
      .toArray()
      .filter((el) => $(el).children().length === 0)
      .map((el) => $(el).text().replace(/\s+/g, ' ').trim())
      .filter((text) => text && !BADGE_RE.test(text));
    if (!jobTitle || !companyName || !location) return;

    // Links are per-email tracking links, so company + title is the only stable id.
    const key = `${companyName}|${jobTitle}`.toLowerCase();
    roles.push({
      companyName,
      jobTitle,
      jobUrl,
      location,
      salaryRange: rest.find((text) => text.includes('฿')),
      source: `${source}_alert`,
      externalId: `${source}-alert-${createHash('sha256').update(key).digest('hex')}`,
      jobDescription: rest.join('\n'),
      requirements: [],
      contactMethod: { type: 'portal', value: jobUrl },
    });
  });
  return roles;
}

/** Saves the matching Thailand jobs. `ignored` are roles or places the owner does not look for. */
export async function ingestAlertEmail(sql: Sql, html: string, source: AlertSource) {
  const roles = parseJobAlertEmail(html, source);
  const counts = { found: roles.length, created: 0, duplicates: 0, ignored: 0 };
  for (const role of roles) {
    const status = classifyRoleStatus(role.jobTitle, role.location, role.jobDescription);
    if (status === 'ignore' || locationTier(role.location) !== 0) counts.ignored += 1;
    else if ((await saveDiscoveredRole(sql, role, status)) === 'created') counts.created += 1;
    else counts.duplicates += 1;
  }
  return counts;
}
