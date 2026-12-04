import locator from '@/data/locator.json';
import { referenceLabel } from '@/lib/reference-label.mjs';

/**
 * Undo the heading flattening that the reference plugin causes.
 *
 * A heading carrying a reference renders two sibling spans, one per reading
 * mode, and only one is ever visible. Astro derives its `headings` array by
 * flattening a heading's children to text, with no notion of which is showing,
 * so "MA-1: two review triggers" arrives here as
 * "MA-1Policy And Procedures: two review triggers".
 *
 * The join is exact and both sides compute the inserted wording from the same
 * helper, so it can be taken apart again rather than guessed at: wherever a
 * reference is followed immediately by its own Normal-mode wording, drop that
 * wording. The contents list then renders through RefText like everything else
 * and picks up the right half per mode.
 */

const BY_REF = new Map(
  locator.entries.map((e) => [e.ref.toLowerCase().replace(/[§\s]/g, ''), e]),
);

const PATTERN = /(§\d+(?:\.\d+)*|\b[A-Z]{2}-\d+(?:\([0-9a-z]+\))?)/g;

export function ungluedHeading(text: string): string {
  if (!/§\d|[A-Z]{2}-\d/.test(text)) return text;

  let out = '';
  let last = 0;

  for (const m of text.matchAll(PATTERN)) {
    const raw = m[0];
    const enhancement = raw.match(/\([0-9a-z]+\)$/)?.[0] ?? '';
    const base = enhancement ? raw.slice(0, -enhancement.length) : raw;
    const entry = BY_REF.get(base.toLowerCase().replace(/[§\s]/g, ''));
    if (!entry) continue;

    const glued = referenceLabel(raw, entry.label, text.slice(0, m.index));
    const after = m.index + raw.length;
    if (!text.startsWith(glued, after)) continue;

    out += text.slice(last, after);
    last = after + glued.length;
  }

  return last === 0 ? text : out + text.slice(last);
}
