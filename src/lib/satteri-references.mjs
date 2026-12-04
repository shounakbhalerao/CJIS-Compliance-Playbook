import Slugger from 'github-slugger';
import { referenceLabel } from './reference-label.mjs';
import locator from '../data/locator.json' with { type: 'json' };

/**
 * Give a bare reference typed in prose its name, for Normal mode.
 *
 * Most references in the modules go through the `ControlId` or `Cite`
 * components, which already ship a plain form. Plenty do not: authors write
 * "MA-1: two review triggers, not one" as a heading and "CA-3 is the agreements
 * control" as a sentence, and those arrive here as plain text.
 *
 * Hiding them is not an option. The id is routinely the subject of the
 * sentence, so removing it leaves a hole where the noun should be. The name
 * takes its place instead: "Controlled Maintenance: two review triggers, not
 * one". Both strings come from the source document, so no wording is invented
 * and Legal mode is byte-identical to what it rendered before.
 *
 * Headings need care. Astro flattens a heading's children to derive its slug,
 * and it does so after this plugin runs, so substituting inside one produced
 * the anchor `#...-5-20policy-area-20-mobile-devices`. The fix is to claim the
 * id first: satteri only assigns one when the heading does not already carry
 * it, so computing the slug here from the original text keeps every anchor
 * exactly where it was. The on-this-page list is repaired separately, in the
 * layout, because its labels are captured after the substitution.
 */

const BY_REF = new Map();
for (const e of locator.entries) {
  BY_REF.set(e.ref.toLowerCase().replace(/[§\s]/g, ''), e);
}

/**
 * Group 1: a section mark or control id, with or without an enhancement.
 * Group 2: a bracketed all-caps badge, "(CJA)" or "(P2)".
 *
 * One pass, and the reference alternative is first, so "AC-2(5)" is taken whole
 * rather than leaving "(5)" to be read as a badge.
 */
const PATTERN = /(§\d+(?:\.\d+)*|\b[A-Z]{2}-\d+(?:\([0-9a-z]+\))?)|(\s*\([A-Z][A-Z0-9]{1,6}\))/g;

/**
 * Never substitute inside these.
 *
 * `code` and `pre` carry quoted policy text, where the id is the quotation.
 * `a` and `abbr` are already handled by the components that built them.
 */
const SKIP_PARENTS = new Set(['code', 'pre', 'a', 'abbr', 'script', 'style']);

const HEADINGS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'];

/** Resolve a reference to its Normal-mode wording, or null if unknown. */
function resolve(raw) {
  const enhancement = raw.match(/\([0-9a-z]+\)$/)?.[0] ?? '';
  const base = enhancement ? raw.slice(0, -enhancement.length) : raw;
  const entry = BY_REF.get(base.toLowerCase().replace(/[§\s]/g, ''));
  return entry ? referenceLabel(raw, entry.label) : null;
}

function pair(raw, label, legalTag = 'span') {
  return {
    type: 'element',
    tagName: 'span',
    properties: { className: ['ref-pair'] },
    children: [
      {
        type: 'element',
        tagName: legalTag,
        properties: { className: ['only-legal'] },
        children: [{ type: 'text', value: raw }],
      },
      {
        type: 'element',
        tagName: 'span',
        properties: { className: ['only-normal'] },
        children: [{ type: 'text', value: label }],
      },
    ],
  };
}

export function satteriReferences() {
  let slugger;

  return {
    name: 'cjis-references',
    before() {
      // One slugger per document, so repeated headings get the same -1, -2
      // suffixes satteri would have given them.
      slugger = new Slugger();
    },
    element: {
      filter: [...HEADINGS, 'code'],
      visit(node, ctx) {
        if (node.tagName === 'code') {
          // Code normally quotes policy text verbatim and is left alone. A span
          // holding nothing but a reference is not a quotation though: authors
          // write `SC-7(24)` in prose the same way they write <ControlId/>, so
          // it gets the same plain form. The <code> survives for Legal mode.
          if (ctx.parent(node)?.tagName === 'pre') return;
          const text = ctx.textContent(node).trim();
          if (!/^(§\d+(?:\.\d+)*|[A-Z]{2}-\d+(?:\([0-9a-z]+\))?)$/.test(text)) return;
          const label = resolve(text);
          if (label) ctx.replaceNode(node, pair(text, label, 'code'));
          return;
        }

        // Claim the id before the text below is rewritten. Runs on every
        // heading, not just the ones carrying a reference, so the duplicate
        // counter stays in step with the document.
        const slug = slugger.slug(ctx.textContent(node));
        if (typeof node.properties?.id !== 'string') ctx.setProperty(node, 'id', slug);
      },
    },
    text(node, ctx) {
      const parent = ctx.parent(node);
      if (parent && SKIP_PARENTS.has(parent.tagName)) return;

      const value = node.value;
      if (!value || !/§\d|[A-Z]{2}-\d|\([A-Z]/.test(value)) return;

      const out = [];
      let last = 0;
      let hit = false;

      for (const m of value.matchAll(PATTERN)) {
        const raw = m[0];

        // A bracketed all-caps badge: "Criminal Justice Agencies (CJA)", or an
        // inline priority band, "(P2)". It restates something the sentence has
        // just said in words, so Legal mode keeps it and Normal mode drops it
        // along with the space in front of it.
        if (m[2]) {
          hit = true;
          if (m.index > last) out.push({ type: 'text', value: value.slice(last, m.index) });
          out.push({
            type: 'element',
            tagName: 'span',
            properties: { className: ['only-legal'] },
            children: [{ type: 'text', value: raw }],
          });
          last = m.index + raw.length;
          continue;
        }

        const enhancement = raw.match(/\([0-9a-z]+\)$/)?.[0] ?? '';
        const base = enhancement ? raw.slice(0, -enhancement.length) : raw;
        const entry = BY_REF.get(base.toLowerCase().replace(/[§\s]/g, ''));
        if (!entry) continue;

        const label = referenceLabel(raw, entry.label, value.slice(0, m.index));

        hit = true;
        if (m.index > last) out.push({ type: 'text', value: value.slice(last, m.index) });
        out.push(pair(raw, label));
        last = m.index + raw.length;
      }

      if (!hit) return;
      if (last < value.length) out.push({ type: 'text', value: value.slice(last) });
      ctx.replaceNode(node, out);
    },
  };
}
