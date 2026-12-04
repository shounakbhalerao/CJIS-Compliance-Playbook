/**
 * Mark reference-only table columns so Normal mode can drop them.
 *
 * Six of the module tables carry a column that holds nothing but an address
 * into the PDF: "Page", "Pages", "Source", "Ref". Hiding the citation chips
 * alone would leave the column standing with an empty body under a header that
 * still says "Page", which is worse than leaving it in. So the whole column,
 * header included, gets `only-legal`.
 *
 * Done here rather than in the layout because the tables are authored as
 * Markdown and there is no component to hang a class on. Matching is by header
 * text, so a new table gets the treatment for free.
 */

/** Header text that means the column is an address, not content. */
const REF_HEADERS = new Set([
  'page',
  'pages',
  'source',
  'ref',
  'refs',
  'reference',
  'authority',
  'cite',
  // An enhancement column is a list of bare codes in backticks, which the
  // reference plugin leaves alone because code spans quote the document. The
  // requirement column beside it already says what each one demands.
  'enhancement',
  'enhancements',
]);

/**
 * Sätteri seals its hast nodes, so properties go through the visitor context
 * rather than being assigned. Reading them directly is still fine.
 */
function addClass(node, name, ctx) {
  const existing = node.properties?.className;
  const next = Array.isArray(existing)
    ? [...existing, name]
    : typeof existing === 'string'
      ? [existing, name]
      : [name];
  ctx.setProperty(node, 'className', next);
}

/** Direct element children with the given tag names. */
function kids(node, tags) {
  return (node?.children ?? []).filter((c) => c.type === 'element' && tags.includes(c.tagName));
}

/** Every row in a table, whether or not the author used an explicit section. */
function rows(table) {
  const out = [];
  for (const section of kids(table, ['thead', 'tbody', 'tfoot'])) out.push(...kids(section, ['tr']));
  out.push(...kids(table, ['tr']));
  return out;
}

export function satteriRefColumns() {
  return {
    name: 'cjis-ref-columns',
    element: {
      filter: ['table'],
      visit(node, ctx) {
        const all = rows(node);
        if (all.length === 0) return;

        const header = all.find((r) => kids(r, ['th']).length > 0);
        if (!header) return;

        const cells = kids(header, ['th', 'td']);
        const refCols = new Set();
        cells.forEach((c, i) => {
          if (REF_HEADERS.has(ctx.textContent(c).trim().toLowerCase())) refCols.add(i);
        });
        if (refCols.size === 0) return;

        // A column is only droppable if hiding it leaves the table meaningful,
        // so never drop every column.
        if (refCols.size === cells.length) return;

        for (const row of all) {
          kids(row, ['th', 'td']).forEach((cell, i) => {
            if (refCols.has(i)) addClass(cell, 'only-legal', ctx);
          });
        }
      },
    },
  };
}
