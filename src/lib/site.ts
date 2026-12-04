export const SITE = {
  title: 'CJIS Compliance Playbook',
  // Kept free of counts on purpose. This string is the meta description on
  // every page, and a hardcoded total would outlive the data behind it.
  tagline:
    'A working reader for the FBI CJIS Security Policy v6.1: what it covers, who it binds, and which controls are enforceable today.',
  policy: {
    name: 'Criminal Justice Information Services (CJIS) Security Policy',
    version: '6.1',
    published: '2026-06-25',
    pages: 473,
    pdf: 'https://le.fbi.gov/file-repository/cjis_security_policy_v6-1_20260625.pdf',
    resourceCenter: 'https://le.fbi.gov/cjis-division/cjis-security-policy-resource-center',
    publisher: 'U.S. Department of Justice, FBI, CJIS Division',
  },
  repo: 'https://github.com/SSHounaks/CJIS-Compliance-Playbook',
  /** The zero-cycle window for Priority 2 to 4 controls, from §1.4. */
  zeroCycle: { start: '2024-10-01', end: '2027-09-30' },
} as const;

/**
 * Prefix an internal path with the configured base. Astro does not rewrite
 * href attributes, so every internal link must go through this.
 */
export function href(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}` || '/';
}

/**
 * Link to a page of the source document in the in-site viewer.
 *
 * Citations used to point at le.fbi.gov with a #page= fragment, which depended
 * on the reader's PDF plugin honouring it and took them off the site. The
 * viewer at /source renders the same document and is addressable by page.
 * The official copy stays linked from the viewer itself.
 */
export function pdfPage(page: number): string {
  return href(`/source?page=${page}`);
}

/**
 * Link to a named destination: a section mark, control id, appendix or
 * Security Addendum clause. Resolved against src/data/locator.json.
 */
export function pdfRef(ref: string): string {
  return href(`/source?ref=${encodeURIComponent(ref)}`);
}

/**
 * The status vocabulary. Fixed meanings, never used decoratively.
 * DESIGN.md §4.
 */
export type StatusTone = 'inforce' | 'zerocycle' | 'advisory' | 'caution' | 'neutral';

export const ENFORCEMENT: Record<
  string,
  {
    label: string;
    plain: string;
    short: string;
    detail: string;
    /** The same fact without the marking vocabulary, for Normal mode. */
    plainDetail: string;
    tone: StatusTone;
  }
> = {
  existing: {
    label: 'In force',
    plain: 'Required now',
    short: 'Existing',
    detail: 'Carried forward from v5.9. Sanctionable today.',
    plainDetail: 'This one already applies to you.',
    tone: 'inforce',
  },
  p1: {
    label: 'In force',
    plain: 'Required now',
    short: 'Priority 1',
    detail: 'Priority 1. Sanctionable today.',
    plainDetail: 'This one already applies to you.',
    tone: 'inforce',
  },
  p2: {
    label: 'Zero-cycle',
    plain: 'Required from Oct 2027',
    short: 'Priority 2',
    detail: `Priority 2. A real requirement, not sanctionable until ${SITE.zeroCycle.end}.`,
    plainDetail: 'A real rule, but nobody is penalised for missing it until October 2027.',
    tone: 'zerocycle',
  },
  p3: {
    label: 'Zero-cycle',
    plain: 'Required from Oct 2027',
    short: 'Priority 3',
    detail: `Priority 3. A real requirement, not sanctionable until ${SITE.zeroCycle.end}.`,
    plainDetail: 'A real rule, but nobody is penalised for missing it until October 2027.',
    tone: 'zerocycle',
  },
  p4: {
    label: 'Zero-cycle',
    plain: 'Required from Oct 2027',
    short: 'Priority 4',
    detail: `Priority 4. A real requirement, not sanctionable until ${SITE.zeroCycle.end}.`,
    plainDetail: 'A real rule, but nobody is penalised for missing it until October 2027.',
    tone: 'zerocycle',
  },
  'non-normative': {
    label: 'Advisory',
    plain: 'Advice, not required',
    short: 'Advisory',
    detail: 'Guidance, not a requirement. Appendix G.',
    plainDetail: 'Advice that someone collected. Nobody can hold you to it.',
    tone: 'advisory',
  },
  definitional: {
    label: 'Definitional',
    plain: 'Sets what words mean',
    short: 'Definitional',
    // Appendix A states no requirements, but it fixes the meaning of terms the
    // requirements are written in, so it binds indirectly. Neither "in force"
    // nor "advisory" is honest about that.
    detail: 'States no requirement of its own, but fixes the meaning of terms every requirement uses.',
    plainDetail: 'Asks nothing of you. It sets what the words in the rules mean.',
    tone: 'neutral',
  },
  mixed: {
    label: 'Mixed',
    plain: 'Some now, some from 2027',
    short: 'Mixed',
    detail: 'Contains controls at several priority levels. Check each control.',
    plainDetail: 'Some of the rules here apply now and some do not. Check each one.',
    tone: 'neutral',
  },
};

export const PART_META: Record<string, { label: string; blurb: string }> = {
  shell: {
    label: 'Policy shell',
    blurb: 'Purpose, scope, roles, and the definitions everything else rests on.',
  },
  family: {
    label: 'Control families',
    blurb: 'The 18 NIST SP 800-53 families that §5 is built from.',
  },
  'policy-area': {
    label: 'Policy areas',
    blurb: 'Themed areas that cut across families.',
  },
  appendix: {
    label: 'Appendices',
    blurb: 'Terms, agreements, topologies, best practices, and the Security Addendum.',
  },
};

/** Tailwind class fragments per status tone, so components stay consistent. */
export const TONE_CLASS: Record<StatusTone, { bar: string; text: string; wash: string }> = {
  inforce: {
    bar: 'bg-[var(--inforce)]',
    text: 'text-[var(--inforce)]',
    wash: 'bg-[var(--inforce-wash)]',
  },
  zerocycle: {
    bar: 'bg-[var(--zerocycle)]',
    text: 'text-[var(--zerocycle)]',
    wash: 'bg-[var(--zerocycle-wash)]',
  },
  advisory: {
    bar: 'bg-[var(--advisory)]',
    text: 'text-[var(--advisory)]',
    wash: 'bg-[var(--advisory-wash)]',
  },
  caution: {
    bar: 'bg-[var(--caution)]',
    text: 'text-[var(--caution)]',
    wash: 'bg-[var(--caution-wash)]',
  },
  neutral: {
    bar: 'bg-[var(--text-subtlest)]',
    text: 'text-[var(--text-subtle)]',
    wash: 'bg-[var(--surface-sunken)]',
  },
};
