/**
 * The Normal-mode wording for a reference.
 *
 * Shared on purpose. The build plugin inserts this string next to the raw
 * reference, and the layout has to subtract it again when it rebuilds the
 * on-this-page list from the flattened heading text. Two copies of the rule
 * would drift the moment either side changed, and the symptom is a contents
 * line reading "out of §5.20the Policy Area 20: Mobile Devices section".
 */

/** A trailing all-caps acronym badge, e.g. "CJIS Systems Officer (CSO)". */
const ACRONYM_BADGE = /\s*\([A-Z0-9][A-Z0-9 /&-]{0,14}\)\s*$/;

/**
 * @param {string} raw        The reference as written, e.g. "AC-2(5)" or "§1.1".
 * @param {string} entryLabel The document's own name for it.
 * @param {string} before     The text preceding the reference, for sentence case.
 * @returns {string}
 */
export function referenceLabel(raw, entryLabel, before = '') {
  const enhancement = raw.match(/\([0-9a-z]+\)$/)?.[0] ?? '';
  const name = `${entryLabel.replace(ACRONYM_BADGE, '').trim()}${enhancement}`;

  // A control name is a noun and drops straight into the sentence: "AC-2 is
  // five clocks" becomes "Account Management is five clocks".
  if (!raw.startsWith('§')) return name;

  // A section name is a heading, and does not. "§1.1 states the purpose
  // narrowly" would become "Purpose states the purpose narrowly", so a section
  // is named as what it is instead.
  const trimmed = before.trimEnd();
  const opens = trimmed === '' || /[.!?:;]$/.test(trimmed);
  return `${opens ? 'The' : 'the'} ${name} section`;
}
