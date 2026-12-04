/**
 * Plain forms of the document's own names, for Normal mode.
 *
 * The authored title carries the document's apparatus: a family code in
 * brackets, or an appendix letter. Both are addresses into a 473-page
 * instrument, and neither means anything to a reader who has never opened it.
 * Legal mode keeps the authored string exactly as written; Normal mode gets
 * these.
 *
 * Derived rather than authored, so a new module cannot forget to supply one.
 * `verify` asserts every derived title is non-empty and free of apparatus.
 */

/**
 * A trailing acronym badge: "(AC)", "(CSO)", "(NCJA)".
 *
 * Deliberately restricted to upper case. A parenthetical in a control name is
 * usually load-bearing, and stripping it would merge controls that the policy
 * keeps apart: IA-2 "(Organizational Users)" against IA-8 "(Non-Organizational
 * Users)", or SC-20 "(Authoritative Source)" against SC-21 "(Recursive Or
 * Caching Resolver)". An all-caps badge never carries meaning of that kind.
 */
const ACRONYM_BADGE = /\s*\([A-Z0-9][A-Z0-9 /&-]{0,14}\)\s*$/;

/** An appendix address: "Appendix H: ", "Appendices E and F: ". */
const APPENDIX_PREFIX = /^Append(?:ix|ices)\s+[A-Z](?:\s*(?:and|,)\s*[A-Z])*\s*:\s*/;

/** Drop a trailing acronym badge. Used for control and section names. */
export function stripAcronym(label: string): string {
  return label.replace(ACRONYM_BADGE, '').trim();
}

/** The Normal-mode heading for a module. */
export function plainTitle(title: string): string {
  const stripped = stripAcronym(title).replace(APPENDIX_PREFIX, '').trim();
  // An appendix subtitle was written to follow a colon, so it starts lower
  // case. Promoting the first letter is the only edit; the rest of the sentence
  // keeps whatever casing the author chose.
  return stripped.charAt(0).toUpperCase() + stripped.slice(1);
}
