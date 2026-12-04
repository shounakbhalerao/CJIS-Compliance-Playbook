#!/usr/bin/env node
/**
 * Mechanical checks on module and quiz content.
 *
 * These catch the failure mode that matters most here: a confident-sounding
 * citation or control id that does not exist in the source document. The build
 * validates structure via the Zod schema; this validates the claims.
 *
 * Run: bun run verify
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
// The site derives its Normal-mode headings from this, so the check and the
// render cannot disagree. Imported as TypeScript directly: mise pins node
// 24.23.0 here and in CI, which strips the annotations natively.
import { plainTitle } from '../src/lib/plain.ts';

const MODULES = 'src/content/modules';
const QUIZZES = 'src/content/quizzes';

const priorities = JSON.parse(readFileSync('src/data/priorities.json', 'utf8'));
const outline = JSON.parse(readFileSync('src/data/outline.json', 'utf8'));

const knownControlIds = new Set(priorities.map((r) => r.id));
const outlineRefs = new Set(outline.flatMap((g) => g.items.map((i) => i.ref)));
const familyRanges = new Map(
  outline
    .filter((g) => g.part === 'family')
    .flatMap((g) => g.items)
    .map((i) => [i.ref, [i.start, i.end]]),
);

const locator = JSON.parse(readFileSync('src/data/locator.json', 'utf8'));
// Page count comes from the extracted locator, not a literal.
const PDF_PAGES = locator.pages;

const errors = [];
const warnings = [];

const err = (file, msg) => errors.push(`${file}: ${msg}`);
const warn = (file, msg) => warnings.push(`${file}: ${msg}`);

/** Minimal frontmatter reader. The build does real schema validation. */
function frontmatter(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return null;
  const out = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([a-zA-Z]+):\s*(.*)$/);
    if (kv) out[kv[1]] = kv[2].trim();
  }
  const pages = m[1].match(/pdfPages:\s*\{\s*start:\s*(\d+),\s*end:\s*(\d+)\s*\}/);
  if (pages) out._pages = [Number(pages[1]), Number(pages[2])];
  const covers = m[1].match(/covers:\s*\[([^\]]*)\]/);
  if (covers) {
    out._covers = covers[1]
      .split(',')
      .map((s) => s.trim().replace(/^['"]|['"]$/g, ''))
      .filter(Boolean);
  }
  return out;
}

const moduleFiles = readdirSync(MODULES).filter((f) => f.endsWith('.mdx'));
const quizFiles = readdirSync(QUIZZES).filter((f) => f.endsWith('.json'));

if (moduleFiles.length === 0) err(MODULES, 'no modules found');

const seenOrders = new Map();
const seenRefs = new Map();

for (const file of moduleFiles) {
  const path = join(MODULES, file);
  const raw = readFileSync(path, 'utf8');
  const fm = frontmatter(raw);
  if (!fm) {
    err(file, 'no frontmatter block');
    continue;
  }

  if (raw.includes('—')) err(file, 'contains an em dash (DESIGN.md §11)');

  // Markings must be written as inline code so the pill plugin can find them.
  // A bare [Priority 2] in prose renders as literal brackets and loses the
  // in-force signal entirely.
  //
  // Blank out code spans and JSX attribute values before scanning. A combined
  // `[Existing] [Priority 3]` is one legitimate span, and a marking named
  // inside a Callout title cannot be a pill because attributes are not
  // markdown.
  const scannable = raw
    .replace(/`[^`\n]*`/g, (m) => ' '.repeat(m.length))
    .replace(/"[^"\n]*"/g, (m) => ' '.repeat(m.length));
  for (const m of scannable.matchAll(/\[(?:Existing|Priority\s+\d|P\d)\]/g)) {
    err(file, `marking ${m[0]} is not in backticks, so it will not render as a pill`);
  }

  // Duplicate order numbers break the register ordering silently.
  const order = Number(fm.order);
  if (seenOrders.has(order)) err(file, `duplicate order ${order}, also in ${seenOrders.get(order)}`);
  seenOrders.set(order, file);

  // Every module carries a plain summary. It is the only part of Normal mode
  // that is authored rather than derived, so a missing one is a silent gap
  // for exactly the reader it was added for.
  if (!/^plainSummary:/m.test(raw)) err(file, 'missing plainSummary (DESIGN.md §12)');

  // The Normal-mode short view is the whole page for a beginner, so the two
  // fields that make it up must stay free of the apparatus. A control id or a
  // priority number here defeats the point of the mode.
  for (const field of ['plainSummary', 'mustDo']) {
    const block = raw.match(new RegExp(`^${field}:[\\s\\S]*?(?=^[a-zA-Z]+:)`, 'm'))?.[0];
    if (!block) continue;
    const banned = [
      [/\b[A-Z]{2}-\d+\b/, 'a control id'],
      [/\bPriority\s*\d\b|\bP[1-4]\b/, 'a priority number'],
      [/\bzero-cycle\b|\[Existing\]|\bExisting marking\b/i, 'a marking name'],
      [/§/, 'a section mark'],
      [/\bsanctionable\b/i, 'the word sanctionable'],
    ];
    for (const [re, what] of banned) {
      const hit = block.match(re);
      if (hit) err(file, `${field} contains ${what} ("${hit[0]}"); the short view must stay plain`);
    }
  }

  // Normal mode hides citation chips outright, which is safe only while every
  // citation is appended after a clause. One wrapped in brackets would leave
  // "( )" stranded mid-sentence, so that shape is rejected at source.
  for (const m of raw.matchAll(/[([]\s*<Cite\b[^>]*\/>\s*[)\]]/g)) {
    err(file, `citation wrapped in brackets ("${m[0].slice(0, 40)}"); put it after the sentence instead, because Normal mode hides it`);
  }

  // The Normal-mode heading is derived, never authored, so a title that strips
  // to nothing would render an empty h1 for that reader.
  const titleText = fm.title?.replace(/^['"]|['"]$/g, '') ?? '';
  const plain = plainTitle(titleText);
  if (!plain) err(file, `title '${titleText}' leaves nothing after the Normal-mode strip`);
  else if (/\(|§|\bAppendix\b/i.test(plain)) {
    err(file, `Normal-mode title still carries apparatus: '${plain}'`);
  }

  const ref = fm.outlineRef?.replace(/^['"]|['"]$/g, '');
  if (!ref) err(file, 'missing outlineRef');
  else if (!outlineRefs.has(ref)) err(file, `outlineRef '${ref}' is not in outline.json`);
  else if (seenRefs.has(ref)) err(file, `duplicate outlineRef '${ref}', also in ${seenRefs.get(ref)}`);
  else seenRefs.set(ref, file);

  const family = fm.family?.replace(/^['"]|['"]$/g, '');
  const [start, end] = fm._pages ?? [0, 0];

  // The declared page range must match the outline for this ref.
  if (familyRanges.has(ref)) {
    const [os, oe] = familyRanges.get(ref);
    if (start !== os || end !== oe) {
      err(file, `pdfPages ${start}-${end} does not match outline range ${os}-${oe}`);
    }
  }

  // Every cited page must exist, and should normally sit in this module's range.
  const cites = [...raw.matchAll(/<Cite\s+page=\{(\d+)\}(?:\s+to=\{(\d+)\})?/g)];
  if (cites.length === 0) err(file, 'no <Cite> citations; every module must cite its source');

  for (const [, p, to] of cites) {
    const page = Number(p);
    if (page < 1 || page > PDF_PAGES) err(file, `cites page ${page}, outside the ${PDF_PAGES}-page document`);
    if (to && Number(to) < page) err(file, `citation range ${page}-${to} is reversed`);
    // pp. 17-21 is the List of Priorities, legitimately cited from anywhere.
    const crossRef = page >= 17 && page <= 21;
    if (!crossRef && (page < start || page > end)) {
      warn(file, `cites page ${page}, outside its declared range ${start}-${end}`);
    }
  }

  // Control ids must exist in the priority table, but only where the module
  // asserts one exists: inside <ControlId> or in `covers`. Bare prose is
  // exempt on purpose, because a module legitimately says things like "SC-3
  // and SC-6 do not appear" to explain why CJIS numbering is sparse.
  if (family) {
    const ids = new Set(
      [...raw.matchAll(/<ControlId\s+id="([^"]+)"/g)].map((m) => m[1]),
    );
    for (const id of ids) {
      if (!/^[A-Z]{2}-\d+/.test(id)) continue; // bare family codes like "AT" are fine
      // Strip an enhancement number, AC-2(5), or a paragraph letter, AC-2(h).
      // Both are legitimate references into a control that does exist.
      const bare = id.replace(/\([0-9a-z]+\)$/, '');
      if (!knownControlIds.has(bare)) {
        err(file, `<ControlId id="${id}"> is not in the priority table`);
      }
    }
    for (const c of fm._covers ?? []) {
      if (/^[A-Z]{2}-\d+$/.test(c) && !knownControlIds.has(c)) {
        err(file, `covers ${c}, which is not in the priority table`);
      }
    }
  }
}

// Every module should have a quiz, named to match, with sane citations.
for (const file of moduleFiles) {
  const id = file.replace(/\.mdx$/, '');
  if (!quizFiles.includes(`${id}.json`)) warn(file, 'has no matching quiz');
}

for (const file of quizFiles) {
  const path = join(QUIZZES, file);
  const raw = readFileSync(path, 'utf8');
  if (raw.includes('—')) err(file, 'contains an em dash (DESIGN.md §11)');

  let quiz;
  try {
    quiz = JSON.parse(raw);
  } catch (e) {
    err(file, `invalid JSON: ${e.message}`);
    continue;
  }

  const id = file.replace(/\.json$/, '');
  if (quiz.module !== id) err(file, `module '${quiz.module}' does not match filename '${id}'`);
  if (!moduleFiles.includes(`${id}.mdx`)) err(file, `no module ${id}.mdx for this quiz`);

  for (const q of quiz.questions ?? []) {
    const ids = new Set(q.options.map((o) => o.id));
    if (ids.size !== q.options.length) err(file, `${q.id}: duplicate option ids`);
    for (const c of q.correct) {
      if (!ids.has(c)) err(file, `${q.id}: correct answer '${c}' is not one of the options`);
    }
    if (q.type === 'single' && q.correct.length !== 1) {
      err(file, `${q.id}: single-choice question has ${q.correct.length} correct answers`);
    }
    if (q.correct.length === q.options.length) {
      warn(file, `${q.id}: every option is correct, which teaches nothing`);
    }
    const m = q.citation?.match(/pp?\.\s*(\d+)/);
    if (!m) err(file, `${q.id}: citation '${q.citation}' has no page number`);
    else if (Number(m[1]) < 1 || Number(m[1]) > PDF_PAGES) {
      err(file, `${q.id}: cites page ${m[1]}, outside the ${PDF_PAGES}-page document`);
    }
  }
}

// The locator drives every /source?ref= link, so a bad entry is a dead citation.
{
  const seen = new Set();
  for (const e of locator.entries) {
    const where = `locator:${e.ref}`;
    if (seen.has(e.ref)) err(where, 'duplicate ref');
    seen.add(e.ref);
    if (!Number.isInteger(e.page) || e.page < 1 || e.page > locator.pages) {
      err(where, `page ${e.page} is outside the ${locator.pages}-page document`);
    }
    if (!e.label) warn(where, 'has no label');
  }
  // Every control in the priority table should be reachable by ref, except the
  // handful the policy never prints control text for. Those are catalogued in
  // controls-without-text.json and surfaced on /reference, so they are expected
  // here rather than a defect. Anything else is a dead citation.
  const refs = new Set(locator.entries.map((e) => e.ref));
  const knownAbsent = new Set(
    JSON.parse(readFileSync('src/data/controls-without-text.json', 'utf8')).map((c) => c.id),
  );
  const unreachable = [...knownControlIds].filter((id) => !refs.has(id) && !knownAbsent.has(id));
  if (unreachable.length > 0) {
    err(
      'locator',
      `${unreachable.length} controls have no locator entry and are not catalogued as text-less: ${unreachable.slice(0, 6).join(', ')}`,
    );
  }
}

// The marking plugin mirrors SITE.zeroCycle.end as a literal, because a build
// plugin cannot import the TypeScript module. Assert the two agree rather than
// letting them drift.
{
  const site = readFileSync('src/lib/site.ts', 'utf8');
  const plugin = readFileSync('src/lib/satteri-markings.mjs', 'utf8');
  const siteEnd = site.match(/zeroCycle:\s*\{[^}]*end:\s*'([\d-]+)'/)?.[1];
  const pluginEnd = plugin.match(/ZERO_CYCLE_END\s*=\s*'([\d-]+)'/)?.[1];
  if (!siteEnd || !pluginEnd) {
    err('zero-cycle', 'could not read the zero-cycle end date from site.ts or the marking plugin');
  } else if (siteEnd !== pluginEnd) {
    err('zero-cycle', `site.ts says ${siteEnd} but satteri-markings.mjs says ${pluginEnd}`);
  }
}

for (const w of warnings) console.log(`  warn  ${w}`);
for (const e of errors) console.log(`  ERROR ${e}`);

console.log(
  `\n${moduleFiles.length} modules, ${quizFiles.length} quizzes, ` +
    `${errors.length} errors, ${warnings.length} warnings`,
);

process.exit(errors.length > 0 ? 1 : 0);
