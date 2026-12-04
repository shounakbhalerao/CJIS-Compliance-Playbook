import glossary from '../data/glossary.json' with { type: 'json' };

/**
 * Define the policy's acronyms inline, on first use.
 *
 * CJA, NCJA, CSA, TAC, CHRI and III appear constantly and a reader new to the
 * document stalls on every one. Appendix B defines all of them, so the first
 * occurrence in a module becomes an <abbr> carrying the definition.
 *
 * First occurrence only, which is the ordinary editorial convention. Defining
 * every "CJI" on a page would be noise.
 *
 * Acronyms that collide with something else in our own prose are excluded at
 * the data level via the `autolink` flag: AC is Access Control here, not Agency
 * Coordinator, and SA is System and Services Acquisition.
 */

const AUTO = glossary.filter((g) => g.autolink);
const BY_TERM = new Map(AUTO.map((g) => [g.term, g]));

// Longest first, so BD-ADDR wins over any shorter prefix.
const PATTERN = new RegExp(
  `\\b(${AUTO.map((g) => g.term.replace(/[.*+?^${}()|[\]\\\-]/g, '\\$&'))
    .sort((a, b) => b.length - a.length)
    .join('|')})\\b`,
  'g',
);

/**
 * Never define an acronym inside these.
 *
 * Headings matter as much as the already-marked-up cases: Astro derives both
 * the slug and the on-this-page entry from a heading's flattened text, so a
 * hovercard inside one turns "CHRI is a subset" into
 * "CHRICHRICriminal History Record Information is a subset".
 */
const SKIP_PARENTS = new Set([
  'code',
  'pre',
  'a',
  'abbr',
  'script',
  'style',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
]);

/**
 * The short expansion for Normal mode.
 *
 * Appendix B gives an acronym its expansion directly. Appendix A entries are
 * full definitions and run to paragraphs, so take the leading clause rather
 * than dumping a paragraph into the middle of a sentence.
 */
function expansion(entry) {
  if (entry.kind === 'acronym') return entry.def;
  const first = entry.def.split(/(?<=[a-z])\.\s/)[0];
  return first.length > 110 ? `${first.slice(0, 107).trimEnd()}...` : first;
}

export function satteriGlossary() {
  let used;

  return {
    name: 'cjis-glossary',
    before() {
      // Reset per document so every module defines its own first use.
      used = new Set();
    },
    text(node, ctx) {
      const parent = ctx.parent(node);
      if (parent && SKIP_PARENTS.has(parent.tagName)) return;

      const value = node.value;
      if (!value || !/[A-Z]{2}/.test(value)) return;

      PATTERN.lastIndex = 0;
      const out = [];
      let last = 0;
      let hit = false;

      for (const m of value.matchAll(PATTERN)) {
        const term = m[1];

        // "Criminal Justice Agencies (CJA)" already defines the term in the
        // prose, so expanding it there would read "(Criminal Justice Agency)"
        // directly after the words it stands for. Leave it: the reference
        // plugin hides the whole badge in Normal mode, and the reader has
        // still been told, so this does not use up the first-use slot.
        if (value[m.index - 1] === '(' && value[m.index + term.length] === ')') continue;

        if (used.has(term)) continue;
        const entry = BY_TERM.get(term);
        if (!entry) continue;

        used.add(term);
        hit = true;

        if (m.index > last) out.push({ type: 'text', value: value.slice(last, m.index) });
        out.push({
          type: 'element',
          tagName: 'abbr',
          properties: {
            className: ['gloss'],
            tabIndex: 0,
            // Native tooltip as the no-CSS, no-JS fallback.
            title: `${term}: ${entry.def}`,
          },
          children: [
            // Normal mode shows the name *instead of* the acronym, not beside
            // it. "CJI (Criminal Justice Information)" asks the reader to hold
            // two labels for one thing and parse a bracket mid-sentence; the
            // expansion on its own just reads. Legal mode keeps the acronym,
            // because that is what the document says.
            {
              type: 'element',
              tagName: 'span',
              properties: { className: ['only-legal'] },
              children: [{ type: 'text', value: term }],
            },
            {
              type: 'element',
              tagName: 'span',
              properties: { className: ['only-normal'] },
              children: [{ type: 'text', value: expansion(entry) }],
            },
            {
              type: 'element',
              tagName: 'span',
              properties: { className: ['gloss-card'], role: 'tooltip' },
              children: [
                {
                  type: 'element',
                  tagName: 'span',
                  properties: { className: ['gloss-term'] },
                  children: [{ type: 'text', value: term }],
                },
                { type: 'text', value: entry.def },
              ],
            },
          ],
        });
        last = m.index + term.length;
      }

      if (!hit) return;
      if (last < value.length) out.push({ type: 'text', value: value.slice(last) });
      ctx.replaceNode(node, out);
    },
  };
}
