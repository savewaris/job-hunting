import { getMasterProfile } from '@/domain/profile';
import type { MasterProfile } from '@/types/profile';

// Thai terms sit outside the \b groups: JS \b is ASCII-only and never matches next to Thai script.
export const ROLE_MATCH_RE =
  /\b(full[- ]?stack|front[- ]?end|back[- ]?end|software engineer|software architect|solutions architect|web developer|react|next\.?js|typescript|node\.?js|ai engineer|application engineer|product engineer|developer|programmer)\b|นักพัฒนา|โปรแกรมเมอร์|วิศวกรซอฟต์แวร์/i;
export const SENIOR_MAYBE_RE =
  /\b(senior|staff|principal|lead|manager|director|head of|vp|architect|5\+\s*years|6\+\s*years|7\+\s*years|8\+\s*years)\b|อาวุโส|หัวหน้า|ผู้จัดการ/i;
const JUNIOR_RE = /\b(junior|jr|entry[- ]level|new grad(uate)?s?|fresh grad(uate)?s?|all levels)\b|จบใหม่/i;
const INTERN_RE = /\b(intern|interns|internship|trainee)\b|ฝึกงาน|สหกิจ/i;
export const BANGKOK_RE = /\b(bangkok|thailand)\b|กรุงเทพ|ประเทศไทย/i;

/** 0 = Bangkok/Thailand (the only tier discovery saves), 1 = anywhere else. */
export function locationTier(location: string): 0 | 1 {
  return BANGKOK_RE.test(location) ? 0 : 1;
}

export interface FitJob {
  jobTitle: string;
  jobDescription?: string | null;
  requirements?: string[] | null;
  location?: string | null;
}

export interface FitResult {
  /** 1 (poor) to 5 (strong). */
  score: number;
  /** How much job text the score rests on, not how good the match is. */
  confidence: 'low' | 'medium' | 'high';
  reasons: string[];
}

// shortcut: substring matching on skill names, so "Go"-style short skills could false-match; swap for token matching if the profile gains such skills.
function hits(text: string, terms: string[]): string[] {
  return terms.filter((t) => t.length >= 3 && text.includes(t.toLowerCase()));
}

/**
 * Deterministic fit score against the Master Profile: role match (0-2) +
 * skill overlap (0-2) + location (0-1), then +1 junior or -2 senior/internship, kept within 1-5.
 */
export function scoreFit(job: FitJob, profile: MasterProfile = getMasterProfile()): FitResult {
  const title = job.jobTitle.toLowerCase();
  const body = `${job.jobDescription ?? ''} ${(job.requirements ?? []).join(' ')}`.toLowerCase();
  const reasons: string[] = [];

  const roleWords = profile.preferences.targetRoles.flatMap((r) =>
    r.toLowerCase().split(/[^a-z]+/).filter((w) => w.length >= 5),
  );
  const roleHits = new Set(roleWords.filter((w) => title.includes(w)));
  const role = ROLE_MATCH_RE.test(title) || roleHits.size >= 2 ? 2 : roleHits.size;
  if (role) reasons.push('title matches a target role');

  const skillHits = hits(`${title} ${body}`, profile.skills);
  const skill = Math.min(2, skillHits.length);
  if (skillHits.length) reasons.push(`skills in posting: ${skillHits.join(', ')}`);

  const loc = (job.location ?? '').toLowerCase();
  const wantsRemote = /remote|anywhere|worldwide/.test(loc);
  const place =
    wantsRemote ||
    locationTier(loc) === 0 ||
    profile.preferences.targetLocations.some((l) => {
      const city = l.toLowerCase().split(/[,(]/)[0].trim();
      return city.length >= 3 && loc.includes(city);
    })
      ? 1
      : 0;
  if (place) reasons.push('location fits preferences');

  let level = 0;
  if (INTERN_RE.test(title)) {
    level = -2;
    reasons.push('internship');
  } else if (SENIOR_MAYBE_RE.test(title)) {
    level = -2;
    reasons.push('senior role');
  } else if (JUNIOR_RE.test(`${title} ${body}`)) {
    level = 1;
    reasons.push('open to juniors');
  }

  const textLen = body.trim().length;
  const reqCount = job.requirements?.length ?? 0;
  const confidence =
    textLen >= 200 || reqCount >= 3 ? 'high' : textLen >= 60 || reqCount > 0 ? 'medium' : 'low';
  if (confidence === 'low') reasons.push('little posting text, score is a rough guess');

  return { score: Math.min(5, Math.max(1, role + skill + place + level)), confidence, reasons };
}
